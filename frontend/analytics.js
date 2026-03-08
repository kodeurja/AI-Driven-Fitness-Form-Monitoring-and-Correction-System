/**
 * Analytics Module
 * Handles workout analysis and personalized recommendations
 */

class Analytics {
    constructor() {
        this.workoutData = {
            startTime: null,
            endTime: null,
            exercise: 'squat',
            errors: []
        };
    }

    /**
     * Start tracking workout
     */
    startWorkout(exercise = 'squat') {
        this.workoutData = {
            startTime: Date.now(),
            endTime: null,
            exercise: exercise,
            errors: []
        };
    }

    /**
     * Record an error
     */
    recordError(error) {
        this.workoutData.errors.push({
            ...error,
            timestamp: Date.now()
        });
    }

    /**
     * End workout and generate summary
     */
    endWorkout(repCounterStats) {
        this.workoutData.endTime = Date.now();

        const duration = this.workoutData.endTime - this.workoutData.startTime;
        const durationMinutes = Math.floor(duration / 60000);
        const durationSeconds = Math.floor((duration % 60000) / 1000);
        const durationHours = duration / 3600000;

        // Estimate calories burned
        // Formula: MET * 70kg (avg weight) * Duration (hours)
        const MET_VALUES = {
            squat: 8.0,
            pushup: 8.0,
            burpee: 10.0,
            balasana: 2.5,
            vrikshasana: 3.0,
            adho_mukha_svanasana: 4.5,
            surya_beginner: 4.0,
            surya_intermediate: 5.0,
            surya_advanced: 7.0
        };

        const met = MET_VALUES[this.workoutData.exercise] || 5.0;
        const caloriesBurned = Math.round(met * 70 * durationHours);

        return {
            ...repCounterStats,
            duration: `${durationMinutes}:${durationSeconds.toString().padStart(2, '0')}`,
            durationMs: duration,
            calories: caloriesBurned,
            exercise: this.workoutData.exercise,
            errors: this.workoutData.errors
        };
    }

    /**
     * Display workout summary
     */
    displaySummary(stats) {
        // Update summary cards
        document.getElementById('summaryReps').textContent = stats.totalReps;
        document.getElementById('summaryCorrect').textContent = stats.correctReps;
        document.getElementById('summaryAccuracy').textContent = Math.round(stats.formAccuracy);
        document.getElementById('summaryDuration').textContent = stats.duration;

        // Update calories burned (if element exists)
        const caloriesEl = document.getElementById('summaryCalories');
        if (caloriesEl) {
            caloriesEl.textContent = stats.calories || 0;
        }
    }

