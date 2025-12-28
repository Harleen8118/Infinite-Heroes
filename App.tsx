
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import jsPDF from 'jspdf';
import { MAX_STORY_PAGES, BACK_COVER_PAGE, TOTAL_PAGES, INITIAL_PAGES, BATCH_SIZE, DECISION_PAGES, GENRES, TONES, LANGUAGES, VOICES, VILLAIN_ARCHETYPES, ComicFace, Beat, Persona, CharacterBio, CharacterDetails } from './types';
import { Setup } from './Setup';
import { Book } from './Book';
import { useApiKey } from './useApiKey';
import { ApiKeyDialog } from './ApiKeyDialog';
import { BioModal } from './BioModal';
import { soundManager } from './SoundManager';

// --- Constants ---
const MODEL_TEXT_NAME = "gemini-3-flash-preview";
const MODEL_IMAGE_GEN_NAME = "gemini-2.5-flash-image";
const MODEL_TTS_NAME = "gemini-2.5-flash-preview-tts";
const SAVE_KEY = "infinite_heroes_save";

const App: React.FC = () => {
  // --- API Key Hook ---
  const { validateApiKey, setShowApiKeyDialog, showApiKeyDialog, handleApiKeyDialogContinue } = useApiKey();

  const [hero, setHeroState] = useState<Persona | null>(null);
  const [friend, setFriendState] = useState<Persona | null>(null);
  const [villain, setVillainState] = useState<Persona | null>(null);
  
  const [heroName, setHeroName] = useState("Hero");
  const [friendName, setFriendName] = useState("Sidekick");
  const [villainName, setVillainName] = useState("The Villain");
  
  const [heroVoice, setHeroVoice] = useState(VOICES[3]); // Fenrir
  const [friendVoice, setFriendVoice] = useState(VOICES[0]); // Puck
  const [villainVoice, setVillainVoice] = useState(VOICES[1]); // Charon (Deep)
  
  const [villainArchetype, setVillainArchetype] = useState(VILLAIN_ARCHETYPES[0]);

  // --- Character Details State ---
  const [heroDetails, setHeroDetails] = useState<CharacterDetails>({ appearance: '', personality: '' });
  const [friendDetails, setFriendDetails] = useState<CharacterDetails>({ appearance: '', personality: '' });
  const [villainDetails, setVillainDetails] = useState<CharacterDetails>({ appearance: '', personality: '' });
  const [isGeneratingChar, setIsGeneratingChar] = useState<string | null>(null);

  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const [selectedLanguage, setSelectedLanguage] = useState(LANGUAGES[0].code);
  const [customPremise, setCustomPremise] = useState("");
  const [storyTone, setStoryTone] = useState(TONES[0]);
  const [richMode, setRichMode] = useState(true);
  const [storyTitle, setStoryTitle] = useState("Infinite Heroes");
  
  const heroRef = useRef<Persona | null>(null);
  const friendRef = useRef<Persona | null>(null);
  const villainRef = useRef<Persona | null>(null);

  const setHero = (p: Persona | null) => { setHeroState(p); heroRef.current = p; };
  const setFriend = (p: Persona | null) => { setFriendState(p); friendRef.current = p; };
  const setVillain = (p: Persona | null) => { setVillainState(p); villainRef.current = p; };
  
  const [comicFaces, setComicFaces] = useState<ComicFace[]>([]);
  const [currentSheetIndex, setCurrentSheetIndex] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  
  // --- Transition States ---
  const [showSetup, setShowSetup] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // --- Bio Modal State ---
  const [activeBio, setActiveBio] = useState<{ role: string, persona: Persona } | null>(null);
  const [isBioLoading, setIsBioLoading] = useState(false);
  
  // --- Save State ---
  const [hasSave, setHasSave] = useState(false);

  const generatingPages = useRef(new Set<number>());
  const historyRef = useRef<ComicFace[]>([]);

  // Check for save on mount
  useEffect(() => {
    try {
        if (localStorage.getItem(SAVE_KEY)) setHasSave(true);
    } catch (e) {}
  }, []);

  // Save Progress Logic
  useEffect(() => {
    // Only auto-save if story is started or significant setup is done (hero exists)
    if (!isStarted && !heroRef.current) return;
    
    const timeout = setTimeout(() => {
        try {
            const stateToSave = {
                hero: heroRef.current,
                friend: friendRef.current,
                villain: villainRef.current,
                heroName, friendName, villainName,
                heroVoice, friendVoice, villainVoice, villainArchetype,
                heroDetails, friendDetails, villainDetails,
                selectedGenre, selectedLanguage, customPremise, storyTone, richMode, storyTitle,
                // Do not save blob URLs or loading states
                comicFaces: comicFaces.map(f => ({...f, audioUrl: undefined, isAudioLoading: false})),
                currentSheetIndex,
                isStarted
            };
            localStorage.setItem(SAVE_KEY, JSON.stringify(stateToSave));
            setHasSave(true);
        } catch (e) {
            console.warn("Save failed", e);
        }
    }, 2000); // Debounce save
    return () => clearTimeout(timeout);
  }, [comicFaces, currentSheetIndex, isStarted, hero, friend, villain, heroName, friendName, villainName]);

  const handleResume = () => {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        
        // Restore refs and state
        setHero(data.hero); 
        setFriend(data.friend); 
        setVillain(data.villain);
        
        setHeroName(data.heroName);
        setFriendName(data.friendName);
        setVillainName(data.villainName);
        
        setHeroVoice(data.heroVoice);
        setFriendVoice(data.friendVoice);
        setVillainVoice(data.villainVoice);
        setVillainArchetype(data.villainArchetype);
        
        setHeroDetails(data.heroDetails || {appearance: '', personality: ''});
        setFriendDetails(data.friendDetails || {appearance: '', personality: ''});
        setVillainDetails(data.villainDetails || {appearance: '', personality: ''});
        
        setSelectedGenre(data.selectedGenre);
        setSelectedLanguage(data.selectedLanguage);
        setCustomPremise(data.customPremise);
        setStoryTone(data.storyTone);
        setRichMode(data.richMode);
        setStoryTitle(data.storyTitle);
        
        setComicFaces(data.comicFaces);
        historyRef.current = data.comicFaces;
        
        setCurrentSheetIndex(data.currentSheetIndex);
        setIsStarted(data.isStarted);
        
        if (data.isStarted) {
            setShowSetup(false);
            soundManager.startThemeBGM(data.selectedGenre);
        }
    } catch (e) {
        console.error("Resume failed", e);
        alert("Could not resume previous session. The file might be corrupted.");
    }
  };

  // --- Audio Utils ---
  const pcmToWav = (pcmBase64: string, sampleRate: number = 24000): string => {
    const binaryString = atob(pcmBase64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Create WAV header
    const wavHeader = new ArrayBuffer(44);
    const view = new DataView(wavHeader);
    
    // RIFF chunk descriptor
    view.setUint32(0, 0x52494646, false); // "RIFF"
    view.setUint32(4, 36 + len, true); // File size
    view.setUint32(8, 0x57415645, false); // "WAVE"
    
    // fmt sub-chunk
    view.setUint32(12, 0x666d7420, false); // "fmt "
    view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
    view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
    view.setUint16(22, 1, true); // NumChannels (1 for mono)
    view.setUint32(24, sampleRate, true); // SampleRate
    view.setUint32(28, sampleRate * 2, true); // ByteRate (SampleRate * NumChannels * BitsPerSample/8)
    view.setUint16(32, 2, true); // BlockAlign (NumChannels * BitsPerSample/8)
    view.setUint16(34, 16, true); // BitsPerSample
    
    // data sub-chunk
    view.setUint32(36, 0x64617461, false); // "data"
    view.setUint32(40, len, true); // Subchunk2Size
    
    const blob = new Blob([wavHeader, bytes], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  };

  // --- AI Helpers ---
  const getAI = () => {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  };

  const handleAPIError = (e: any) => {
    const msg = String(e);
    console.error("API Error:", msg);
    if (
      msg.includes('Requested entity was not found') || 
      msg.includes('API_KEY_INVALID') || 
      msg.toLowerCase().includes('permission denied') || 
      msg.includes('403')
    ) {
      setShowApiKeyDialog(true);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const generatePageAudio = async (face: ComicFace) => {
      if (face.type !== 'story' || !face.narrative) return;
      
      updateFaceState(face.id, { isAudioLoading: true });

      try {
          const ai = getAI();
          const { caption, dialogue, focus_char } = face.narrative;
          
          let script = "";
          const speakerConfigs = [];
          
          // Narrator is always present
          speakerConfigs.push({
               speaker: 'Narrator',
               voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          });
          if (caption) script += `Narrator: ${caption}\n`;

          // Add character if dialogue exists
          if (dialogue) {
               let speakerName = 'Hero';
               let voiceName = heroVoice;
               
               if (focus_char === 'friend') {
                 speakerName = 'Sidekick';
                 voiceName = friendVoice;
               } else if (focus_char === 'villain') {
                 speakerName = 'Villain';
                 voiceName = villainVoice;
               }
               
               speakerConfigs.push({
                   speaker: speakerName,
                   voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } }
               });
               script += `${speakerName}: ${dialogue}`;
          }

          if (!script.trim()) {
               updateFaceState(face.id, { isAudioLoading: false });
               return;
          }

          const response = await ai.models.generateContent({
              model: MODEL_TTS_NAME,
              contents: [{ parts: [{ text: script }] }],
              config: {
                  responseModalities: [Modality.AUDIO],
                  speechConfig: {
                      multiSpeakerVoiceConfig: {
                          speakerVoiceConfigs: speakerConfigs
                      }
                  }
              }
          });

          const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (audioData) {
              const url = pcmToWav(audioData, 24000);
              updateFaceState(face.id, { audioUrl: url, isAudioLoading: false });
          } else {
              throw new Error("No audio data returned");
          }
      } catch (e) {
          console.error("Audio gen failed", e);
          updateFaceState(face.id, { isAudioLoading: false });
      }
  };

  const playAudio = (face: ComicFace) => {
      if (face.audioUrl) {
          const audio = new Audio(face.audioUrl);
          audio.play();
      } else {
          generatePageAudio(face).then(() => {
             setComicFaces(prev => {
                 const updated = prev.find(f => f.id === face.id);
                 if (updated?.audioUrl) {
                     new Audio(updated.audioUrl).play();
                 }
                 return prev;
             });
          });
      }
  };

  const handleShowBio = async (role: string, persona: Persona | null, name: string) => {
      if (!persona) return;
      
      setActiveBio({ role, persona });
      
      // If bio already exists, no need to regenerate
      if (persona.bio) {
          return;
      }

      setIsBioLoading(true);
      try {
          const ai = getAI();
          // Construct prompt
          let context = `Genre: ${selectedGenre}. `;
          if (role === 'VILLAIN') context += `Archetype: ${villainArchetype}. `;
          if (customPremise) context += `Premise: ${customPremise}.`;
          
          // Inject detailed info if available
          const details = persona.details;
          if (details) {
              if (details.personality) context += ` Personality Traits: ${details.personality}.`;
              if (details.appearance) context += ` Visual Appearance: ${details.appearance}.`;
          }

          const prompt = `
            Create a comic book character biography.
            Role: ${role}
            Name: "${name}"
            ${context}
            
            Return JSON with:
            {
                "realName": "Secret identity name",
                "origin": "Brief 2 sentence origin story (approx 30 words)",
                "powers": "List of powers/skills",
                "weakness": "One fatal flaw or weakness",
                "catchphrase": "A short, cool catchphrase"
            }
          `;

          const res = await ai.models.generateContent({
              model: MODEL_TEXT_NAME,
              contents: prompt,
              config: { responseMimeType: 'application/json' }
          });
          
          let rawText = res.text || "{}";
          rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
          const bio: CharacterBio = JSON.parse(rawText);

          // Update the specific persona with the new bio
          const updatedPersona = { ...persona, bio };
          setActiveBio({ role, persona: updatedPersona });

          if (role === 'HERO') setHero(updatedPersona);
          else if (role === 'SIDEKICK') setFriend(updatedPersona);
          else if (role === 'NEMESIS' || role === 'VILLAIN') setVillain(updatedPersona);

      } catch (e) {
          console.error("Bio gen failed", e);
          handleAPIError(e);
      } finally {
          setIsBioLoading(false);
      }
  };

  const generateBeat = async (history: ComicFace[], isRightPage: boolean, pageNum: number, isDecisionPage: boolean): Promise<Beat> => {
    if (!heroRef.current) throw new Error("No Hero");

    const isFinalPage = pageNum === MAX_STORY_PAGES;
    const langName = LANGUAGES.find(l => l.code === selectedLanguage)?.name || "English";

    // Get relevant history
    const relevantHistory = history
        .filter(p => p.type === 'story' && p.narrative && (p.pageIndex || 0) < pageNum)
        .sort((a, b) => (a.pageIndex || 0) - (b.pageIndex || 0));

    const historyText = relevantHistory.map(p => 
      `[Page ${p.pageIndex}] [Focus: ${p.narrative?.focus_char}] (Caption: "${p.narrative?.caption || ''}") (Dialogue: "${p.narrative?.dialogue || ''}") (Scene: ${p.narrative?.scene}) ${p.resolvedChoice ? `-> USER CHOICE: "${p.resolvedChoice}"` : ''}`
    ).join('\n');

    // Aggressive Co-Star Logic
    let friendInstruction = "Not yet introduced.";
    if (friendRef.current) {
        friendInstruction = `ACTIVE and PRESENT. Name: "${friendName}".`;
    }
    
    // Villain Logic
    let villainInstruction = `Name: "${villainName}". Archetype: "${villainArchetype}".`;
    if (villainRef.current) {
        villainInstruction += " ACTIVE and REVEALED.";
    } else {
        // Encourage villain appearance in mid-story if not yet present
        if (pageNum >= 4 && pageNum <= 8) {
             villainInstruction += " THE ANTAGONIST. Introduce them now if appropriate for the 'Complication' phase.";
        } else {
             villainInstruction += " Lurking in the shadows. Reveal only if dramatic tension demands it.";
        }
    }

    // Determine Core Story Driver
    let coreDriver = `GENRE: ${selectedGenre}. TONE: ${storyTone}.`;
    if (selectedGenre === 'Custom') {
        coreDriver = `STORY PREMISE: ${customPremise || "A totally unique, unpredictable adventure"}.`;
    }
    
    // Guardrails
    const guardrails = `
    NEGATIVE CONSTRAINTS:
    1. UNLESS GENRE IS "Dark Sci-Fi" OR "Superhero Action" OR "Custom": DO NOT use technical jargon like "Quantum", "Timeline", "Portal".
    2. IF GENRE IS "Teen Drama" OR "Lighthearted Comedy": The "Villain" might just be a bully, a rival, or a strict authority figure, not a murderer. Match the genre.
    `;

    // BASE INSTRUCTION
    let instruction = `Continue the story. ALL OUTPUT TEXT MUST BE IN ${langName.toUpperCase()}. ${coreDriver} ${guardrails}`;
    if (richMode) {
        instruction += " RICH/NOVEL MODE ENABLED. Prioritize deeper thoughts and descriptions.";
    }

    if (isFinalPage) {
        instruction += " FINAL PAGE. KARMIC CLIFFHANGER REQUIRED. Text must end with 'TO BE CONTINUED...'.";
    } else if (isDecisionPage) {
        instruction += " End with a PSYCHOLOGICAL choice about VALUES, RELATIONSHIPS, or RISK.";
    } else {
        if (pageNum === 1) {
            instruction += " INCITING INCIDENT. Establish the status quo then disrupt it.";
        } else if (pageNum <= 4) {
            instruction += " RISING ACTION. Engagement with the new situation.";
        } else if (pageNum <= 8) {
            instruction += " COMPLICATION. The Villain/Antagonist creates a major conflict.";
        } else {
            instruction += " CLIMAX. Confrontation.";
        }
    }

    const capLimit = richMode ? "max 35 words" : "max 15 words";
    const diaLimit = richMode ? "max 30 words" : "max 12 words";

    const prompt = `
You are writing a comic book script. PAGE ${pageNum} of ${MAX_STORY_PAGES}.
TARGET LANGUAGE: ${langName}.
${coreDriver}

CHARACTERS:
- ${heroName} (Hero): Active.
- ${friendName} (Sidekick): ${friendInstruction}
- ${villainName} (Villain): ${villainInstruction}

PREVIOUS PANELS:
${historyText.length > 0 ? historyText : "Start the adventure."}

RULES:
1. NO REPETITION.
2. If the Villain is present, they create conflict.
3. LANGUAGE: All user-facing text MUST be in ${langName}.
4. Use specific names: "${heroName}", "${friendName}", "${villainName}".

INSTRUCTION: ${instruction}

OUTPUT STRICT JSON ONLY:
{
  "caption": "Narrator text in ${langName}. (${capLimit}).",
  "dialogue": "Speech in ${langName}. (${diaLimit}). Optional.",
  "scene": "Visual description (ALWAYS IN ENGLISH). Mention '${heroName}', '${friendName}', or '${villainName}' explicitly if present.",
  "focus_char": "hero" OR "friend" OR "villain" OR "other",
  "choices": ["Option A", "Option B"] (Only if decision page)
}
`;
    try {
        const ai = getAI();
        const res = await ai.models.generateContent({ model: MODEL_TEXT_NAME, contents: prompt, config: { responseMimeType: 'application/json' } });
        let rawText = res.text || "{}";
        rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        const parsed = JSON.parse(rawText);
        
        if (parsed.dialogue) parsed.dialogue = parsed.dialogue.replace(/^[\w\s\-]+:\s*/i, '').replace(/["']/g, '').trim();
        if (parsed.caption) parsed.caption = parsed.caption.replace(/^[\w\s\-]+:\s*/i, '').trim();
        if (!isDecisionPage) parsed.choices = [];
        if (isDecisionPage && !isFinalPage && (!parsed.choices || parsed.choices.length < 2)) parsed.choices = ["Option A", "Option B"];
        if (!['hero', 'friend', 'villain', 'other'].includes(parsed.focus_char)) parsed.focus_char = 'hero';

        return parsed as Beat;
    } catch (e) {
        console.error("Beat generation failed", e);
        handleAPIError(e);
        return { 
            caption: "...", 
            scene: `Generic scene for page ${pageNum}.`, 
            focus_char: 'hero', 
            choices: [] 
        };
    }
  };

  const generatePersona = async (desc: string, details?: CharacterDetails): Promise<Persona> => {
      const style = selectedGenre === 'Custom' ? "Modern American comic book art" : `${selectedGenre} comic`;
      const ai = getAI();
      const contents = [];

      // Add Sketch if provided (Multimodal Input)
      if (details?.sketchBase64) {
          contents.push({ inlineData: { mimeType: 'image/jpeg', data: details.sketchBase64 } });
          contents.push({ text: "Use this rough sketch as a visual reference for pose and composition." });
      }

      // Construct detailed prompt
      let promptText = `STYLE: Masterpiece ${style} character sheet, detailed ink, neutral background. FULL BODY. Character: ${desc}.`;
      if (details?.appearance) promptText += ` VISUAL DETAILS: ${details.appearance}.`;
      if (details?.personality) promptText += ` PERSONALITY/VIBE: ${details.personality}.`;

      contents.push({ text: promptText });

      try {
          const res = await ai.models.generateContent({
              model: MODEL_IMAGE_GEN_NAME,
              contents: contents,
              config: { imageConfig: { aspectRatio: '1:1' } }
          });
          const part = res.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
          if (part?.inlineData?.data) return { base64: part.inlineData.data, desc, details };
          throw new Error("Failed");
      } catch (e) { 
        handleAPIError(e);
        throw e; 
      }
  };

  const handleGenerateSpecificPersona = async (role: string) => {
      // Check for API key but don't block if user dismisses dialog
      await validateApiKey();
      
      setIsGeneratingChar(role);
      try {
          let desc = "";
          let details: CharacterDetails | undefined;
          
          if (role === 'hero') {
              desc = `The Main Hero named ${heroName}`;
              details = heroDetails;
          } else if (role === 'friend') {
              desc = `The Sidekick/Partner named ${friendName}`;
              details = friendDetails;
          } else if (role === 'villain') {
              desc = `The Villain named ${villainName}. Archetype: ${villainArchetype}`;
              details = villainDetails;
          }

          const persona = await generatePersona(desc, details);
          
          if (role === 'hero') setHero(persona);
          else if (role === 'friend') setFriend(persona);
          else if (role === 'villain') setVillain(persona);

      } catch(e) {
          alert("Character generation failed. Try again.");
      } finally {
          setIsGeneratingChar(null);
      }
  };

  const generateImage = async (beat: Beat, type: ComicFace['type'], titleOverride?: string): Promise<string> => {
    const contents = [];
    if (heroRef.current?.base64) {
        contents.push({ text: "REFERENCE 1 [HERO]:" });
        contents.push({ inlineData: { mimeType: 'image/jpeg', data: heroRef.current.base64 } });
    }
    if (friendRef.current?.base64) {
        contents.push({ text: "REFERENCE 2 [SIDEKICK]:" });
        contents.push({ inlineData: { mimeType: 'image/jpeg', data: friendRef.current.base64 } });
    }
    if (villainRef.current?.base64) {
        contents.push({ text: "REFERENCE 3 [VILLAIN]:" });
        contents.push({ inlineData: { mimeType: 'image/jpeg', data: villainRef.current.base64 } });
    }

    const styleEra = selectedGenre === 'Custom' ? "Modern American" : selectedGenre;
    let promptText = `STYLE: ${styleEra} comic book art, detailed ink, vibrant colors. `;
    
    if (type === 'cover') {
        const langName = LANGUAGES.find(l => l.code === selectedLanguage)?.name || "English";
        const title = titleOverride || "INFINITE HEROES";
        promptText += `TYPE: Comic Book Cover. TITLE: "${title}" (OR LOCALIZED TRANSLATION IN ${langName.toUpperCase()}). Main visual: Dynamic action shot of [HERO] (Use REFERENCE 1).`;
    } else if (type === 'back_cover') {
        promptText += `TYPE: Comic Back Cover. FULL PAGE VERTICAL ART. Dramatic teaser. Text: "NEXT ISSUE SOON".`;
    } else {
        promptText += `TYPE: Vertical comic panel. SCENE: ${beat.scene}. `;
        promptText += `INSTRUCTIONS: Maintain strict character likeness. 
        If scene mentions '${heroName}' (or Hero), use REFERENCE 1. 
        If scene mentions '${friendName}' (or Sidekick), use REFERENCE 2. 
        If scene mentions '${villainName}' (or Villain), use REFERENCE 3.`;
        
        if (beat.caption) promptText += ` INCLUDE CAPTION BOX: "${beat.caption}"`;
        if (beat.dialogue) promptText += ` INCLUDE SPEECH BUBBLE: "${beat.dialogue}"`;
    }

    contents.push({ text: promptText });

    try {
        const ai = getAI();
        const res = await ai.models.generateContent({
          model: MODEL_IMAGE_GEN_NAME,
          contents: contents,
          config: { imageConfig: { aspectRatio: '3:4' } }
        });
        const part = res.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        return part?.inlineData?.data ? `data:${part.inlineData.mimeType};base64,${part.inlineData.data}` : '';
    } catch (e) { 
        handleAPIError(e);
        return ''; 
    }
  };

  const updateFaceState = (id: string, updates: Partial<ComicFace>) => {
      setComicFaces(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
      const idx = historyRef.current.findIndex(f => f.id === id);
      if (idx !== -1) historyRef.current[idx] = { ...historyRef.current[idx], ...updates };
  };

  const generateSinglePage = async (faceId: string, pageNum: number, type: ComicFace['type'], titleOverride?: string) => {
      const isDecision = DECISION_PAGES.includes(pageNum);
      let beat: Beat = { scene: "", choices: [], focus_char: 'other' };

      if (type === 'cover') {
           // Cover
      } else if (type === 'back_cover') {
           beat = { scene: "Thematic teaser image", choices: [], focus_char: 'other' };
      } else {
           beat = await generateBeat(historyRef.current, pageNum % 2 === 0, pageNum, isDecision);
      }

      // Lazy load Friend
      if (beat.focus_char === 'friend' && !friendRef.current && type === 'story') {
          try {
              const newSidekick = await generatePersona(
                  selectedGenre === 'Custom' ? "A fitting sidekick for this story" : `Sidekick for ${selectedGenre} story.`,
                  friendDetails
              );
              setFriend(newSidekick);
          } catch (e) { beat.focus_char = 'other'; }
      }
      
      // Lazy load Villain
      if (beat.focus_char === 'villain' && !villainRef.current && type === 'story') {
          try {
              // Construct prompt based on Archetype
              let villainPrompt = `Villain for ${selectedGenre} story. Name: ${villainName}. Archetype: ${villainArchetype}.`;
              if (villainArchetype === 'Random / AI Decides') villainPrompt = `A menacing villain for a ${selectedGenre} story.`;
              
              const newVillain = await generatePersona(villainPrompt, villainDetails);
              setVillain(newVillain);
          } catch (e) { beat.focus_char = 'other'; }
      }

      updateFaceState(faceId, { narrative: beat, choices: beat.choices, isDecisionPage: isDecision });
      const url = await generateImage(beat, type, titleOverride);
      updateFaceState(faceId, { imageUrl: url, isLoading: false });
  };

  const generateBatch = async (startPage: number, count: number) => {
      const pagesToGen: number[] = [];
      for (let i = 0; i < count; i++) {
          const p = startPage + i;
          if (p <= TOTAL_PAGES && !generatingPages.current.has(p)) {
              pagesToGen.push(p);
          }
      }
      
      if (pagesToGen.length === 0) return;
      pagesToGen.forEach(p => generatingPages.current.add(p));

      const newFaces: ComicFace[] = [];
      pagesToGen.forEach(pageNum => {
          const type = pageNum === BACK_COVER_PAGE ? 'back_cover' : 'story';
          newFaces.push({ id: `page-${pageNum}`, type, choices: [], isLoading: true, pageIndex: pageNum });
      });

      setComicFaces(prev => {
          const existing = new Set(prev.map(f => f.id));
          return [...prev, ...newFaces.filter(f => !existing.has(f.id))];
      });
      newFaces.forEach(f => { if (!historyRef.current.find(h => h.id === f.id)) historyRef.current.push(f); });

      try {
          for (const pageNum of pagesToGen) {
               await generateSinglePage(`page-${pageNum}`, pageNum, pageNum === BACK_COVER_PAGE ? 'back_cover' : 'story');
               generatingPages.current.delete(pageNum);
          }
      } catch (e) {
          console.error("Batch generation error", e);
      } finally {
          pagesToGen.forEach(p => generatingPages.current.delete(p));
      }
  }

  const launchStory = async () => {
    // Check for API key but don't block if user dismisses dialog
    await validateApiKey();
    
    if (!heroRef.current) {
        alert("Please upload or generate a hero character first!");
        return;
    }
    if (selectedGenre === 'Custom' && !customPremise.trim()) {
        alert("Please enter a custom story premise.");
        return;
    }
    
    // 1. START TRANSITION IMMEDIATELY
    setIsTransitioning(true);
    soundManager.startThemeBGM(selectedGenre);

    // 2. SETUP INITIAL BOOK STATE (Cover Placeholder)
    // This ensures the Book component has something to render immediately as the Setup fades out
    const coverFace: ComicFace = { id: 'cover', type: 'cover', choices: [], isLoading: true, pageIndex: 0 };
    setComicFaces([coverFace]);
    historyRef.current = [coverFace];
    generatingPages.current.add(0);
    
    // 3. START ASYNC TASKS
    let availableTones = TONES;
    if (selectedGenre === "Teen Drama / Slice of Life" || selectedGenre === "Lighthearted Comedy") {
        availableTones = TONES.filter(t => t.includes("CASUAL") || t.includes("WHOLESOME") || t.includes("QUIPPY"));
    } else if (selectedGenre === "Classic Horror") {
        availableTones = TONES.filter(t => t.includes("INNER-MONOLOGUE") || t.includes("OPERATIC"));
    }
    setStoryTone(availableTones[Math.floor(Math.random() * availableTones.length)]);

    // Generate Title
    let uniqueTitle = "INFINITE HEROES";
    
    // We do NOT await here to block the transition animation. 
    // We let the title generation run in background and update the state/generation process when done.
    const transitionPromise = new Promise(resolve => setTimeout(resolve, 1100));
    
    const generationProcess = async () => {
        try {
             const ai = getAI();
             const langName = LANGUAGES.find(l => l.code === selectedLanguage)?.name || "English";
             const titlePrompt = `Generate a cool, short, punchy comic book title (max 5 words) for a story.
             Genre: ${selectedGenre}.
             Hero: ${heroName}.
             Villain: ${villainName}.
             Tone: ${storyTone}.
             Premise: ${customPremise}.
             Language: ${langName}.
             RETURN ONLY THE TITLE TEXT in UPPERCASE. NO QUOTES.`;
             
             const res = await ai.models.generateContent({
                 model: MODEL_TEXT_NAME,
                 contents: titlePrompt
             });
             if (res.text) uniqueTitle = res.text.trim().replace(/['"]/g, '').toUpperCase();
        } catch (e) { console.error("Title gen failed", e); }
        
        setStoryTitle(uniqueTitle);

        // Save immediately before big gen
        try {
            const stateToSave = {
                hero: heroRef.current,
                friend: friendRef.current,
                villain: villainRef.current,
                heroName, friendName, villainName,
                heroVoice, friendVoice, villainVoice, villainArchetype,
                heroDetails, friendDetails, villainDetails,
                selectedGenre, selectedLanguage, customPremise, storyTone, richMode, storyTitle: uniqueTitle,
                comicFaces: historyRef.current,
                currentSheetIndex: 0,
                isStarted: true
            };
            localStorage.setItem(SAVE_KEY, JSON.stringify(stateToSave));
            setHasSave(true);
        } catch (e) {}

        // Now trigger cover generation with the correct title
        await generateSinglePage('cover', 0, 'cover', uniqueTitle);
        generatingPages.current.delete(0);
        
        // Start subsequent pages
        await generateBatch(1, INITIAL_PAGES);
        generateBatch(3, 3);
    };

    // Fire off generation (detached)
    generationProcess();

    // 4. FINALIZE TRANSITION AFTER DELAY
    await transitionPromise;
    setIsStarted(true);
    setShowSetup(false);
    setIsTransitioning(false);
  };

  const handleChoice = async (pageIndex: number, choice: string) => {
      updateFaceState(`page-${pageIndex}`, { resolvedChoice: choice });
      const maxPage = Math.max(...historyRef.current.map(f => f.pageIndex || 0));
      if (maxPage + 1 <= TOTAL_PAGES) {
          generateBatch(maxPage + 1, BATCH_SIZE);
      }
  }

  const resetApp = () => {
      soundManager.stopThemeBGM();
      setIsStarted(false);
      setShowSetup(true);
      setComicFaces([]);
      setCurrentSheetIndex(0);
      historyRef.current = [];
      generatingPages.current.clear();
      setHero(null);
      setFriend(null);
      setVillain(null);
      setHeroDetails({ appearance: '', personality: '' });
      setFriendDetails({ appearance: '', personality: '' });
      setVillainDetails({ appearance: '', personality: '' });
      setStoryTitle("Infinite Heroes");
      // Optional: Clear save on reset? 
      // localStorage.removeItem(SAVE_KEY); 
      // Usually users prefer keeping the save until they overwrite it.
  };

  const downloadPDF = () => {
    const PAGE_WIDTH = 480;
    const PAGE_HEIGHT = 720;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: [PAGE_WIDTH, PAGE_HEIGHT] });
    const pagesToPrint = comicFaces.filter(face => face.imageUrl && !face.isLoading).sort((a, b) => (a.pageIndex || 0) - (b.pageIndex || 0));

    pagesToPrint.forEach((face, index) => {
        if (index > 0) doc.addPage([PAGE_WIDTH, PAGE_HEIGHT], 'portrait');
        if (face.imageUrl) doc.addImage(face.imageUrl, 'JPEG', 0, 0, PAGE_WIDTH, PAGE_HEIGHT);
    });
    // Sanitize title for filename
    const safeTitle = storyTitle.replace(/[^a-z0-9]/gi, '_').substring(0, 30);
    doc.save(`${safeTitle || 'Infinite-Heroes'}.pdf`);
  };

  const handleHeroUpload = async (file: File) => {
       try { const base64 = await fileToBase64(file); setHero({ base64, desc: "The Main Hero", details: heroDetails }); } catch (e) { alert("Hero upload failed"); }
  };
  const handleFriendUpload = async (file: File) => {
       try { const base64 = await fileToBase64(file); setFriend({ base64, desc: "The Sidekick/Rival", details: friendDetails }); } catch (e) { alert("Friend upload failed"); }
  };
  const handleVillainUpload = async (file: File) => {
       try { const base64 = await fileToBase64(file); setVillain({ base64, desc: "The Main Villain", details: villainDetails }); } catch (e) { alert("Villain upload failed"); }
  };

  const handleSheetClick = (index: number) => {
      if (!isStarted) return;
      if (index === 0 && currentSheetIndex === 0) return;
      if (index < currentSheetIndex) setCurrentSheetIndex(index);
      else if (index === currentSheetIndex && comicFaces.find(f => f.pageIndex === index)?.imageUrl) setCurrentSheetIndex(prev => prev + 1);
  };

  return (
    <div className="comic-scene">
      {showApiKeyDialog && <ApiKeyDialog onContinue={handleApiKeyDialogContinue} onClose={() => setShowApiKeyDialog(false)} />}
      
      {activeBio && (
          <BioModal 
             role={activeBio.role}
             persona={activeBio.persona}
             isLoading={isBioLoading}
             onClose={() => setActiveBio(null)}
          />
      )}

      <Setup 
          show={showSetup}
          isTransitioning={isTransitioning}
          hero={hero}
          friend={friend}
          villain={villain}
          heroName={heroName}
          friendName={friendName}
          villainName={villainName}
          heroVoice={heroVoice}
          friendVoice={friendVoice}
          villainVoice={villainVoice}
          villainArchetype={villainArchetype}
          selectedGenre={selectedGenre}
          selectedLanguage={selectedLanguage}
          customPremise={customPremise}
          richMode={richMode}
          onHeroUpload={handleHeroUpload}
          onFriendUpload={handleFriendUpload}
          onVillainUpload={handleVillainUpload}
          onHeroNameChange={setHeroName}
          onFriendNameChange={setFriendName}
          onVillainNameChange={setVillainName}
          onHeroVoiceChange={setHeroVoice}
          onFriendVoiceChange={setFriendVoice}
          onVillainVoiceChange={setVillainVoice}
          onVillainArchetypeChange={setVillainArchetype}
          onGenreChange={setSelectedGenre}
          onLanguageChange={setSelectedLanguage}
          onPremiseChange={setCustomPremise}
          onRichModeChange={setRichMode}
          onLaunch={launchStory}
          onShowBio={handleShowBio}
          
          // Details Props
          heroDetails={heroDetails}
          friendDetails={friendDetails}
          villainDetails={villainDetails}
          onHeroDetailsChange={setHeroDetails}
          onFriendDetailsChange={setFriendDetails}
          onVillainDetailsChange={setVillainDetails}
          onGenerateChar={handleGenerateSpecificPersona}
          isGeneratingChar={isGeneratingChar}

          // Save/Resume
          hasSave={hasSave}
          onResume={handleResume}
      />
      
      <Book 
          comicFaces={comicFaces}
          currentSheetIndex={currentSheetIndex}
          isStarted={isStarted}
          isSetupVisible={showSetup && !isTransitioning}
          onSheetClick={handleSheetClick}
          onChoice={handleChoice}
          onOpenBook={() => setCurrentSheetIndex(1)}
          onDownload={downloadPDF}
          onReset={resetApp}
          onPlayAudio={playAudio}
      />
    </div>
  );
};

export default App;
