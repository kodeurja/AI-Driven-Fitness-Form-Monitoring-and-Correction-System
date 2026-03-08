/**
 * Rep Counter Module
 * Tracks repetitions and sets during workout
 */

class RepCounter {
    constructor() {
        this.repCount = 0;
        this.setCount = 0;
        this.correctReps = 0;
        this.totalReps = 0;

        this.previousPhase = 'standing';
        this.currentPhase = 'standing';
        this.phaseFrameCount = 0;
        this.debounceFrames = CONFIG.REP_COUNTER.DEBOUNCE_FRAMES;

        this.repStarted = false;
        this.reachedBottom = false;
        this.currentRepHasError = false;

        this.repHistory = [];
        this.errorHistory = [];
    }

    /**
     * Update rep counter based on current phase and form
     */
    update(phase, hasErrors) {
        if (!phase) return;

        this.currentPhase = phase;

        // Detect rep cycle: standing -> down -> bottom -> up -> standing
        if (this.previousPhase !== phase) {
            this.phaseFrameCount = 0;
            // Update UI phase display immediately on change
            this.updatePhaseUI();
        }

        this.phaseFrameCount++;

        // Only count phase change after debounce frames
        if (this.phaseFrameCount >= this.debounceFrames) {
            this.handlePhaseChange(phase, hasErrors);
        }

        this.previousPhase = phase;
    }

    /**
     * Update only the phase text in UI
     */
    updatePhaseUI() {
        const currentPhaseEl = document.getElementById('currentPhase');
        if (currentPhaseEl) {
            currentPhaseEl.textContent = this.currentPhase.charAt(0).toUpperCase() +
                this.currentPhase.slice(1);
        }
    }

    /**
     * Handle phase transitions
     */
    handlePhaseChange(phase, hasErrors) {
        switch (phase) {
            case 'down':
                if (!this.repStarted) {
                    this.repStarted = true;
                    this.currentRepHasError = false;
                    console.log('📉 Rep started - going down');
                }
                if (hasErrors) {
                    this.currentRepHasError = true;
                }
                break;

            case 'bottom':
                if (this.repStarted) {
                    this.reachedBottom = true;
                    console.log('⬇️ Reached bottom position');
                }
                if (hasErrors) {
                    this.currentRepHasError = true;
                }
                break;

            case 'up':
                if (hasErrors) {
                    this.currentRepHasError = true;
                }
                break;

            case 'standing':
                // Complete rep if we went through full cycle
                if (this.repStarted && this.reachedBottom) {
                    this.completeRep();
                }
                // Reset for next rep
                this.repStarted = false;
                this.reachedBottom = false;
                break;
        }
    }

    /**
     * Complete a repetition
     */
    completeRep() {
        this.repCount++;
        this.totalReps++;

        const repData = {
            repNumber: this.repCount,
            hasError: this.currentRepHasError,
            timestamp: Date.now()
        };

        this.repHistory.push(repData);

        if (!this.currentRepHasError) {
            this.correctReps++;
            console.log('✅ Rep completed with perfect form!');
        } else {
            console.log('⚠️ Rep completed with form errors');
            this.errorHistory.push(repData);
        }

        // Update UI
        this.updateUI();

        // Reset rep state
        this.currentRepHasError = false;
    }

    /**
     * Complete a set
     */
    completeSet() {
        if (this.repCount > 0) {
            this.setCount++;
            console.log(`✅ Set ${this.setCount} completed: ${this.repCount} reps`);
            this.repCount = 0;
            this.updateUI();
        }
    }

    /**
     * Update UI elements
     */
    updateUI() {
        // Update rep count
        const repCountEl = document.getElementById('repCount');
        if (repCountEl) {
            repCountEl.textContent = this.repCount;
            // Animate
            repCountEl.style.transform = 'scale(1.2)';
            setTimeout(() => {
                repCountEl.style.transform = 'scale(1)';
            }, 200);
        }

        // Update set count
        const setCountEl = document.getElementById('setCount');
        if (setCountEl) {
            setCountEl.textContent = this.setCount;
        }

        // Update form accuracy
        const formAccuracyEl = document.getElementById('formAccuracy');
        if (formAccuracyEl && this.totalReps > 0) {
            const accuracy = Math.round((this.correctReps / this.totalReps) * 100);
            formAccuracyEl.textContent = accuracy;
        }

        // Update current phase
        const currentPhaseEl = document.getElementById('currentPhase');
        if (currentPhaseEl) {
            currentPhaseEl.textContent = this.currentPhase.charAt(0).toUpperCase() +
                this.currentPhase.slice(1);
        }

        // Update form quality bar
        this.updateFormQuality();
    }

    /**
     * Update form quality indicator
     */
    updateFormQuality() {
        const qualityFill = document.getElementById('qualityFill');
        const qualityText = document.getElementById('qualityText');

        if (!qualityFill || !qualityText || this.totalReps === 0) return;

        const accuracy = (this.correctReps / this.totalReps) * 100;

        qualityFill.style.width = `${accuracy}%`;

        if (accuracy >= 90) {
            qualityText.textContent = 'Excellent';
            qualityText.style.color = 'var(--success)';
        } else if (accuracy >= 70) {
            qualityText.textContent = 'Good';
            qualityText.style.color = 'var(--primary)';
        } else if (accuracy >= 50) {
            qualityText.textContent = 'Fair';
            qualityText.style.color = 'var(--warning)';
        } else {
            qualityText.textContent = 'Needs Work';
            qualityText.style.color = 'var(--danger)';
        }
    }

    /**
     * Get workout statistics
     */
    getStats() {
        return {
            totalReps: this.totalReps,
            correctReps: this.correctReps,
            incorrectReps: this.totalReps - this.correctReps,
            sets: this.setCount,
            formAccuracy: this.totalReps > 0 ?
                (this.correctReps / this.totalReps) * 100 : 100,
            repHistory: this.repHistory,
            errorHistory: this.errorHistory
        };
    }

    /**
     * Reset counter
     */
    reset() {
        this.repCount = 0;
        this.setCount = 0;
        this.correctReps = 0;
        this.totalReps = 0;
        this.previousPhase = 'standing';
        this.currentPhase = 'standing';
        this.phaseFrameCount = 0;
        this.repStarted = false;
        this.reachedBottom = false;
        this.currentRepHasError = false;
        this.repHistory = [];
        this.errorHistory = [];
        this.updateUI();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RepCounter;
}
