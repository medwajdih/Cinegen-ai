import { GoogleGenAI } from "@google/genai";
import { AspectRatio, Resolution } from "../types";

interface GenerationResult {
  url: string;
  extension: string;
}

/**
 * Generates a video using the Veo Fast model.
 * Requires Paid API Key.
 */
export const generateCinematicVideo = async (
  prompt: string,
  aspectRatio: AspectRatio = AspectRatio.LANDSCAPE
): Promise<GenerationResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("Clé API manquante.");

  const ai = new GoogleGenAI({ apiKey });
  const modelName = 'veo-3.1-fast-generate-preview';

  let operation = await ai.models.generateVideos({
    model: modelName,
    prompt: prompt,
    config: {
      numberOfVideos: 1,
      resolution: Resolution.HD,
      aspectRatio: aspectRatio
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("La génération de la vidéo a échoué.");

  const response = await fetch(`${videoUri}&key=${apiKey}`);
  if (!response.ok) throw new Error(`Erreur téléchargement: ${response.statusText}`);

  const blob = await response.blob();
  return { 
    url: URL.createObjectURL(blob), 
    extension: 'mp4' 
  };
};

/**
 * Generates an image using Flash.
 */
export const generateConceptArt = async (
  prompt: string,
  aspectRatio: AspectRatio
): Promise<GenerationResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("Clé API manquante");

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: aspectRatio } }
    });

    for (const candidate of response.candidates || []) {
      for (const part of candidate.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          return {
            url: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
            extension: 'png'
          };
        }
      }
    }
  } catch (error) {
    console.error("Erreur Gemini Image:", error);
    throw new Error("Erreur lors de la communication avec le modèle d'image.");
  }
  
  throw new Error("Le modèle n'a pas retourné d'image valide.");
};

/**
 * FREE VIDEO GENERATOR
 * Uses Gemini Flash Image + Canvas API.
 */
export const generateFreeVideo = async (
  prompt: string,
  aspectRatio: AspectRatio
): Promise<GenerationResult> => {
  // 1. Generate the base image (Free Model)
  let base64Image: string;
  try {
    const artResult = await generateConceptArt(prompt, aspectRatio);
    base64Image = artResult.url;
  } catch (e: any) {
    throw new Error(`Échec de la génération de l'image source: ${e.message}`);
  }

  // 2. Setup Canvas
  const canvas = document.createElement('canvas');
  const width = 1280; 
  const height = 720; 
  canvas.width = width;
  canvas.height = height;
  
  if (aspectRatio === AspectRatio.PORTRAIT) {
    canvas.width = 720;
    canvas.height = 1280;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("Canvas non supporté par votre navigateur.");

  // 3. Load Image
  const img = new Image();
  img.src = base64Image;
  await new Promise((resolve, reject) => { 
    img.onload = resolve;
    img.onerror = () => reject(new Error("Impossible de charger l'image générée."));
  });

  // 4. Detect Supported MIME Type
  const mimeTypes = [
    'video/webm;codecs=vp9', // Chrome/Firefox (Best)
    'video/webm',             // Chrome/Firefox (Standard)
    'video/mp4'               // Safari
  ];

  let selectedMimeType = '';
  for (const type of mimeTypes) {
    if (MediaRecorder.isTypeSupported(type)) {
      selectedMimeType = type;
      break;
    }
  }

  if (!selectedMimeType) {
    throw new Error("Navigateur non supporté pour l'export vidéo.");
  }

  // 5. Setup Recording
  const stream = canvas.captureStream(30);
  const mediaRecorder = new MediaRecorder(stream, {
    mimeType: selectedMimeType,
    videoBitsPerSecond: 5000000 
  });
  
  const chunks: Blob[] = [];
  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const recordingPromise = new Promise<GenerationResult>((resolve) => {
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: selectedMimeType });
      const extension = selectedMimeType.includes('mp4') ? 'mp4' : 'webm';
      resolve({
        url: URL.createObjectURL(blob),
        extension: extension
      });
    };
  });

  // 6. Animate
  mediaRecorder.start();
  
  const duration = 4000;
  const start = performance.now();
  const startScale = 1.0;
  const endScale = 1.15;

  const drawFrame = (now: number) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    
    const ease = 1 - Math.pow(1 - progress, 3);
    const currentScale = startScale + (endScale - startScale) * ease;

    const sw = img.width / currentScale;
    const sh = img.height / currentScale;
    const sx = (img.width - sw) / 2;
    const sy = (img.height - sh) / 2;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    if (progress < 1) {
      requestAnimationFrame(drawFrame);
    } else {
      mediaRecorder.stop();
    }
  };

  requestAnimationFrame(drawFrame);

  return recordingPromise;
};