import React, { useState } from 'react';
import { Sparkles, Clapperboard, Video, AlertCircle, Zap, Image as ImageIcon, Key, Download, Film } from 'lucide-react';
import { generateCinematicVideo, generateConceptArt, generateFreeVideo } from './services/geminiService';
import VideoPlayer from './components/VideoPlayer';
import { AspectRatio, MediaType } from './types';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE);
  
  const [mode, setMode] = useState<'free' | 'pro' | 'image'>('free');
  
  const [loading, setLoading] = useState<boolean>(false);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaExtension, setMediaExtension] = useState<string>('mp4');
  const [error, setError] = useState<string | null>(null);
  const [authNeeded, setAuthNeeded] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('Initialisation...');

  const freeVideoMessages = [
    "Génération de la scène avec Gemini Flash...",
    "Création de la composition haute résolution...",
    "Animation de la caméra (Ken Burns)...",
    "Encodage du flux vidéo...",
    "Finalisation du fichier..."
  ];

  const proVideoMessages = [
    "Connexion au modèle Veo 3.1...",
    "Génération des keyframes...",
    "Rendu du mouvement complexe...",
    "Compression du flux MP4...",
    "Préparation du téléchargement..."
  ];

  const imageMessages = [
    "Esquisse du concept...",
    "Génération des détails...",
    "Rendu final..."
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setAuthNeeded(false);
    setMediaUrl(null);
    setLoadingMessage("Démarrage...");

    let msgIndex = 0;
    let messages = freeVideoMessages;
    if (mode === 'pro') messages = proVideoMessages;
    if (mode === 'image') messages = imageMessages;

    const intervalTime = mode === 'pro' ? 5000 : 1000;
    
    const interval = setInterval(() => {
        setLoadingMessage(messages[msgIndex % messages.length]);
        msgIndex++;
    }, intervalTime);

    try {
      let result: { url: string, extension: string };
      if (mode === 'free') {
        result = await generateFreeVideo(prompt, aspectRatio);
      } else if (mode === 'pro') {
        result = await generateCinematicVideo(prompt, aspectRatio);
      } else {
        result = await generateConceptArt(prompt, aspectRatio);
      }
      setMediaUrl(result.url);
      setMediaExtension(result.extension);
    } catch (err: any) {
      console.error(err);
      if (mode === 'pro' && err.message && (err.message.includes('404') || err.message.includes('not found') || err.message.includes('NOT_FOUND'))) {
         setError("Le modèle Veo (Pro) nécessite un projet payant. Basculez sur le mode 'Vidéo Gratuit' pour continuer sans frais.");
         setAuthNeeded(true);
      } else {
         setError(err.message || "Une erreur inconnue est survenue.");
      }
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleConnectKey = async () => {
    try {
        if (window.aistudio) {
            await window.aistudio.openSelectKey();
            setAuthNeeded(false);
            setError(null);
            alert("Clé mise à jour.");
        }
    } catch (e) {
        console.error("Failed to select key", e);
    }
  };

  const playerMediaType: MediaType = (mode === 'free' || mode === 'pro') ? 'video' : 'image';

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-red-900 selection:text-white pb-20">
      <header className="border-b border-gray-900 bg-black/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-red-900 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/50">
              <Clapperboard className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">CinéGen <span className="text-red-600">AI</span></span>
          </div>
          <div className="flex items-center gap-3">
             <div className="text-xs font-mono text-gray-500 border border-gray-800 px-2 py-1 rounded bg-black">
                {mode === 'pro' ? 'Veo 3.1 Pro' : 'Flash Motion Engine'}
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <h1 className="text-4xl font-extrabold mb-4 leading-tight">
              Générateur <br/>
              <span className={`text-transparent bg-clip-text bg-gradient-to-r ${mode === 'pro' ? 'from-red-500 to-orange-500' : 'from-blue-400 to-emerald-400'}`}>
                {mode === 'pro' ? 'Vidéo Cinéma' : 'Vidéo Gratuit'}
              </span>
            </h1>
            <p className="text-gray-400 text-lg">
              {mode === 'free' 
                ? "Créez des clips animés gratuitement grâce à l'animation d'images Gemini Flash."
                : "Utilisez la puissance de Veo pour des vidéos génératives complexes (Compte payant requis)."}
            </p>
          </div>

          <div className="bg-gray-900/50 p-1 rounded-xl flex border border-gray-800">
             <button 
                onClick={() => setMode('free')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                    mode === 'free' 
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
             >
                <Film className="w-4 h-4" />
                Vidéo (Gratuit)
             </button>
             <button 
                onClick={() => setMode('pro')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                    mode === 'pro' 
                    ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
             >
                <Clapperboard className="w-4 h-4" />
                Veo (Pro)
             </button>
             <button 
                onClick={() => setMode('image')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                    mode === 'image' 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
             >
                <ImageIcon className="w-4 h-4" />
                Image
             </button>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-300">Votre Scénario</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={mode === 'pro' 
                    ? "Ex: Une voiture de sport rouge roulant sur une route côtière, photoréaliste, 4k..." 
                    : "Ex: Paysage cyberpunk animé avec des néons et de la pluie..."}
                className={`w-full bg-gray-900/50 border border-gray-800 rounded-xl p-4 text-white placeholder-gray-600 focus:ring-2 focus:border-transparent outline-none transition-all h-40 resize-none leading-relaxed ${mode === 'pro' ? 'focus:ring-red-600' : 'focus:ring-emerald-600'}`}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-300">Format</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setAspectRatio(AspectRatio.LANDSCAPE)}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                    aspectRatio === AspectRatio.LANDSCAPE
                      ? (mode === 'pro' ? 'bg-red-600/10 border-red-600 text-red-500' : 'bg-emerald-600/10 border-emerald-600 text-emerald-500')
                      : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <div className="w-6 h-4 border-2 border-current rounded-sm"></div>
                  Paysage (16:9)
                </button>
                <button
                  type="button"
                  onClick={() => setAspectRatio(AspectRatio.PORTRAIT)}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                    aspectRatio === AspectRatio.PORTRAIT
                      ? (mode === 'pro' ? 'bg-red-600/10 border-red-600 text-red-500' : 'bg-emerald-600/10 border-emerald-600 text-emerald-500')
                      : 'bg-gray-900 border-gray-800 text-gray-400 hover:border-gray-700'
                  }`}
                >
                  <div className="w-4 h-6 border-2 border-current rounded-sm"></div>
                  Portrait (9:16)
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] shadow-xl ${
                loading || !prompt.trim()
                  ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  : mode === 'pro'
                    ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-red-900/20'
                    : 'bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white shadow-emerald-900/20'
              }`}
            >
              {loading ? (
                <>Génération en cours...</>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 fill-current" />
                  Générer
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="p-4 bg-red-900/10 border border-red-900/30 rounded-xl flex flex-col gap-3 text-red-200 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
                <p className="text-sm leading-relaxed">{error}</p>
              </div>
              {authNeeded && (
                <div className="flex gap-2">
                  <button 
                    onClick={handleConnectKey}
                    className="ml-8 text-sm bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 w-fit"
                  >
                    <Key className="w-4 h-4" />
                    Changer de Clé API
                  </button>
                   <button 
                    onClick={() => { setMode('free'); setError(null); }}
                    className="text-sm bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2 w-fit"
                  >
                    <Film className="w-4 h-4" />
                    Utiliser le Mode Gratuit
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="relative">
            <div 
                className={`absolute -inset-1 bg-gradient-to-r rounded-2xl blur opacity-20 animate-pulse transition-opacity duration-1000 ${mode === 'pro' ? 'from-red-600 to-orange-600' : 'from-emerald-600 to-blue-600'}`} 
                style={{ opacity: loading ? 0.4 : mediaUrl ? 0.2 : 0 }}
            ></div>
            
            <VideoPlayer 
              mediaUrl={mediaUrl} 
              mediaExtension={mediaExtension}
              mediaType={playerMediaType}
              isLoading={loading} 
              progressMessage={loadingMessage} 
            />
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
             {mode === 'free' ? (
                <>
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <Zap className="w-4 h-4 text-emerald-500" />
                            Flash Engine
                        </div>
                        <p className="text-xs text-gray-500">Utilise le modèle Flash (Gratuit) avec animation procédurale.</p>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <Download className="w-4 h-4 text-emerald-500" />
                            Format {mediaExtension === 'webm' ? 'WebM' : 'MP4'}
                        </div>
                        <p className="text-xs text-gray-500">Fichier compatible avec votre navigateur.</p>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <Sparkles className="w-4 h-4 text-yellow-500" />
                            100% Gratuit
                        </div>
                        <p className="text-xs text-gray-500">Aucun coût Veo, utilise uniquement le quota Image.</p>
                    </div>
                 </>
             ) : mode === 'pro' ? (
                 <>
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <Zap className="w-4 h-4 text-red-500" />
                            Veo Model
                        </div>
                        <p className="text-xs text-gray-500">Modèle de génération vidéo natif (nécessite compte payant).</p>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <Video className="w-4 h-4 text-orange-500" />
                            720p HD
                        </div>
                        <p className="text-xs text-gray-500">Mouvements complexes et cohérence temporelle.</p>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <Download className="w-4 h-4 text-purple-500" />
                            MP4 Natif
                        </div>
                        <p className="text-xs text-gray-500">Fichier vidéo natif sans post-traitement.</p>
                    </div>
                 </>
             ) : (
                 <>
                     <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <ImageIcon className="w-4 h-4 text-blue-500" />
                            Concept Art
                        </div>
                        <p className="text-xs text-gray-500">Idéal pour visualiser rapidement des idées.</p>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-2 text-gray-300 font-medium">
                            <Zap className="w-4 h-4 text-yellow-500" />
                            Flash Model
                        </div>
                        <p className="text-xs text-gray-500">Génération ultra-rapide.</p>
                    </div>
                 </>
             )}
          </div>
        </div>

      </main>
    </div>
  );
};

export default App;