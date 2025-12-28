
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState } from 'react';
import { GENRES, LANGUAGES, VOICES, VILLAIN_ARCHETYPES, Persona, CharacterDetails } from './types';
import { soundManager } from './SoundManager';
import { hapticManager } from './HapticManager';
import { LoadingFX } from './LoadingFX';

interface SetupProps {
    show: boolean;
    isTransitioning: boolean;
    hero: Persona | null;
    friend: Persona | null;
    villain: Persona | null;
    heroName: string;
    friendName: string;
    villainName: string;
    heroVoice: string;
    friendVoice: string;
    villainVoice: string;
    villainArchetype: string;
    selectedGenre: string;
    selectedLanguage: string;
    customPremise: string;
    richMode: boolean;
    onHeroUpload: (file: File) => void;
    onFriendUpload: (file: File) => void;
    onVillainUpload: (file: File) => void;
    onHeroNameChange: (val: string) => void;
    onFriendNameChange: (val: string) => void;
    onVillainNameChange: (val: string) => void;
    onHeroVoiceChange: (val: string) => void;
    onFriendVoiceChange: (val: string) => void;
    onVillainVoiceChange: (val: string) => void;
    onVillainArchetypeChange: (val: string) => void;
    onGenreChange: (val: string) => void;
    onLanguageChange: (val: string) => void;
    onPremiseChange: (val: string) => void;
    onRichModeChange: (val: boolean) => void;
    onLaunch: () => void;
    onShowBio?: (role: string, persona: Persona | null, name: string) => void;
    
    // New Props for Details
    heroDetails: CharacterDetails;
    friendDetails: CharacterDetails;
    villainDetails: CharacterDetails;
    onHeroDetailsChange: (d: CharacterDetails) => void;
    onFriendDetailsChange: (d: CharacterDetails) => void;
    onVillainDetailsChange: (d: CharacterDetails) => void;
    onGenerateChar: (role: string) => void;
    isGeneratingChar: string | null;

    // Save/Load
    hasSave: boolean;
    onResume: () => void;
}

