
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useMemo } from 'react';
import { ComicFace, INITIAL_PAGES, GATE_PAGE } from './types';
import { LoadingFX } from './LoadingFX';
import { soundManager } from './SoundManager';
import { hapticManager } from './HapticManager';

interface PanelProps {
    face?: ComicFace;
    allFaces: ComicFace[]; // Needed for cover "printing" status
    onChoice: (pageIndex: number, choice: string) => void;
    onOpenBook: () => void;
    onDownload: () => void;
    onReset: () => void;
    onPlayAudio: (face: ComicFace) => void;
}

export const Panel: React.FC<PanelProps> = ({ face, allFaces, onChoice, onOpenBook, onDownload, onReset, onPlayAudio }) => {
    
    // Determine the animation class deterministically based on face ID
    // so it doesn't change on re-renders but is random per page.
    const animationClass = useMemo(() => {
        if (!face || !face.id) return '';
        const anims = ['anim-mc-zoom', 'anim-mc-pan-left', 'anim-mc-pan-right', 'anim-mc-pan-up'];
        // Simple hash
        const hash = face.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return anims[hash % anims.length];
    }, [face?.id]);

    if (!face) return <div className="w-full h-full bg-gray-950" />;
    if (face.isLoading && !face.imageUrl) return <LoadingFX mode="page" />;
    
    const isFullBleed = face.type === 'cover' || face.type === 'back_cover';

    return (
        <div className={`panel-container relative group ${isFullBleed ? '!p-0 !bg-[#0a0a0a]' : ''}`}>
            <div className="gloss"></div>
            
            {face.imageUrl && (
                <img 
                    src={face.imageUrl} 
                    alt="Comic panel" 
                    className={`panel-image ${isFullBleed ? '!object-cover' : ''} ${animationClass}`} 
                />
            )}
            
            {/* Audio Button - Styled as Clean Speech Bubble */}
            {face.type === 'story' && face.narrative && !face.isLoading && (
                <button 
                  onClick={(e) => { e.stopPropagation(); hapticManager.light(); onPlayAudio(face); }}
                  className="absolute top-3 right-3 z-40 group/audio transition-all hover:-translate-y-1"
                  title="Play Narration"
                >
                    <div className="relative filter drop-shadow-md">
                        {/* Speech Bubble Shape */}
                        <svg width="50" height="42" viewBox="0 0 60 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M4 25C4 12.8497 13.8497 3 26 3H34C46.1503 3 56 12.8497 56 25C56 37.1503 46.1503 47 34 47H22L4 57V25Z" fill="white" stroke="black" strokeWidth="3"/>
                        </svg>
                        
                        {/* Icon/Spinner inside */}
                        <div className="absolute inset-0 pb-2 flex items-center justify-center">
                            {face.isAudioLoading ? (
                                <div className="w-4 h-4 border-2 border-gray-300 border-t-black rounded-full animate-spin"></div>
                            ) : (
                                <span className="text-xl group-hover/audio:scale-110 transition-transform">🔊</span>
                            )}
                        </div>
                    </div>
                </button>
            )}

            {/* Decision Buttons - Modern Look */}
            {face.isDecisionPage && face.choices.length > 0 && (
                <div className={`absolute bottom-0 inset-x-0 p-6 pb-12 flex flex-col gap-3 items-center justify-end transition-opacity duration-500 ${face.resolvedChoice ? 'opacity-0 pointer-events-none' : 'opacity-100'} bg-gradient-to-t from-black/90 via-black/60 to-transparent z-20`}>
                    <div className="bg-white border-2 border-black px-4 py-1 -rotate-1 shadow-[3px_3px_0px_black] mb-2">
                         <p className="text-black font-comic text-xl uppercase tracking-widest">DECISION POINT</p>
                    </div>
                    {face.choices.map((choice, i) => (
                        <button key={i} onClick={(e) => { e.stopPropagation(); hapticManager.medium(); if(face.pageIndex) onChoice(face.pageIndex, choice); }}
                          className={`comic-btn w-full py-3 px-6 text-xl font-bold tracking-wider relative overflow-hidden group/btn shadow-[4px_4px_0px_rgba(0,0,0,0.2)] border-2 border-white/50 hover:border-white transition-all transform hover:-translate-y-1 ${i===0 ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black' : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white drop-shadow-md'}`}>
                            <span className="relative z-10">{choice}</span>
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300"></div>
                        </button>
                    ))}
                </div>
            )}

            {/* Cover Action */}
            {face.type === 'cover' && (
                 <div className="absolute bottom-16 inset-x-0 flex justify-center z-20 px-4">
                     <button onClick={(e) => { e.stopPropagation(); soundManager.playPageTurn(); hapticManager.heavy(); onOpenBook(); }}
                      disabled={!allFaces.find(f => f.pageIndex === GATE_PAGE)?.imageUrl}
                      className="comic-btn bg-red-600 text-white px-8 py-4 text-3xl font-bold hover:scale-105 animate-bounce disabled:animate-none disabled:bg-gray-500 disabled:cursor-wait shadow-[6px_6px_0px_black] border-4 border-black uppercase tracking-widest w-full max-w-sm">
                         {(!allFaces.find(f => f.pageIndex === GATE_PAGE)?.imageUrl) ? 
                           <span className="text-xl flex flex-col items-center gap-1">
                               <span>INKING PAGES...</span>
                               <span className="text-sm opacity-80">{allFaces.filter(f => f.type==='story' && f.imageUrl && (f.pageIndex||0) <= GATE_PAGE).length} / {INITIAL_PAGES} READY</span>
                           </span> 
                           : 'OPEN COMIC'}
                     </button>
                 </div>
            )}

            {/* Back Cover Actions */}
            {face.type === 'back_cover' && (
                <div className="absolute bottom-20 inset-x-0 flex flex-col items-center gap-3 z-20 px-8">
                    <button onClick={(e) => { e.stopPropagation(); hapticManager.medium(); onDownload(); }} className="comic-btn w-full bg-blue-500 text-white px-6 py-3 text-lg font-bold hover:scale-105 shadow-[4px_4px_0px_black] border-2 border-black">SAVE AS PDF</button>
                    <button onClick={(e) => { e.stopPropagation(); soundManager.playFanfare(); hapticManager.heavy(); onReset(); }} className="comic-btn w-full bg-yellow-400 text-black px-6 py-3 text-lg font-bold hover:scale-105 shadow-[4px_4px_0px_black] border-2 border-black">NEW ADVENTURE</button>
                </div>
            )}
        </div>
    );
}
