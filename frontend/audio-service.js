/**
 * Audio Service Module
 * Handles text-to-speech for voice feedback
 */

class AudioService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.queue = [];
        this.isSpeaking = false;
        this.currentUtterance = null;

        // Check browser support
        if (!this.synth) {
            console.warn('⚠️ Speech Synthesis not supported in this browser');
        }
    }

    /**
     * Speak text with voice synthesis
     */
    speak(text, priority = 'medium') {
        if (!this.synth || !text) return;

        // Create utterance
        const utterance = new SpeechSynthesisUtterance(text);

        // Configure voice settings
        utterance.rate = CONFIG.AUDIO.RATE;
        utterance.pitch = CONFIG.AUDIO.PITCH;
        utterance.volume = CONFIG.AUDIO.VOLUME;
        utterance.lang = CONFIG.AUDIO.LANG;

        // Add to queue based on priority
        const queueItem = {
            utterance,
            text,
            priority: CONFIG.FEEDBACK.PRIORITY_LEVELS[priority] || 2
        };

        // High priority interrupts current speech
        if (priority === 'high' && this.isSpeaking) {
            this.stop();
            this.queue.unshift(queueItem);
        } else {
            this.queue.push(queueItem);
        }

        // Process queue
        this.processQueue();
    }

    /**
     * Process speech queue
     */
    processQueue() {
        if (this.isSpeaking || this.queue.length === 0) return;

        // Sort queue by priority (highest first)
        this.queue.sort((a, b) => b.priority - a.priority);

        // Get next item
        const item = this.queue.shift();
        this.currentUtterance = item.utterance;

        // Set up event handlers
        this.currentUtterance.onstart = () => {
            this.isSpeaking = true;
            console.log('🔊 Speaking:', item.text);
        };

        this.currentUtterance.onend = () => {
            this.isSpeaking = false;
            this.currentUtterance = null;
            // Process next item in queue
            setTimeout(() => this.processQueue(), 100);
        };

        this.currentUtterance.onerror = (event) => {
            console.error('❌ Speech error:', event);
            this.isSpeaking = false;
            this.currentUtterance = null;
            // Try next item
            setTimeout(() => this.processQueue(), 100);
        };

        // Speak
        this.synth.speak(this.currentUtterance);
    }

    /**
     * Stop current speech
     */
    stop() {
        if (this.synth && this.isSpeaking) {
            this.synth.cancel();
            this.isSpeaking = false;
            this.currentUtterance = null;
        }
    }

    /**
     * Clear queue
     */
    clearQueue() {
        this.queue = [];
        this.stop();
    }

    /**
     * Get available voices
     */
    getVoices() {
        return this.synth ? this.synth.getVoices() : [];
    }

    /**
     * Set voice by name
     */
    setVoice(voiceName) {
        const voices = this.getVoices();
        const voice = voices.find(v => v.name === voiceName);
        if (voice && this.currentUtterance) {
            this.currentUtterance.voice = voice;
        }
    }

    /**
     * Check if audio is supported
     */
    isSupported() {
        return !!this.synth;
    }

    /**
     * Test audio
     */
    test() {
        this.speak('Audio system ready', 'medium');
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioService;
}
