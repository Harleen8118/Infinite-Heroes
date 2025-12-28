/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// ===================== AUDIO FILE PATHS =====================

// Page turn (Base64 stored in .txt)
const PAGE_TURN_AUDIO_DATA = "audio/page.txt";

// Background music (Base64 stored in .txt)
const BGM_HORROR = "audio/horror.txt";
const BGM_ACTION = "audio/action.txt";
const BGM_SCIFI = "audio/scifi.txt";
const BGM_FANTASY = "audio/fantasy.txt";
const BGM_NOIR = "audio/noir.txt";
const BGM_WASTELAND = "audio/wasteland.txt";
const BGM_COMEDY = "audio/comedy.txt";
const BGM_DRAMA = "audio/drama.txt";
const BGM_CUSTOM = "audio/custom.txt";

// ============================================================

class SoundManager {
    private ctx: AudioContext | null = null;
    private enabled = true;

    private noiseBuffer: AudioBuffer | null = null;
    private customPageTurnBuffer: AudioBuffer | null = null;

    // BGM State
    private bgmInterval: any = null;
    private bgmNodes: AudioNode[] = [];
    private bgmSource: AudioBufferSourceNode | null = null;
    private bgmGain: GainNode | null = null;
    private currentGenre = "";

    // ===================== CONTEXT =====================

    private getContext(): AudioContext {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext ||
                (window as any).webkitAudioContext)();
        }
        if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    // ===================== BASE64 UTILS =====================

    private base64ToArrayBuffer(base64: string): ArrayBuffer {
        const clean = base64.includes(",")
            ? base64.split(",")[1]
            : base64.trim();

        const binary = atob(clean);
        const len = binary.length;
        const buffer = new Uint8Array(len);

        for (let i = 0; i < len; i++) {
            buffer[i] = binary.charCodeAt(i);
        }

        return buffer.buffer;
    }

    private async loadBase64Audio(url: string): Promise<AudioBuffer> {
        const ctx = this.getContext();
        const response = await fetch(url);
        const base64Text = await response.text();
        const arrayBuffer = this.base64ToArrayBuffer(base64Text);
        return await ctx.decodeAudioData(arrayBuffer);
    }

    // ===================== NOISE =====================

    private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
        if (this.noiseBuffer) return this.noiseBuffer;

        const duration = 1;
        const size = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < size; i++) {
            const white = Math.random() * 2 - 1;
            data[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = data[i];
            data[i] *= 3.5;
        }

        this.noiseBuffer = buffer;
        return buffer;
    }

    // ===================== PAGE TURN =====================

    async playPageTurn() {
        if (!this.enabled) return;
        const ctx = this.getContext();

        try {
            if (!this.customPageTurnBuffer) {
                this.customPageTurnBuffer = await this.loadBase64Audio(
                    PAGE_TURN_AUDIO_DATA
                );
            }

            const src = ctx.createBufferSource();
            src.buffer = this.customPageTurnBuffer;
            src.connect(ctx.destination);
            src.start();
            return;
        } catch (e) {
            console.warn("Custom page turn failed, using synth fallback", e);
        }

        // Fallback synthesis
        const t = ctx.currentTime;
        const buffer = this.getNoiseBuffer(ctx);

        const src = ctx.createBufferSource();
        src.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1000;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        src.start(t);
        src.stop(t + 0.3);
    }

    // ===================== SIMPLE UI SFX =====================

    playClick() {
        if (!this.enabled) return;
        const ctx = this.getContext();
        const t = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.frequency.setValueAtTime(600, t);
        osc.frequency.exponentialRampToValueAtTime(300, t + 0.1);

        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.1);
    }

    // Short celebratory chord for major actions (e.g., new adventure)
    playFanfare() {
        if (!this.enabled) return;
        const ctx = this.getContext();
        const t = ctx.currentTime;

        const freqs = [523.25, 659.25, 783.99]; // C major triad
        const duration = 0.6;

        freqs.forEach((f, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "square";
            osc.frequency.setValueAtTime(f, t);

            const startGain = 0.12;
            const offset = i * 0.03;
            gain.gain.setValueAtTime(startGain, t + offset);
            gain.gain.exponentialRampToValueAtTime(0.001, t + offset + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(t + offset);
            osc.stop(t + offset + duration + 0.05);
        });
    }

    // ===================== BGM =====================

    async startThemeBGM(genre: string) {
        this.stopThemeBGM();
        if (!this.enabled) return;

        this.currentGenre = genre;
        const ctx = this.getContext();

        let bgmPath = "";
        if (genre.includes("Horror")) bgmPath = BGM_HORROR;
        else if (genre.includes("Action") || genre.includes("Superhero"))
            bgmPath = BGM_ACTION;
        else if (genre.includes("Sci-Fi")) bgmPath = BGM_SCIFI;
        else if (genre.includes("Fantasy")) bgmPath = BGM_FANTASY;
        else if (genre.includes("Noir")) bgmPath = BGM_NOIR;
        else if (genre.includes("Wasteland")) bgmPath = BGM_WASTELAND;
        else if (genre.includes("Comedy")) bgmPath = BGM_COMEDY;
        else if (genre.includes("Drama")) bgmPath = BGM_DRAMA;
        else if (genre === "Custom") bgmPath = BGM_CUSTOM;

        if (bgmPath) {
            try {
                const buffer = await this.loadBase64Audio(bgmPath);

                this.bgmSource = ctx.createBufferSource();
                this.bgmSource.buffer = buffer;
                this.bgmSource.loop = true;

                this.bgmGain = ctx.createGain();
                this.bgmGain.gain.value = 0.15;

                this.bgmSource.connect(this.bgmGain);
                this.bgmGain.connect(ctx.destination);
                this.bgmSource.start();
                return;
            } catch (e) {
                console.warn("BGM sample failed, falling back", e);
            }
        }

        // Procedural fallback
        const playLoop = () => {
            const t = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sine";
            osc.frequency.value = 40 + Math.random() * 30;

            gain.gain.setValueAtTime(0.02, t);
            gain.gain.linearRampToValueAtTime(0, t + 4);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(t);
            osc.stop(t + 4);

            this.bgmNodes.push(osc, gain);
        };

        playLoop();
        this.bgmInterval = setInterval(playLoop, 4000);
    }

    stopThemeBGM() {
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }

        this.bgmNodes.forEach(n => {
            try {
                n.disconnect();
            } catch {}
        });
        this.bgmNodes = [];

        if (this.bgmSource) {
            try {
                this.bgmSource.stop();
                this.bgmSource.disconnect();
            } catch {}
            this.bgmSource = null;
        }

        if (this.bgmGain) {
            try {
                this.bgmGain.disconnect();
            } catch {}
            this.bgmGain = null;
        }
    }
}

// ===================== NOISE STATE =====================

let lastOut = 0;

// ===================== EXPORT =====================

export const soundManager = new SoundManager();
