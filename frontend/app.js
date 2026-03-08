class FitnessFormAI {
    constructor() {
        // Initialize modules
        this.poseDetector = new PoseDetector();
        this.formAnalyzer = new FormAnalyzer('squat');
        this.audioService = new AudioService();
        this.feedbackManager = new FeedbackManager(this.audioService);
        this.repCounter = new RepCounter();
        this.analytics = new Analytics();

        // New modules
        this.authService = new AuthService(this);
        this.dietService = new DietService(this.audioService);

        // Application state
        this.state = {
            currentScreen: 'landing',
            workoutState: 'IDLE', // IDLE, DEMO_VIEW, WORKOUT_ACTIVE
            selectedExercise: 'squat',
            workoutMode: 'gym', // gym, yoga, surya
            isWorkoutActive: false,
            isPaused: false,
            flowType: 'workout' // 'video' or 'workout'
        };

        // DOM elements
        this.screens = {
            landing: document.getElementById('landingScreen'),
            goalSelection: document.getElementById('goalSelectionScreen'),
            featureMenu: document.getElementById('featureMenuScreen'),
            diet: document.getElementById('dietScreen'),
            demo: document.getElementById('demoScreen'),
            exerciseList: document.getElementById('exerciseListScreen'),
            workout: document.getElementById('workoutScreen'),
            results: document.getElementById('resultsScreen')
        };

        this.videoElement = document.getElementById('videoElement');
        this.canvasElement = document.getElementById('canvasElement');
        this.loadingIndicator = document.getElementById('loadingIndicator');

        // Initialize
        this.init();
    }

    /**
     * Initialize application
     */
    async init() {
        console.log('🚀 Initializing Fitness Form AI...');

        // Set up event listeners
        this.setupEventListeners();

        // Check API connection
        await this.checkAPIConnection();

        // Check for existing session
        const isAuthenticated = await this.authService.checkSession();
        if (!isAuthenticated) {
            this.showScreen('landing');
        }

        // Test audio
        if (this.audioService.isSupported()) {
            console.log('✅ Audio system ready');
        } else {
            console.warn('⚠️ Audio not supported');
        }

        console.log('✅ Application initialized');
    }

    /**
     * Set up event listeners
     */
    setupEventListeners() {
        // Feature Menu Buttons
        document.getElementById('menuWorkoutVideo')?.addEventListener('click', () => {
            this.state.flowType = 'video';
            this.setMode('gym');
            this.showExerciseList();
        });

        document.getElementById('menuStartWorkout')?.addEventListener('click', () => {
            this.state.flowType = 'workout';
            this.setMode('gym');
            this.showExerciseList();
        });

        document.getElementById('menuDietSuggestion')?.addEventListener('click', () => {
            if (this.authService.user && this.authService.user.goal) {
                this.dietService.showDiet(this.authService.user.goal);
                this.showScreen('diet');
            } else {
                this.showScreen('goalSelection');
            }
        });


        // Back buttons
        document.getElementById('backFromDietBtn')?.addEventListener('click', () => this.showScreen('featureMenu'));
        document.getElementById('backFromListBtn')?.addEventListener('click', () => this.showScreen('featureMenu'));

        document.getElementById('backFromDemoBtn')?.addEventListener('click', () => {
            this.showExerciseList();
            this.state.workoutState = 'IDLE';
        });

        // Start Workout button (from demo screen)
        document.getElementById('startWorkoutBtn')?.addEventListener('click', () => {
            this.startWorkout();
        });

        // Pause button
        document.getElementById('pauseBtn')?.addEventListener('click', () => {
            this.togglePause();
        });

        // Stop button
        document.getElementById('stopBtn')?.addEventListener('click', () => {
            this.stopWorkout();
        });

        // New workout button
        document.getElementById('newWorkoutBtn')?.addEventListener('click', () => {
            this.resetWorkout();
            this.showScreen('featureMenu');
        });

        // Back to home button
        document.getElementById('backToHomeBtn')?.addEventListener('click', () => {
            this.resetWorkout();
            this.showScreen('featureMenu');
        });

        // Edit Goal button
        document.getElementById('editGoalBtn')?.addEventListener('click', () => {
            this.showScreen('goalSelection');
        });
    }

    /**
     * Check API connection
     */
    async checkAPIConnection() {
        const statusIndicator = document.getElementById('apiStatus');
        const statusText = statusIndicator?.querySelector('.status-text');

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/health`, {
                credentials: 'include'
            });

            if (response.ok) {
                statusIndicator?.classList.add('connected');
                if (statusText) statusText.textContent = 'Connected';
                console.log('✅ Backend API connected');
            } else {
                throw new Error('API not responding');
            }
        } catch (error) {
            console.warn('⚠️ Backend API not available:', error);
            statusIndicator?.classList.add('error');
            if (statusText) statusText.textContent = 'API Offline';
        }
    }

    /**
     * Show demo video screen
     */
    showDemoVideo() {
        console.log('📺 Showing demo video...');
        this.state.workoutState = 'DEMO_VIEW';
        this.showScreen('demo');

        // Update exercise name
        const exerciseName = document.getElementById('demoExerciseName');
        if (exerciseName) {
            exerciseName.textContent = this.state.selectedExercise === 'squat' ? 'Squats' : this.state.selectedExercise;
        }

        // Ensure YouTube embed is visible
        const youtubeEmbed = document.getElementById('youtubeEmbed');
        if (youtubeEmbed) youtubeEmbed.style.display = 'block';
    }

    /**
     * Start workout (only called after watching demo)
     */
    async startWorkout() {
        console.log('🏋️ Starting workout...');

        // Update workout state
        this.state.workoutState = 'WORKOUT_ACTIVE';

        // Show workout screen FIRST (required for camera access)
        this.showScreen('workout');

        // Re-fetch video and canvas elements in case they weren't available at init
        this.videoElement = document.getElementById('videoElement');
        this.canvasElement = document.getElementById('canvasElement');

        // Debug logging
        console.log('Video element:', this.videoElement);
        console.log('Canvas element:', this.canvasElement);

        // Check if elements exist
        if (!this.videoElement || !this.canvasElement) {
            console.error('❌ Video or canvas element not found!');
            alert('Error: Video elements not found. Please refresh the page.');
            return;
        }

        // Show loading
        if (this.loadingIndicator) {
            this.loadingIndicator.classList.remove('hidden');
        }

        try {
            // Initialize pose detector
            await this.poseDetector.initialize(this.videoElement, this.canvasElement);

            // Set up pose results callback
            this.poseDetector.setOnResultsCallback((landmarks) => {
                this.onPoseResults(landmarks);
            });

            // Hide loading
            if (this.loadingIndicator) {
                this.loadingIndicator.classList.add('hidden');
            }

            // Set exercise for analyzer
            this.formAnalyzer.setExercise(this.state.selectedExercise);
            this.formAnalyzer.setMode(this.state.workoutMode);

            // Start analytics tracking
            this.analytics.startWorkout(this.state.selectedExercise);

            // Update state
            this.state.isWorkoutActive = true;
            this.state.isPaused = false;

            // Clear feedback cache
            await fetch(`${CONFIG.API_BASE_URL}/clear-cache`, {
                method: 'POST',
                credentials: 'include'
            })
                .catch(err => console.warn('Could not clear cache:', err));

            console.log('✅ Workout started successfully');

        } catch (error) {
            console.error('❌ Error starting workout:', error);
            alert(`Failed to start workout: ${error.message || 'Please check camera permissions.'}`);
            this.showScreen('demo');
        }
    }

    /**
     * Handle pose detection results
     */
    onPoseResults(landmarks) {
        if (!this.state.isWorkoutActive || this.state.isPaused) {
            return;
        }

        // Analyze form
        const analysis = this.formAnalyzer.analyze(landmarks);

        if (analysis) {
            // Update rep counter
            this.repCounter.update(analysis.phase, analysis.errors.length > 0);

            // Process feedback for errors
            if (analysis.errors.length > 0) {
                this.feedbackManager.processFeedback(analysis.errors);

                // Record errors in analytics
                analysis.errors.forEach(error => {
                    this.analytics.recordError(error);
                });
            }

            // Update live calories
            this.analytics.updateLiveStats('liveCalories');
        }
    }

    /**
     * Toggle pause
     */
    togglePause() {
        this.state.isPaused = !this.state.isPaused;

        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            const icon = pauseBtn.querySelector('.control-icon');
            const text = pauseBtn.querySelector('span:last-child');

            if (this.state.isPaused) {
                icon.textContent = '▶️';
                text.textContent = 'Resume';
                console.log('⏸️ Workout paused');
            } else {
                icon.textContent = '⏸️';
                text.textContent = 'Pause';
                console.log('▶️ Workout resumed');
            }
        }
    }

    /**
     * Stop workout
     */
    async stopWorkout() {
        console.log('🛑 Stopping workout...');

        // Update state
        this.state.isWorkoutActive = false;

        // Stop pose detector
        this.poseDetector.stop();

        // Get final stats
        const repStats = this.repCounter.getStats();
        const workoutSummary = this.analytics.endWorkout(repStats);

        // Show results screen
        this.showScreen('results');

        // Display summary
        this.analytics.displaySummary(workoutSummary);

        // Get AI analysis
        await this.analytics.getAIAnalysis(workoutSummary);

        console.log('✅ Workout completed');
    }

    /**
     * Reset workout
     */
    resetWorkout() {
        this.repCounter.reset();
        this.analytics.reset();
        this.feedbackManager.clear();
        this.formAnalyzer.resetState();
        this.state.isPaused = false;
        this.state.isWorkoutActive = false;
        this.state.workoutState = 'IDLE';
    }

    /**
     * Show specific screen
     */
    showScreen(screenName) {
        // Hide all screens
        Object.values(this.screens).forEach(screen => {
            if (screen) screen.classList.add('hidden');
        });

        // Show requested screen
        if (this.screens[screenName]) {
            this.screens[screenName].classList.remove('hidden');
            this.state.currentScreen = screenName;
        }
    }
    /**
     * Show exercise list screen
     */
    showExerciseList() {
        this.populateExerciseList();
        this.showScreen('exerciseList');
    }

    /**
     * Populate exercise grid
     */
    populateExerciseList() {
        const grid = document.getElementById('exerciseGrid');
        if (!grid) return;

        grid.innerHTML = ''; // Clear existing

        const mode = this.state.workoutMode || 'gym';

        // Define specific exercises for each level
        const LEVEL_MAPPING = {
            gym: [
                { id: 'squat', level: 'Beginner', title: 'Beginner Routine', icon: '🟢' },
                { id: 'pushup', level: 'Intermediate', title: 'Intermediate Routine', icon: '🟡' },
                { id: 'burpee', level: 'Advanced', title: 'Advanced Routine', icon: '🔴' }
            ],
            yoga: [
                { id: 'balasana', level: 'Beginner', title: 'Relaxation (Child\'s Pose)', icon: '👶' },
                { id: 'vrikshasana', level: 'Intermediate', title: 'Balance (Tree Pose)', icon: '🌲' },
                { id: 'adho_mukha_svanasana', level: 'Advanced', title: 'Strength (Downward Dog)', icon: '🐕' }
            ],
            surya: [
                { id: 'surya_beginner', level: 'Beginner', title: 'Slow Pace', icon: '🌅' },
                { id: 'surya_intermediate', level: 'Intermediate', title: 'Normal Pace', icon: '☀️' },
                { id: 'surya_advanced', level: 'Advanced', title: 'Fast Pace', icon: '🔥' }
            ]
        };

        const levels = LEVEL_MAPPING[mode] || LEVEL_MAPPING['gym'];

        levels.forEach((option) => {
            // Get base config, but we might want to override title/icon for the card
            // We use the ID to set the exercise for detection

            const card = document.createElement('div');
            card.className = 'exercise-card';

            card.onclick = () => {
                console.log(`Selected level: ${option.level}, exercise: ${option.id}`);
                this.state.selectedExercise = option.id;

                if (this.state.flowType === 'workout') {
                    this.startWorkout();
                } else {
                    this.showDemoVideoDynamic();
                }
            };

            card.innerHTML = `
                <div class="exercise-card-content">
                    <span class="exercise-icon">${option.icon}</span>
                    <h3>${option.level}</h3>
                    <p style="font-size: 0.9rem; color: var(--text-secondary); margin-top: 5px;">${option.title}</p>
                </div>
            `;
            grid.appendChild(card);
        });

        // Update section title
        const title = document.querySelector('#exerciseListScreen .screen-title');
        if (title) {
            title.textContent = `Select ${mode.charAt(0).toUpperCase() + mode.slice(1)} Level`;
        }
    }

    /**
     * Set workout mode
     */
    setMode(mode) {
        this.state.workoutMode = mode;
        console.log(`Mode set to: ${mode}`);
    }

    /**
     * Show mode selection screen
     */
    showModeSelection() {
        this.showScreen('modeSelection');
    }


    /**
     * Show demo video screen (Dynamic)
     */
    showDemoVideoDynamic() {
        console.log(`📺 Showing demo video for ${this.state.selectedExercise}...`);
        this.state.workoutState = 'DEMO_VIEW';
        this.showScreen('demo');

        const exerciseConfig = CONFIG.EXERCISES[this.state.selectedExercise] || CONFIG.EXERCISES['squat'];

        // Update exercise name
        const exerciseName = document.getElementById('demoExerciseName');
        if (exerciseName) {
            exerciseName.textContent = exerciseConfig.name;
        }

        // Update video
        const youtubeEmbed = document.getElementById('youtubeEmbed');
        if (youtubeEmbed) {
            const iframe = youtubeEmbed.querySelector('iframe');
            if (iframe && exerciseConfig.videoId) {
                iframe.src = `https://www.youtube.com/embed/${exerciseConfig.videoId}`;
            }
            youtubeEmbed.style.display = 'block';
        }

        // Adjust buttons based on flow
        const startBtn = document.getElementById('startWorkoutBtn');
        if (startBtn) {
            if (this.state.flowType === 'video') {
                startBtn.querySelector('span:first-child').textContent = 'Finish Tutorial';
                startBtn.querySelector('.btn-icon').textContent = '✅';
                startBtn.onclick = () => this.showScreen('featureMenu');
            } else {
                startBtn.querySelector('span:first-child').textContent = 'Start Workout';
                startBtn.querySelector('.btn-icon').textContent = '🏋️';
                startBtn.onclick = () => this.startWorkout();
            }
        }
    }
}

// Initialize application when DOM is ready
let app;

document.addEventListener('DOMContentLoaded', () => {
    console.log('📱 DOM loaded, initializing app...');
    app = new FitnessFormAI();
});
