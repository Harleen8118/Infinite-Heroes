
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';

const LOADING_FX = ["POW!", "BAM!", "ZAP!", "KRAK!", "SKREEE!", "WHOOSH!", "THWIP!", "BOOM!", "CRUNCH!", "SPLAT!", "INK!"];
const STATUS_MESSAGES = [
    "INKING LINES...", 
    "MIXING COLORS...", 
    "LETTERING BUBBLES...", 
    "SHARPENING PENCILS...", 
    "PLOTTING TWISTS...",
    "ADDING DRAMA...",
    "CHECKING CONTINUITY..."
];

interface LoadingFXProps {
    mode?: 'page' | 'card';
}

export const LoadingFX: React.FC<LoadingFXProps> = ({ mode = 'page' }) => {
    const [particles, setParticles] = useState<{id: number, text: string, x: string, y: string, rot: number, color: string, scale: number}[]>([]);
    const [statusIndex, setStatusIndex] = useState(0);
    const [progress, setProgress] = useState(0);

    // Particle Generator
    useEffect(() => {
        const interval = setInterval(() => {
            const id = Date.now();
            const text = LOADING_FX[Math.floor(Math.random() * LOADING_FX.length)];
            // Constrain position generally to center area, but vary based on mode
            const x = `${20 + Math.random() * 60}%`;
            const y = `${20 + Math.random() * 50}%`; // Keep slightly higher to avoid overlapping bar
            const rot = Math.random() * 60 - 30;
            const colors = ['text-yellow-400', 'text-red-600', 'text-blue-500', 'text-orange-500', 'text-purple-600', 'text-green-600'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const scale = mode === 'card' ? 0.6 : 1.0;
            
            setParticles(prev => [...prev, { id, text, x, y, rot, color, scale }].slice(-4)); // Keep max 4 to avoid clutter
        }, mode === 'card' ? 900 : 600);
        return () => clearInterval(interval);
    }, [mode]);

    // Status Message Cycler
    useEffect(() => {
        const interval = setInterval(() => {
            setStatusIndex(prev => (prev + 1) % STATUS_MESSAGES.length);
        }, 2200);
        return () => clearInterval(interval);
    }, []);

    // Simulated Progress Bar
    useEffect(() => {
        // Reset progress on mount
        setProgress(5);
        const interval = setInterval(() => {
            setProgress(prev => {
                // Asymptotic approach to 95%
                if (prev >= 95) return 95;
                const increment = Math.random() * (mode === 'card' ? 10 : 5);
                return prev + increment;
            });
        }, 500);
        return () => clearInterval(interval);
    }, [mode]);

    const isCard = mode === 'card';

    return (
        <div className={`w-full h-full bg-white overflow-hidden relative flex flex-col items-center justify-center select-none ${!isCard ? 'border-r-4 border-gray-300' : ''}`}>
            <style>{`
              @keyframes comic-pop {
                  0% { transform: translate(-50%, -50%) scale(0.2) rotate(var(--rot)); opacity: 0; }
                  20% { opacity: 1; }
                  50% { transform: translate(-50%, -50%) scale(var(--scale)) rotate(var(--rot)); opacity: 1; }
                  100% { transform: translate(-50%, -50%) scale(calc(var(--scale) * 1.1)) rotate(var(--rot)); opacity: 0; }
              }
              .comic-stripe {
                  background-image: linear-gradient(45deg, #000 25%, transparent 25%, transparent 50%, #000 50%, #000 75%, transparent 75%, transparent);
                  background-size: 10px 10px;
              }
            `}</style>
            
            {/* Halftone Background Pattern */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" 
                 style={{ backgroundImage: 'radial-gradient(circle, #000 1.5px, transparent 1.5px)', backgroundSize: '12px 12px' }}></div>
            
            {/* Particles */}
            {particles.map(p => (
                <div key={p.id} 
                     className={`absolute font-comic font-black italic ${p.color} whitespace-nowrap z-10`}
                     style={{ 
                         left: p.x, 
                         top: p.y, 
                         fontSize: isCard ? '1.5rem' : '4rem',
                         '--rot': `${p.rot}deg`, 
                         '--scale': p.scale,
                         animation: 'comic-pop 1.5s forwards ease-out',
                         textShadow: isCard ? '1px 1px 0 #000' : '3px 3px 0 #000',
                         WebkitTextStroke: isCard ? '0px' : '2px black'
                     } as React.CSSProperties}>
                    {p.text}
                </div>
            ))}

            {/* Central Visual (Optional - keeping clean for particles) */}
            
            {/* Bottom Status Area */}
            <div className={`absolute bottom-0 inset-x-0 ${isCard ? 'p-2' : 'p-12'} bg-white/95 border-t-2 border-black z-20`}>
                <div className="flex flex-col gap-1 w-full max-w-lg mx-auto">
                    {/* Status Text */}
                    <div className={`font-comic text-center uppercase ${isCard ? 'text-[10px] tracking-tight' : 'text-xl tracking-widest'} text-black animate-pulse`}>
                        {STATUS_MESSAGES[statusIndex]}
                    </div>
                    
                    {/* Progress Bar Container */}
                    <div className={`w-full ${isCard ? 'h-2 border' : 'h-6 border-4'} border-black bg-gray-200 relative overflow-hidden`}>
                        {/* Fill */}
                        <div 
                            className="h-full bg-yellow-400 absolute top-0 left-0 transition-all duration-300 ease-out flex items-center"
                            style={{ width: `${progress}%` }}
                        >
                            {/* Stripes on bar (only visible on larger page loader) */}
                            {!isCard && <div className="w-full h-full comic-stripe opacity-10"></div>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