const CharacterCard = ({ 
    role, 
    color, 
    persona, 
    name, 
    onNameChange, 
    voice, 
    onVoiceChange, 
    onUpload,
    onShowBio,
    children,
    details,
    onDetailsChange,
    onGenerate,
    isGenerating
}: {
    role: string,
    color: string,
    persona: Persona | null,
    name: string,
    onNameChange: (v: string) => void,
    voice: string,
    onVoiceChange: (v: string) => void,
    onUpload: (f: File) => void,
    onShowBio?: (role: string, persona: Persona | null, name: string) => void,
    children?: React.ReactNode,
    details: CharacterDetails,
    onDetailsChange: (d: CharacterDetails) => void,
    onGenerate: () => void,
    isGenerating: boolean
}) => {
    const [showAdvanced, setShowAdvanced] = useState(false);

    const theme = {
        blue: { header: 'bg-blue-600', border: 'border-blue-800' },
        purple: { header: 'bg-purple-600', border: 'border-purple-800' },
        red: { header: 'bg-red-600', border: 'border-red-800' },
    }[color] || { header: 'bg-black', border: 'border-black' };

    const handleSketchUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            hapticManager.light();
            const reader = new FileReader();
            reader.onload = () => {
                const base64 = (reader.result as string).split(',')[1];
                onDetailsChange({ ...details, sketchBase64: base64 });
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="relative group">
            {/* 3D Block Shadow */}
            <div className={`absolute inset-0 bg-black rounded-xl translate-x-3 translate-y-3 transition-transform group-hover:translate-x-4 group-hover:translate-y-4`}></div>
            
            {/* Card Content */}
            <div className={`relative bg-white rounded-xl border-4 border-black overflow-hidden flex flex-col h-full`}>
                
                {/* Header Bar */}
                <div className={`${theme.header} p-3 border-b-4 border-black flex justify-between items-center`}>
                    <span className="font-comic text-2xl text-white tracking-widest uppercase drop-shadow-[2px_2px_0px_black]">{role}</span>
                    <div className="flex items-center gap-2">
                         {/* View Bio Button */}
                         {onShowBio && persona && (
                             <button 
                                onClick={(e) => { e.stopPropagation(); hapticManager.light(); onShowBio(role, persona, name); }}
                                className="bg-yellow-400 border-2 border-black rounded-full w-8 h-8 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform"
                                title="View Secret Intel"
                             >
                                 <span className="text-xl">📁</span>
                             </button>
                         )}
                         <div className="flex gap-1">
                            <div className="w-3 h-3 rounded-full bg-white border-2 border-black"></div>
                            <div className="w-3 h-3 rounded-full bg-white border-2 border-black"></div>
                         </div>
                    </div>
                </div>

                <div className="p-4 flex flex-col gap-4 h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
                    
                    <div className="flex gap-4">
                        {/* Mugshot Area */}
                        <div className="shrink-0 relative flex flex-col gap-2">
                             <div className="relative">
                                <div className="absolute -top-3 -left-2 bg-yellow-300 border-2 border-black px-2 py-0.5 transform -rotate-6 z-10 shadow-sm">
                                    <span className="text-[10px] font-bold font-comic text-black">PHOTO</span>
                                </div>
                                <label 
                                    className="block w-24 h-32 border-4 border-black bg-white cursor-pointer hover:brightness-95 transition-all shadow-[4px_4px_0px_rgba(0,0,0,0.1)] overflow-hidden relative group/upload">
                                    {isGenerating ? (
                                        <div className="w-full h-full bg-gray-100">
                                            <LoadingFX mode="card" />
                                        </div>
                                    ) : persona ? (
                                        <img src={`data:image/jpeg;base64,${persona.base64}`} className="w-full h-full object-cover" alt={role} />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100">
                                            <span className="text-4xl text-gray-300">?</span>
                                        </div>
                                    )}
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                            hapticManager.light();
                                            onUpload(e.target.files[0]);
                                        }
                                    }} />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/upload:opacity-100 flex items-center justify-center">
                                        <span className="text-white font-comic text-xs uppercase text-center leading-none">UPLOAD<br/>FINAL</span>
                                    </div>
                                </label>
                             </div>
                             
                             <button 
                                onClick={() => { hapticManager.medium(); onGenerate(); }}
                                disabled={isGenerating}
                                className="comic-btn bg-green-500 text-white text-xs py-1 px-1 w-24 shadow-[2px_2px_0px_black] disabled:bg-gray-400"
                             >
                                {isGenerating ? 'GEN...' : 'AI GEN'}
                             </button>
                        </div>

                        {/* Fields */}
                        <div className="flex-1 flex flex-col gap-4">
                            <div className="relative">
                                <div className="bg-black text-white inline-block px-2 py-0.5 border-2 border-transparent transform -skew-x-12 mb-1">
                                    <label className="font-comic text-xs font-bold tracking-wider transform skew-x-12 inline-block">CODENAME</label>
                                </div>
                                <input 
                                    type="text" 
                                    value={name} 
                                    onChange={(e) => onNameChange(e.target.value)}
                                    className="w-full bg-transparent border-b-4 border-black font-comic text-xl uppercase text-black placeholder-gray-400 focus:outline-none focus:border-yellow-400 focus:bg-yellow-50 transition-colors px-1"
                                    placeholder="ENTER NAME"
                                />
                            </div>
                            
                            <div className="relative">
                                 <div className="bg-white border-2 border-black inline-block px-2 py-0.5 transform -skew-x-12 mb-1 shadow-[2px_2px_0px_rgba(0,0,0,0.1)]">
                                    <label className="font-comic text-xs font-bold tracking-wider text-black transform skew-x-12 inline-block">VOICE PRINT</label>
                                 </div>
                                 <select 
                                    value={voice} 
                                    onChange={(e) => onVoiceChange(e.target.value)}
                                    className="w-full bg-white border-2 border-black font-comic text-sm text-black p-1 cursor-pointer focus:bg-yellow-50 shadow-[2px_2px_0px_black]"
                                 >
                                    {VOICES.map(v => <option key={v} value={v} className="text-black">{v}</option>)}
                                 </select>
                            </div>
                        </div>
                    </div>

                    {/* Expandable Advanced Section */}
                    <div className="mt-2 border-t-2 border-dashed border-gray-400 pt-2">
                        <button 
                            onClick={() => { hapticManager.light(); setShowAdvanced(!showAdvanced); }}
                            className="w-full text-left font-comic text-sm text-gray-600 hover:text-black flex justify-between items-center"
                        >
                            <span>ADVANCED INTEL (OPTIONAL)</span>
                            <span>{showAdvanced ? '[-]' : '[+]'}</span>
                        </button>
                        
                        {showAdvanced && (
                            <div className="mt-2 space-y-3 bg-yellow-50 p-2 border-2 border-gray-300 animate-in slide-in-from-top-2">
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Visual Traits</label>
                                    <input 
                                        type="text" 
                                        className="w-full text-xs border border-gray-400 p-1 font-mono bg-white text-black"
                                        placeholder="e.g. Glowing eyes, Cybernetic arm..."
                                        value={details.appearance}
                                        onChange={(e) => onDetailsChange({...details, appearance: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Personality</label>
                                    <input 
                                        type="text" 
                                        className="w-full text-xs border border-gray-400 p-1 font-mono bg-white text-black"
                                        placeholder="e.g. Grumpy, Optimistic..."
                                        value={details.personality}
                                        onChange={(e) => onDetailsChange({...details, personality: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold uppercase text-gray-500 mb-1">Reference Sketch</label>
                                    <div className="flex items-center gap-2">
                                        <input 
                                            type="file" 
                                            accept="image/*"
                                            className="text-[10px] w-full text-black"
                                            onChange={handleSketchUpload}
                                        />
                                        {details.sketchBase64 && (
                                            <div className="w-8 h-8 border border-black shrink-0">
                                                <img src={`data:image/jpeg;base64,${details.sketchBase64}`} className="w-full h-full object-cover" alt="ref" />
                                            </div>
                                        )}
                                        {details.sketchBase64 && (
                                            <button onClick={() => { hapticManager.light(); onDetailsChange({...details, sketchBase64: undefined}); }} className="text-red-500 font-bold">×</button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {children && (
                        <div className="mt-auto pt-3 border-t-2 border-dashed border-gray-400">
                            {children}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export const Setup: React.FC<SetupProps> = (props) => {
    if (!props.show && !props.isTransitioning) return null;

    return (
        <div className={`fixed inset-0 z-[200] overflow-y-auto overflow-x-hidden bg-gray-900 ${props.isTransitioning ? 'pointer-events-none' : ''}`}>
             
             {/* Split Screen Container */}
             <div 
               className={`min-h-screen w-full flex flex-col lg:flex-row bg-gray-100 transition-all duration-1000 ${props.isTransitioning ? 'scale-110 opacity-0' : 'scale-100 opacity-100'}`}
             >
                {/* LEFT PANEL: Branding */}
                <div className="w-full lg:w-[480px] shrink-0 bg-[#ffd700] border-b-8 lg:border-b-0 lg:border-r-8 border-black p-8 lg:p-12 flex flex-col relative overflow-hidden">
                    <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #000 2px, transparent 2.5px)', backgroundSize: '20px 20px' }}></div>
                    <div className="absolute top-[-50px] right-[-50px] w-40 h-40 bg-red-500 rounded-full border-4 border-black"></div>
                    <div className="absolute bottom-[10%] left-[-20px] w-24 h-24 bg-blue-500 transform rotate-45 border-4 border-black"></div>

                    <div className="relative z-10 mt-8 transform -rotate-2 hover:rotate-0 transition-transform duration-500">
                        <div className="bg-white border-4 border-black p-6 shadow-[10px_10px_0px_black]">
                             <h1 className="font-comic text-7xl lg:text-8xl leading-[0.85] text-center">
                                 <span className="block text-red-600 drop-shadow-[4px_4px_0px_black]">INFINITE</span>
                                 <span className="block text-black drop-shadow-[4px_4px_0px_rgba(0,0,0,0.2)]">HEROES</span>
                             </h1>
                             <div className="mt-4 bg-black text-white text-center font-comic text-xl py-2 -rotate-1">
                                 ISSUE #1: ORIGIN STORY
                             </div>
                        </div>
                    </div>

                    <div className="mt-auto relative z-10 space-y-4">
                        {props.hasSave && (
                            <button 
                                onClick={() => { hapticManager.medium(); props.onResume(); }}
                                className="w-full bg-white border-4 border-black p-4 shadow-[6px_6px_0px_black] transform rotate-1 hover:scale-105 transition-transform flex items-center justify-center gap-2"
                            >
                                <span className="text-2xl">💾</span>
                                <span className="font-comic text-2xl text-black">RESUME MISSION</span>
                            </button>
                        )}
                        
                        <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_black] transform rotate-1">
                            <p className="font-comic text-lg text-black text-center">
                                "The Multiverse is collapsing! We need a new hero to save the timeline. Assemble your team and start the adventure!"
                            </p>
                        </div>
                    </div>
                </div>

                {/* RIGHT PANEL: Dashboard */}
                <div className="flex-1 bg-[#f0f0f0] p-4 md:p-8 lg:p-12 overflow-y-auto relative">
                    <div className="absolute inset-0 pointer-events-none opacity-5" 
                         style={{ backgroundImage: `linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
                    </div>

                    <div className="max-w-5xl mx-auto space-y-10 relative z-10 pb-20">
                        
                        {/* SECTION 1: CAST */}
                        <section>
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-black text-white flex items-center justify-center font-comic text-3xl border-4 border-yellow-400 shadow-[4px_4px_0px_rgba(0,0,0,0.2)]">1</div>
                                <h2 className="font-comic text-4xl text-black uppercase tracking-wide drop-shadow-sm">Assemble The Team</h2>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                                <CharacterCard 
                                    role="HERO" color="blue" 
                                    persona={props.hero} name={props.heroName} onNameChange={props.onHeroNameChange} 
                                    voice={props.heroVoice} onVoiceChange={props.onHeroVoiceChange} onUpload={props.onHeroUpload}
                                    onShowBio={props.onShowBio}
                                    details={props.heroDetails} onDetailsChange={props.onHeroDetailsChange}
                                    onGenerate={() => props.onGenerateChar('hero')} isGenerating={props.isGeneratingChar === 'hero'}
                                >
                                    {!props.hero && (
                                        <div className="bg-red-100 text-red-600 text-xs font-bold text-center border border-red-200 py-1 animate-pulse">
                                            ⚠️ IDENTITY REQUIRED
                                        </div>
                                    )}
                                </CharacterCard>

                                <CharacterCard 
                                    role="SIDEKICK" color="purple" 
                                    persona={props.friend} name={props.friendName} onNameChange={props.onFriendNameChange} 
                                    voice={props.friendVoice} onVoiceChange={props.onFriendVoiceChange} onUpload={props.onFriendUpload}
                                    onShowBio={props.onShowBio}
                                    details={props.friendDetails} onDetailsChange={props.onFriendDetailsChange}
                                    onGenerate={() => props.onGenerateChar('friend')} isGenerating={props.isGeneratingChar === 'friend'}
                                />

                                <CharacterCard 
                                    role="NEMESIS" color="red" 
                                    persona={props.villain} name={props.villainName} onNameChange={props.onVillainNameChange} 
                                    voice={props.villainVoice} onVoiceChange={props.onVillainVoiceChange} onUpload={props.onVillainUpload}
                                    onShowBio={props.onShowBio}
                                    details={props.villainDetails} onDetailsChange={props.onVillainDetailsChange}
                                    onGenerate={() => props.onGenerateChar('villain')} isGenerating={props.isGeneratingChar === 'villain'}
                                >
                                    <div className="relative">
                                        <div className="bg-gray-800 text-white inline-block px-2 py-0.5 text-[10px] font-bold uppercase mb-1 transform -skew-x-12">
                                            ARCHETYPE
                                        </div>
                                        <select 
                                            value={props.villainArchetype} onChange={(e) => props.onVillainArchetypeChange(e.target.value)}
                                            className="w-full bg-white border-2 border-black font-comic text-xs text-black p-1 cursor-pointer"
                                        >
                                            {VILLAIN_ARCHETYPES.map(a => <option key={a} value={a} className="text-black">{a}</option>)}
                                        </select>
                                    </div>
                                </CharacterCard>
                            </div>
                        </section>

                        {/* SECTION 2: SETTINGS */}
                        <section>
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-black text-white flex items-center justify-center font-comic text-3xl border-4 border-yellow-400 shadow-[4px_4px_0px_rgba(0,0,0,0.2)]">2</div>
                                <h2 className="font-comic text-4xl text-black uppercase tracking-wide drop-shadow-sm">Mission Parameters</h2>
                            </div>

                            <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_black] relative">
                                <div className="absolute top-2 left-2 w-3 h-3 bg-gray-300 rounded-full border border-black"></div>
                                <div className="absolute top-2 right-2 w-3 h-3 bg-gray-300 rounded-full border border-black"></div>
                                <div className="absolute bottom-2 left-2 w-3 h-3 bg-gray-300 rounded-full border border-black"></div>
                                <div className="absolute bottom-2 right-2 w-3 h-3 bg-gray-300 rounded-full border border-black"></div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div>
                                        <label className="block font-comic text-2xl mb-2 text-black uppercase">Genre Selection</label>
                                        <select 
                                            value={props.selectedGenre} onChange={(e) => props.onGenreChange(e.target.value)}
                                            className="w-full font-comic text-xl text-black border-4 border-black p-3 bg-yellow-50 focus:bg-white focus:outline-none shadow-[4px_4px_0px_rgba(0,0,0,0.1)] transition-all cursor-pointer"
                                        >
                                            {GENRES.map(g => <option key={g} value={g} className="text-black">{g}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block font-comic text-2xl mb-2 text-black uppercase">Language</label>
                                        <select 
                                            value={props.selectedLanguage} onChange={(e) => props.onLanguageChange(e.target.value)}
                                            className="w-full font-comic text-xl text-black border-4 border-black p-3 bg-white focus:outline-none shadow-[4px_4px_0px_rgba(0,0,0,0.1)] cursor-pointer"
                                        >
                                            {LANGUAGES.map(l => <option key={l.code} value={l.code} className="text-black">{l.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                {props.selectedGenre === 'Custom' && (
                                    <div className="mt-6">
                                        <label className="block font-comic text-2xl mb-2 text-black uppercase">Classified Premise</label>
                                        <textarea 
                                            value={props.customPremise} onChange={(e) => props.onPremiseChange(e.target.value)}
                                            placeholder="Enter Top Secret details here..."
                                            className="w-full font-comic text-lg text-black border-4 border-black p-3 h-24 resize-none focus:outline-none bg-gray-50 font-mono"
                                        />
                                    </div>
                                )}

                                <div className="mt-8 pt-6 border-t-4 border-black flex items-center justify-between">
                                     <label className="flex items-center gap-4 cursor-pointer group select-none" onClick={() => hapticManager.light()}>
                                        <div className={`w-8 h-8 border-4 border-black flex items-center justify-center transition-all shadow-[3px_3px_0px_black] group-active:translate-y-1 group-active:shadow-none ${props.richMode ? 'bg-green-500' : 'bg-white'}`}>
                                            {props.richMode && <span className="text-white text-2xl font-bold">✓</span>}
                                        </div>
                                        <input type="checkbox" checked={props.richMode} onChange={(e) => props.onRichModeChange(e.target.checked)} className="hidden" />
                                        <div className="flex flex-col">
                                            <span className="font-comic text-xl text-black leading-none">NOVEL MODE</span>
                                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">Enhanced Dialogue</span>
                                        </div>
                                     </label>
                                </div>
                            </div>
                        </section>

                        {/* LAUNCH */}
                        <div className="pt-6">
                             <button 
                                onClick={() => { soundManager.playFanfare(); hapticManager.heavy(); props.onLaunch(); }}
                                disabled={!props.hero || props.isTransitioning} 
                                className="group relative w-full block h-24"
                             >
                                <div className="absolute inset-0 bg-black rounded-xl translate-y-3 translate-x-3 transition-transform group-hover:translate-x-4 group-hover:translate-y-4"></div>
                                <div className={`absolute inset-0 bg-red-600 border-4 border-black rounded-xl flex items-center justify-center transition-transform group-hover:-translate-y-1 group-active:translate-y-2 group-active:translate-x-2 ${!props.hero ? 'grayscale bg-gray-500 cursor-not-allowed' : 'cursor-pointer bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%,transparent_100%)] bg-[length:250%_250%,100%_100%] bg-[position:-100%_0,0_0] hover:bg-[position:200%_0,0_0] duration-[1500ms]'}`}>
                                    <span className="font-comic text-6xl text-yellow-400 tracking-[0.2em] drop-shadow-[4px_4px_0px_rgba(0,0,0,0.5)] uppercase italic transform -skew-x-12">
                                        {props.isTransitioning ? 'WARPING...' : 'START ADVENTURE'}
                                    </span>
                                </div>
                             </button>
                        </div>
                    </div>
                </div>
             </div>
        </div>
    );
}
