# 🦸 Infinite Heroes

**An AI-powered interactive comic book experience that generates unique, personalized stories with your own characters.**

Create dynamic comic books where *you* are the hero. Upload character photos, customize personalities, make critical decisions, and watch as your story unfolds across beautifully illustrated panels with voice-acted narration.

---

## ✨ Features

### 🎨 **Dynamic Comic Generation**
- **AI-generated artwork** for every panel using advanced image synthesis
- **Photorealistic character integration** from your uploaded images
- **11 unique pages** including cover, story pages, and back cover
- **Responsive 3D book interface** with page-flip animations

### 🎭 **Deep Character Customization**
- Upload photos of yourself, friends, or create original characters
- Define detailed **appearance and personality traits**
- Generate character **bios, origin stories, powers, and weaknesses**
- Choose from 5 distinct **voice profiles** for audio narration

### 📖 **Interactive Storytelling**
- **Branching narratives** with player-driven decision points
- **8+ genre options**: Classic Horror, Superhero Action, Dark Sci-Fi, High Fantasy, Neon Noir, Wasteland Apocalypse, Comedy, Teen Drama, or Custom
- **6 narrative tones**: Action-Heavy, Inner-Monologue, Quippy, Operatic, Casual, Wholesome
- **15 language options** including English, Spanish, Japanese, Arabic, and more

### 🎵 **Rich Multimedia Experience**
- **Genre-specific background music** that adapts to your story
- **Multi-voice narration** with distinct voices for hero, sidekick, villain, and narrator
- **Sound effects** for page turns, interactions, and story beats
- **Haptic feedback** on mobile devices for tactile immersion

### 💾 **Seamless Progress Management**
- **Auto-save system** preserves your adventure
- **Resume capability** to continue where you left off
- **PDF export** to save and share your complete comic book

---

## 🛠️ Technology Stack

### Frontend Framework
- **React 19** with TypeScript for type-safe component architecture
- **Vite** for lightning-fast development and optimized builds

### AI & Generation
- **Google GenAI SDK** (`@google/genai`) for multi-modal content generation
  - Text generation for narrative beats and dialogue
  - Image synthesis for comic panels and character portraits
  - Text-to-speech for multi-speaker audio narration
- **Model stack**:
  - `gemini-3-flash-preview` for story generation
  - `gemini-2.5-flash-image` for visual generation
  - `gemini-2.5-flash-preview-tts` for voice synthesis

### Media Processing
- **jsPDF** for exporting comics as printable PDF documents
- **Web Audio API** for dynamic sound management and audio playback
- **Canvas API** for image processing and PCM-to-WAV conversion

### UI/UX
- **CSS3 Animations** for 3D book transformations and panel effects
- **Haptic Feedback API** for mobile tactile responses
- **Responsive Design** with desktop spread view and mobile card stack

---

## 🎮 How It Works

### 1️⃣ **Character Creation**
The setup phase lets you build your cast:
- **Upload photos** or use AI to generate character portraits
- **Customize details** like appearance, personality, and voice
- **Define the villain** archetype (Dark Mirror, Mastermind, Brute, Trickster, etc.)

### 2️⃣ **Story Configuration**
Choose your adventure parameters:
- **Genre** sets the visual style and thematic elements
- **Tone** controls dialogue pacing and narrative voice
- **Custom premise** allows you to inject specific story hooks
- **Language** determines both text and speech output

### 3️⃣ **AI Story Generation**
The engine crafts your narrative:
1. Generates initial **cover art** with title treatment
2. Creates **story beats** (captions, dialogue, scene descriptions)
3. Analyzes story history to maintain narrative coherence
4. Produces **character-focused panels** that showcase personalities
5. Generates **decision points** where player choices shape the plot

### 4️⃣ **Panel Rendering**
Each page is individually crafted:
- Detailed **image prompts** combining scene, character, and style information
- **Consistency filters** ensure characters maintain appearance across panels
- **Dynamic framing** with zoom, pan, and motion effects
- **Loading states** with comic-style visual feedback

### 5️⃣ **Audio Synthesis**
Voice narration brings pages to life:
- **Multi-speaker configuration** assigns distinct voices to each character
- **Script generation** separates narrator captions from character dialogue
- **PCM audio processing** converts raw audio to playable WAV format
- **On-demand generation** creates audio when panels are viewed

### 6️⃣ **Interactive Reading**
Experience the book:
- **3D page-flip mechanics** simulate physical comic reading
- **Decision points** pause the narrative for player input
- **Background music** adapts to genre and scene intensity
- **Character bios** reveal deeper lore through secret intel files

### 7️⃣ **Export & Share**
Preserve your adventure:
- **PDF generation** compiles all pages with proper formatting
- **Local storage** saves complete state for resumption
- **Reset capability** to start fresh adventures

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16 or higher)
- **API Key** for Google GenAI services

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Harleen8118/Infinite-Heroes.git
   cd infinite-heroes
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Key**
   
   Create a `.env.local` file in the root directory:
   ```
   API_KEY=your_google_genai_api_key_here
   ```
   
   Or enter it through the in-app dialog when prompted.

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
npm run preview
```

---

## 🎯 Usage Tips

- **Rich Mode**: Enable for higher-quality images (slower generation)
- **Custom Premise**: Add specific story elements like "a heist gone wrong" or "time travel paradox"
- **Voice Selection**: Match voices to character personalities for better immersion
- **Decision Timing**: Decisions appear at page 3 by default (configurable in code)
- **Save Often**: The auto-save kicks in after 2 seconds of inactivity

---

## 📁 Project Structure

```
infinite-heroes/
├── App.tsx              # Main application logic & AI orchestration
├── types.ts             # TypeScript interfaces & constants
├── Setup.tsx            # Character creation interface
├── Book.tsx             # 3D book component with page flip mechanics
├── Panel.tsx            # Individual comic panel renderer
├── BioModal.tsx         # Character biography viewer
├── ApiKeyDialog.tsx     # API key management UI
├── SoundManager.ts      # Audio system controller
├── HapticManager.ts     # Vibration feedback manager
├── LoadingFX.tsx        # Comic-style loading animations
├── useApiKey.ts         # API key validation hook
└── audio/               # Base64-encoded sound assets
```

---

## 🤝 Contributing

This is a creative project showcasing AI-driven interactive storytelling. Feel free to fork and experiment with:
- New genre templates
- Additional villain archetypes
- Custom art styles
- Extended narrative branching
- Multiplayer story modes

---

## 📜 License

Apache-2.0

---

## 🌟 Credits

Created with cutting-edge generative AI technology to democratize comic book creation and interactive storytelling.

**Powered by**: React • TypeScript • Google GenAI • Web Audio API • Vite

---

*Every hero has an origin story. What's yours?*
