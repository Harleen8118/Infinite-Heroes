
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { hapticManager } from './HapticManager';

interface ApiKeyDialogProps {
  onContinue: (apiKey: string) => void;
  onClose?: () => void;
}

export const ApiKeyDialog: React.FC<ApiKeyDialogProps> = ({ onContinue, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSubmit = () => {
    if (!apiKey.trim()) {
      alert('Please enter a valid API key');
      return;
    }
    hapticManager.medium();
    onContinue(apiKey.trim());
  };

  const handleClose = () => {
    if (onClose) {
      hapticManager.light();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative max-w-lg w-full bg-white border-4 sm:border-[6px] border-black shadow-[8px_8px_0px_rgba(0,0,0,1)] sm:shadow-[16px_16px_0px_rgba(0,0,0,1)] p-4 sm:p-8 rotate-0 sm:rotate-1 animate-in fade-in zoom-in duration-300 my-auto">
        
        {/* Close Button */}
        {onClose && (
          <button
            onClick={handleClose}
            className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 w-10 h-10 sm:w-12 sm:h-12 bg-red-500 border-3 sm:border-4 border-black rounded-full flex items-center justify-center hover:bg-red-600 hover:scale-110 active:scale-95 transition-all shadow-[3px_3px_0px_rgba(0,0,0,1)] z-10 group"
            title="Close"
          >
            <span className="text-white text-2xl sm:text-3xl font-bold leading-none group-hover:rotate-90 transition-transform">×</span>
          </button>
        )}

        {/* Floating Icon Badge */}
        <div className="absolute -top-6 -left-6 sm:-top-8 sm:-left-8 w-16 h-16 sm:w-24 sm:h-24 bg-yellow-400 rounded-full flex items-center justify-center border-3 sm:border-4 border-black shadow-[3px_3px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_rgba(0,0,0,1)] animate-bounce">
           <span className="text-3xl sm:text-5xl">🔑</span>
        </div>

        <h2 className="font-comic text-3xl sm:text-5xl text-red-600 mb-3 sm:mb-4 uppercase tracking-wide leading-none" style={{textShadow: '2px 2px 0px black'}}>
          Secret Identity Required!
        </h2>
        
        <p className="font-comic text-lg sm:text-xl text-black mb-4 sm:mb-6 leading-relaxed">
          Halt, Citizen! To access the infinite multiverse, you need an <span className="font-bold bg-yellow-200 px-1 border border-black">API Key</span>.
        </p>

        <div className="bg-gray-100 border-2 border-black border-dashed p-3 sm:p-4 mb-4 sm:mb-6 text-left relative">
             <div className="absolute -top-2.5 sm:-top-3 left-3 sm:left-4 bg-black text-white px-2 font-comic text-xs sm:text-sm uppercase">Mission Briefing</div>
             <p className="font-sans text-xs sm:text-sm text-gray-800 leading-relaxed mb-2 sm:mb-3">
                Enter your Google GenAI API key to generate your comic. Your key is stored locally and never sent to any server except Google's API.
             </p>
             <a 
               href="https://aistudio.google.com/apikey" 
               target="_blank" 
               rel="noopener noreferrer"
               className="text-blue-600 hover:text-blue-800 font-semibold text-xs sm:text-sm underline inline-flex items-center gap-1"
             >
               Get your API key here <span>→</span>
             </a>
        </div>

        {/* API Key Input */}
        <div className="mb-4 sm:mb-6">
          <label className="block font-comic text-xs sm:text-sm mb-2 uppercase tracking-wider text-black">
            API Key
          </label>
          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="AIza..."
              className="w-full px-3 sm:px-4 py-2 sm:py-3 border-3 sm:border-4 border-black font-mono text-xs sm:text-sm focus:outline-none focus:border-blue-500 focus:bg-blue-50"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 text-base sm:text-lg hover:bg-gray-200 rounded transition-colors"
            >
              {showKey ? '👁️' : '👁️‍🗨️'}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:gap-3">
          <button 
            onClick={handleSubmit}
            disabled={!apiKey.trim()}
            className="comic-btn bg-blue-500 text-white text-lg sm:text-2xl px-6 sm:px-8 py-3 sm:py-4 w-full hover:bg-blue-400 transition-transform active:scale-95 uppercase tracking-widest disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Continue Mission
          </button>
          
          {onClose && (
            <button 
              onClick={handleClose}
              className="comic-btn bg-gray-500 text-white text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3 w-full hover:bg-gray-600 transition-transform active:scale-95 uppercase tracking-wide"
            >
              Explore Without Key
            </button>
          )}
        </div>
        
        <p className="text-center text-[10px] sm:text-xs text-gray-400 mt-3 sm:mt-4 font-mono">ERROR_CODE: MISSING_CREDENTIALS</p>
      </div>
    </div>
  );
};
