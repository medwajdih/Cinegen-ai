import React from 'react';
import { Key, ExternalLink } from 'lucide-react';

interface KeySelectorProps {
  onKeySelected: () => void;
}

const KeySelector: React.FC<KeySelectorProps> = ({ onKeySelected }) => {
  const handleSelectKey = async () => {
    try {
      await window.aistudio.openSelectKey();
      // Assume success if no error thrown, proceed to app
      onKeySelected();
    } catch (error) {
      console.error("Error selecting key:", error);
      alert("Une erreur est survenue lors de la sélection de la clé.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black p-4 relative overflow-hidden">
       {/* Background Ambience */}
       <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-black to-black opacity-50 z-0"></div>

      <div className="z-10 max-w-md w-full bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-2xl p-8 shadow-2xl text-center">
        <div className="mx-auto w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mb-6">
          <Key className="w-8 h-8 text-red-500" />
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-4">Accès Studio</h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Pour générer des vidéos de qualité cinématographique avec <strong>Veo</strong>, vous devez sélectionner une clé API via un projet Google Cloud payant.
        </p>

        <button
          onClick={handleSelectKey}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-lg shadow-red-900/20"
        >
          <Key className="w-5 h-5" />
          Connecter ma Clé API
        </button>

        <div className="mt-6 text-xs text-gray-500 flex items-center justify-center gap-1">
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noreferrer"
            className="hover:text-gray-300 transition-colors flex items-center gap-1"
          >
            Informations sur la facturation <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default KeySelector;