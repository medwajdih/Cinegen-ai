import React from 'react';
import { Download, Film, Image as ImageIcon } from 'lucide-react';
import { MediaType } from '../types';

interface VideoPlayerProps {
  mediaUrl: string | null;
  mediaExtension: string;
  mediaType: MediaType;
  isLoading: boolean;
  progressMessage: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ mediaUrl, mediaExtension, mediaType, isLoading, progressMessage }) => {
  if (isLoading) {
    return (
      <div className="w-full aspect-video bg-gray-900 rounded-xl border border-gray-800 flex flex-col items-center justify-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-[url('https://picsum.photos/1920/1080?grayscale&blur=2')] opacity-10 bg-cover bg-center"></div>
        <div className="z-10 flex flex-col items-center gap-4">
          <div className="relative">
            <div className={`w-16 h-16 border-4 border-t-transparent rounded-full animate-spin ${mediaType === 'video' ? 'border-red-600/30 border-t-red-600' : 'border-blue-500/30 border-t-blue-500'}`}></div>
            {mediaType === 'video' ? (
              <Film className="w-6 h-6 text-red-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            ) : (
              <ImageIcon className="w-6 h-6 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            )}
          </div>
          <p className="text-gray-300 font-medium animate-pulse">{progressMessage}</p>
          <p className="text-gray-500 text-xs max-w-xs text-center">
            {mediaType === 'video' 
              ? "La génération vidéo haute définition peut prendre quelques minutes." 
              : "Création de votre concept art en cours..."}
          </p>
        </div>
      </div>
    );
  }

  if (!mediaUrl) {
    return (
      <div className="w-full aspect-video bg-gray-900/50 rounded-xl border-2 border-dashed border-gray-800 flex flex-col items-center justify-center text-gray-600">
        {mediaType === 'video' ? <Film className="w-16 h-16 mb-4 opacity-50" /> : <ImageIcon className="w-16 h-16 mb-4 opacity-50" />}
        <p className="text-lg font-medium">Votre création apparaîtra ici</p>
        <p className="text-sm opacity-60 mt-2">{mediaType === 'video' ? `Format ${mediaExtension.toUpperCase()}` : 'Format PNG'}</p>
      </div>
    );
  }

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!mediaUrl) return;

    const link = document.createElement('a');
    link.href = mediaUrl;
    link.download = `cinegen-creation.${mediaExtension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full bg-black rounded-xl overflow-hidden shadow-2xl border border-gray-800 animate-in fade-in duration-700">
      {mediaType === 'video' ? (
        <video 
          src={mediaUrl} 
          controls 
          className="w-full h-auto aspect-video object-contain"
          autoPlay
          loop
        />
      ) : (
        <img 
          src={mediaUrl} 
          alt="Generated Content"
          className="w-full h-auto aspect-video object-contain bg-gray-900"
        />
      )}
      
      <div className="p-4 bg-gray-900 border-t border-gray-800 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <span className={`${mediaType === 'video' ? 'bg-red-600' : 'bg-blue-600'} text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider`}>
              {mediaType === 'video' ? 'Vidéo IA' : 'Image IA'}
            </span>
            <span className="text-gray-400 text-sm">
              {mediaExtension.toUpperCase()} • {mediaType === 'video' ? (mediaExtension === 'mp4' ? 'Veo' : 'Flash') : 'Flash'}
            </span>
        </div>
        
        <button 
          onClick={handleDownload}
          className="flex items-center gap-2 bg-white text-black hover:bg-gray-200 px-4 py-2 rounded-lg font-medium transition-colors text-sm"
        >
          <Download className="w-4 h-4" />
          Télécharger
        </button>
      </div>
    </div>
  );
};

export default VideoPlayer;