    /**
     * Get AI analysis from backend
     */
    async getAIAnalysis(stats) {
        const analysisLoading = document.getElementById('analysisLoading');
        const analysisContent = document.getElementById('analysisContent');

        if (analysisLoading) analysisLoading.classList.remove('hidden');
        if (analysisContent) analysisContent.classList.add('hidden');

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/analyze-workout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    total_reps: stats.totalReps,
                    total_sets: stats.sets,
                    correct_reps: stats.correctReps,
                    errors: stats.errors,
                    exercise: stats.exercise
                }),
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const analysis = await response.json();

            // Display analysis
            this.displayAnalysis(analysis);

        } catch (error) {
            console.error('Error getting AI analysis:', error);
            // Display fallback analysis
            this.displayFallbackAnalysis(stats);
        } finally {
            if (analysisLoading) analysisLoading.classList.add('hidden');
            if (analysisContent) analysisContent.classList.remove('hidden');
        }
    }

    /**
     * Display AI analysis results
     */
    displayAnalysis(analysis) {
        // Summary
        const summaryEl = document.getElementById('analysisSummary');
        if (summaryEl) {
            summaryEl.textContent = analysis.summary || 'Great workout session!';
        }

        // Strengths
        const strengthsList = document.getElementById('strengthsList');
        if (strengthsList && analysis.strengths) {
            strengthsList.innerHTML = '';
            analysis.strengths.forEach(strength => {
                const li = document.createElement('li');
                li.textContent = strength;
                strengthsList.appendChild(li);
            });
        }

        // Weaknesses
        const weaknessesList = document.getElementById('weaknessesList');
        if (weaknessesList && analysis.weaknesses) {
            weaknessesList.innerHTML = '';
            analysis.weaknesses.forEach(weakness => {
                const li = document.createElement('li');
                li.textContent = weakness;
                weaknessesList.appendChild(li);
            });
        }

        // Drills
        const drillsContainer = document.getElementById('drillsContainer');
        if (drillsContainer && analysis.drills) {
            drillsContainer.innerHTML = '';
            analysis.drills.forEach(drill => {
                const drillCard = this.createDrillCard(drill);
                drillsContainer.appendChild(drillCard);
            });
        }
    }

    /**
     * Create drill card element
     */
    createDrillCard(drill) {
        const card = document.createElement('div');
        card.className = 'drill-card';

        const name = document.createElement('div');
        name.className = 'drill-name';
        name.textContent = drill.name;

        const description = document.createElement('div');
        description.className = 'drill-description';
        description.textContent = drill.description;

        const meta = document.createElement('div');
        meta.className = 'drill-meta';

        const purpose = document.createElement('span');
        purpose.textContent = `Purpose: ${drill.purpose}`;

        const setsReps = document.createElement('span');
        setsReps.textContent = drill.sets_reps;

        meta.appendChild(purpose);
        meta.appendChild(setsReps);

        card.appendChild(name);
        card.appendChild(description);
        card.appendChild(meta);

        return card;
    }

    /**
     * Display fallback analysis if API fails
     */
    displayFallbackAnalysis(stats) {
        const analysis = {
            summary: `You completed ${stats.totalReps} reps with ${Math.round(stats.formAccuracy)}% form accuracy. ${stats.formAccuracy >= 80 ? 'Great job!' : 'Keep working on your form.'
                }`,
            strengths: [
                'Completed the workout session',
                stats.formAccuracy >= 70 ? 'Maintained decent form' : 'Showed determination'
            ],
            weaknesses: [
                stats.formAccuracy < 70 ? 'Form consistency needs improvement' : 'Minor form adjustments needed',
                'Continue practicing for better results'
            ],
            drills: [
                {
                    name: 'Bodyweight Squats',
                    description: 'Practice slow, controlled squats with focus on form',
                    purpose: 'Improve overall squat mechanics',
                    sets_reps: '3 sets of 10 reps'
                },
                {
                    name: 'Wall Sits',
                    description: 'Hold squat position against wall',
                    purpose: 'Build leg strength and endurance',
                    sets_reps: '3 sets of 30 seconds'
                }
            ]
        };

        this.displayAnalysis(analysis);
    }

    /**
     * Update live stats during workout (e.g. calories)
     */
    updateLiveStats(liveCaloriesId) {
        if (!this.workoutData.startTime) return;

        const duration = Date.now() - this.workoutData.startTime;
        const durationHours = duration / 3600000;

        const MET_VALUES = {
            squat: 8.0,
            pushup: 8.0,
            burpee: 10.0,
            balasana: 2.5,
            vrikshasana: 3.0,
            adho_mukha_svanasana: 4.5,
            surya_beginner: 4.0,
            surya_intermediate: 5.0,
            surya_advanced: 7.0
        };

        const met = MET_VALUES[this.workoutData.exercise] || 5.0;
        const currentCalories = Math.round(met * 70 * durationHours);

        const el = document.getElementById(liveCaloriesId);
        if (el) el.textContent = currentCalories;
    }

    /**
     * Reset analytics
     */
    reset() {
        this.workoutData = {
            startTime: null,
            endTime: null,
            exercise: 'squat',
            errors: []
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Analytics;
}
