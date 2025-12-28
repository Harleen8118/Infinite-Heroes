
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React from 'react';
import { CharacterBio, Persona } from './types';
import { soundManager } from './SoundManager';
import { hapticManager } from './HapticManager';

interface BioModalProps {
    role: string;
    persona: Persona;
    isLoading: boolean;
    onClose: () => void;
}

export const BioModal: React.FC<BioModalProps> = ({ role, persona, isLoading, onClose }) => {
    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="relative max-w-2xl w-full bg-[#f8f5e6] border-[6px] border-black shadow-[20px_20px_0px_rgba(0,0,0,0.5)] flex flex-col md:flex-row overflow-hidden rounded-lg">
                
                {/* Close Button */}
                <button 
                    onClick={() => { soundManager.playClick(); hapticManager.light(); onClose(); }}
                    className="absolute top-3 right-3 z-50 bg-red-600 text-white w-8 h-8 md:w-10 md:h-10 border-2 border-black font-bold text-xl hover:bg-red-500 transition-colors shadow-md rounded"
                >
                    ✕
                </button>

                {/* Left: Mugshot & Stamp */}
                <div className="w-full md:w-1/3 bg-[#e8e4d0] border-b-4 md:border-b-0 md:border-r-4 border-black p-6 flex flex-col items-center relative">
                    {/* Classified Stamp */}
                    <div className="absolute top-6 left-4 -rotate-12 border-4 border-red-700 text-red-700 font-bold px-3 py-1 text-2xl opacity-80 mix-blend-multiply pointer-events-none">
                        CLASSIFIED
                    </div>
                    
                    <div className="mt-8 bg-white p-2 pb-6 shadow-md rotate-2 transform transition-transform hover:scale-105 hover:rotate-0 duration-300 border border-gray-300">
                        <img src={`data:image/jpeg;base64,${persona.base64}`} alt="Mugshot" className="w-36 h-36 object-cover border border-gray-400 bg-gray-100" />
                        <div className="text-center font-handwriting text-xl mt-3 text-black font-bold uppercase tracking-tighter">{role}</div>
                    </div>
                    
                    <div className="mt-auto w-full opacity-30">
                         {/* Fingerprint decorative element */}
                        <div className="h-24 w-full bg-[url('https://www.transparenttextures.com/patterns/fingerprint.png')] bg-contain bg-no-repeat bg-center"></div>
                    </div>
                </div>

                {/* Right: Data */}
                <div className="flex-1 p-6 md:p-8 font-mono text-sm relative bg-[#fffdf5]">
                     {/* Header */}
                     <h2 className="font-comic text-4xl mb-6 text-black border-b-4 border-black inline-block tracking-wide">
                        IDENTITY DOSSIER
                     </h2>

                     {isLoading ? (
                         <div className="space-y-4 animate-pulse mt-4">
                             <div className="h-4 bg-gray-200 w-3/4 rounded"></div>
                             <div className="h-4 bg-gray-200 w-1/2 rounded"></div>
                             <div className="h-24 bg-gray-200 w-full rounded mt-4"></div>
                             <div className="text-center font-comic text-xl text-red-600 mt-8 animate-bounce">
                                 ACCESSING SECURE MAINFRAME...
                             </div>
                         </div>
                     ) : persona.bio ? (
                         <div className="space-y-5 relative z-10 text-gray-800">
                             
                             <div className="grid grid-cols-1 gap-3">
                                <div className="flex items-center border-b border-gray-300 pb-1">
                                     <span className="font-bold bg-black text-white px-2 py-0.5 mr-2 text-xs uppercase">REAL NAME</span>
                                     <span className="font-bold text-lg text-blue-800">{persona.bio.realName}</span>
                                </div>
                                <div className="flex flex-col border-b border-gray-300 pb-1">
                                     <span className="font-bold text-xs uppercase text-gray-500 mb-1">POWERS / SKILLS</span>
                                     <span className="font-semibold text-gray-900 leading-tight text-base">{persona.bio.powers}</span>
                                </div>
                                <div className="flex flex-col border-b border-gray-300 pb-1">
                                     <span className="font-bold text-xs uppercase text-gray-500 mb-1">KNOWN WEAKNESS</span>
                                     <span className="font-semibold text-red-700 leading-tight text-base">{persona.bio.weakness}</span>
                                </div>
                             </div>

                             <div className="mt-4 bg-white p-3 border-l-4 border-blue-500 shadow-sm">
                                 <span className="text-xs font-bold uppercase text-gray-400 block mb-1">ORIGIN SUMMARY</span>
                                 <p className="leading-relaxed text-justify font-medium text-gray-800 font-sans text-base">
                                     {persona.bio.origin}
                                 </p>
                             </div>

                             <div className="mt-4 bg-yellow-300 p-3 border-2 border-black transform rotate-1 shadow-[3px_3px_0px_rgba(0,0,0,0.1)] text-center">
                                 <span className="font-bold text-[10px] uppercase tracking-widest block mb-1 text-black/60">Catchphrase Record</span>
                                 <p className="font-comic text-xl text-black">"{persona.bio.catchphrase}"</p>
                             </div>
                         </div>
                     ) : (
                         <div className="text-red-600 font-bold border-2 border-red-600 p-4 text-center mt-8">
                            ERROR: FILE ENCRYPTION FAILED.<br/>RETRY CONNECTION.
                         </div>
                     )}
                </div>
            </div>
        </div>
    );
};
