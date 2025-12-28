
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { ComicFace, TOTAL_PAGES } from './types';
import { Panel } from './Panel';
import { soundManager } from './SoundManager';
import { hapticManager } from './HapticManager';

interface BookProps {
    comicFaces: ComicFace[];
    currentSheetIndex: number;
    isStarted: boolean;
    isSetupVisible: boolean;
    onSheetClick: (index: number) => void;
    onChoice: (pageIndex: number, choice: string) => void;
    onOpenBook: () => void;
    onDownload: () => void;
    onReset: () => void;
    onPlayAudio: (face: ComicFace) => void;
}

export const Book: React.FC<BookProps> = (props) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Play appear sound when setup hides and transition ends
    useEffect(() => {
        if (props.isStarted && !props.isSetupVisible) {
            // Short delay to match transition
            const t = setTimeout(() => {
               soundManager.playBookAppear();
               hapticManager.heavy();
            }, 500);
            return () => clearTimeout(t);
        }
    }, [props.isStarted, props.isSetupVisible]);

    const sheetsToRender: { front: ComicFace | undefined, back: ComicFace | undefined }[] = [];

    if (props.comicFaces.length > 0) {
        if (isMobile) {
            // Mobile: 1 Page per Sheet. Stack-like flip.
            // Sheet 0: Front=Page0, Back=Blank (or texture)
            // Sheet 1: Front=Page1, Back=Blank
            // etc.
            // We iterate through ALL faces.
            props.comicFaces.sort((a,b) => (a.pageIndex||0) - (b.pageIndex||0)).forEach(face => {
                sheetsToRender.push({ front: face, back: undefined });
            });
        } else {
            // Desktop: 2 Pages per Sheet (Spread)
            sheetsToRender.push({ front: props.comicFaces[0], back: props.comicFaces.find(f => f.pageIndex === 1) });
            for (let i = 2; i <= TOTAL_PAGES; i += 2) {
                sheetsToRender.push({ front: props.comicFaces.find(f => f.pageIndex === i), back: props.comicFaces.find(f => f.pageIndex === i + 1) });
            }
        }
    } else if (props.isSetupVisible) {
        sheetsToRender.push({ front: undefined, back: undefined });
    }

    const handleSheetClick = (i: number) => {
        // Simple logic: if click leads to a state change, play sound.
        // We let the parent App decide if the flip is valid, but we provide instant feedback here.
        soundManager.playPageTurn();
        hapticManager.medium();
        props.onSheetClick(i);
    };

    return (
        <div className={`book ${!isMobile && props.currentSheetIndex > 0 ? 'opened' : ''} transition-all duration-1000 ease-in-out`}
           style={ (props.isSetupVisible) ? { transform: 'translateZ(-600px) translateY(-100px) rotateX(20deg) scale(0.9)', filter: 'blur(6px) brightness(0.7)', pointerEvents: 'none' } : {}}>
          {sheetsToRender.map((sheet, i) => (
              <div key={i} className={`paper ${i < props.currentSheetIndex ? 'flipped' : ''}`} style={{ zIndex: i < props.currentSheetIndex ? i : sheetsToRender.length - i }}
                   onClick={() => handleSheetClick(i)}>
                  <div className="front">
                      <Panel face={sheet.front} allFaces={props.comicFaces} onChoice={props.onChoice} onOpenBook={props.onOpenBook} onDownload={props.onDownload} onReset={props.onReset} onPlayAudio={props.onPlayAudio} />
                  </div>
                  <div className="back">
                      {/* On mobile, back is just paper texture to denote 'flipped' state before next page takes over or just hidden? 
                          Actually, in 3D stack mode, if we flip Sheet 0, we see its back. But Sheet 1 is behind it. 
                          So transparency/hidden back might be better if we want to see Sheet 1 immediately?
                          But 'flipped' rotates -180deg. 
                          If Sheet 0 is flipped, we see Back of Sheet 0. 
                          If we want to see Front of Sheet 1, Back of Sheet 0 must be transparent or hidden? 
                          Let's try standard paper behavior first. 
                      */}
                      { !isMobile ? 
                        <Panel face={sheet.back} allFaces={props.comicFaces} onChoice={props.onChoice} onOpenBook={props.onOpenBook} onDownload={props.onDownload} onReset={props.onReset} onPlayAudio={props.onPlayAudio} />
                        : <div className="w-full h-full bg-gray-200" /> /* Mobile Back is blank/texture */
                      }
                  </div>
              </div>
          ))}
      </div>
    );
}
