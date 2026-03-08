/**
 * Feedback Manager Module
 * Coordinates AI feedback generation and delivery
 */

class FeedbackManager {
    constructor(audioService) {
        this.audioService = audioService;
        this.feedbackCache = new Map();
        this.lastFeedbackTime = new Map();
        this.cooldownMs = CONFIG.FEEDBACK.COOLDOWN_MS;
    }

    /**
     * Process form errors and generate feedback
     */
    async processFeedback(errors) {
        if (!errors || errors.length === 0) return;

        // Get highest priority error
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        const sortedErrors = errors.sort((a, b) =>
            priorityOrder[b.severity] - priorityOrder[a.severity]
        );

        const topError = sortedErrors[0];

        // Check cooldown
        if (!this.shouldGenerateFeedback(topError.type)) {
            return;
        }

        // Generate feedback
        try {
            const correction = await this.generateCorrection(topError);

            if (correction) {
                // Display visual feedback
                this.displayFeedback(correction, topError.severity);

                // Speak feedback
                this.audioService.speak(correction, topError.severity);

                // Update cooldown
                this.lastFeedbackTime.set(topError.type, Date.now());
            }
        } catch (error) {
            console.error('Error generating feedback:', error);
            // Fallback to default message
            this.displayFeedback(topError.message, topError.severity);
            this.audioService.speak(topError.message, topError.severity);
        }
    }

    /**
     * Check if enough time has passed for this error type
     */
    shouldGenerateFeedback(errorType) {
        const lastTime = this.lastFeedbackTime.get(errorType) || 0;
        const currentTime = Date.now();
        return (currentTime - lastTime) >= this.cooldownMs;
    }

    /**
     * Generate AI correction via backend API
     */
    async generateCorrection(errorData) {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/generate-correction`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(errorData)
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();

            // If cached (too soon), return null
            if (data.cached) {
                return null;
            }

            return data.correction;

        } catch (error) {
            console.error('Error calling correction API:', error);
            // Return default message as fallback
            return errorData.message;
        }
    }

    /**
     * Display visual feedback on screen
     */
    displayFeedback(message, severity = 'medium') {
        const feedbackOverlay = document.getElementById('feedbackOverlay');
        const feedbackMessage = document.getElementById('feedbackMessage');

        if (!feedbackOverlay || !feedbackMessage) return;

        // Set message
        feedbackMessage.textContent = message;
        feedbackMessage.classList.add('show');

        // Set color based on severity
        const colors = {
            high: 'rgba(239, 68, 68, 0.95)',
            medium: 'rgba(245, 158, 11, 0.95)',
            low: 'rgba(59, 130, 246, 0.95)'
        };
        feedbackMessage.style.background = colors[severity] || colors.medium;

        // Add to corrections list
        this.addToCorrectionsList(message);

        // Hide after 3 seconds
        setTimeout(() => {
            feedbackMessage.classList.remove('show');
        }, 3000);
    }

    /**
     * Add correction to sidebar list
     */
    addToCorrectionsList(message) {
        const container = document.getElementById('correctionsContainer');
        if (!container) return;

        // Remove "no corrections" message if present
        const noCorrections = container.querySelector('.no-corrections');
        if (noCorrections) {
            noCorrections.remove();
        }

        // Create correction item
        const item = document.createElement('div');
        item.className = 'correction-item';
        item.textContent = message;

        // Add to top of list
        container.insertBefore(item, container.firstChild);

        // Keep only last 5 corrections
        while (container.children.length > 5) {
            container.removeChild(container.lastChild);
        }
    }

    /**
     * Clear all feedback
     */
    clear() {
        this.feedbackCache.clear();
        this.lastFeedbackTime.clear();
        this.audioService.clearQueue();

        // Clear visual feedback
        const feedbackMessage = document.getElementById('feedbackMessage');
        if (feedbackMessage) {
            feedbackMessage.classList.remove('show');
        }

        // Reset corrections list
        const container = document.getElementById('correctionsContainer');
        if (container) {
            container.innerHTML = '<p class="no-corrections">No corrections yet - great form! 🎉</p>';
        }
    }

    /**
     * Set cooldown period
     */
    setCooldown(ms) {
        this.cooldownMs = ms;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FeedbackManager;
}
