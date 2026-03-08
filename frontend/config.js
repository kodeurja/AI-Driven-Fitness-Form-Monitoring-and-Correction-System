// Application Configuration
const CONFIG = {
    // Backend API
    API_BASE_URL: 'http://localhost:5000/api',

    // MediaPipe Configuration
    MEDIAPIPE: {
        MODEL_COMPLEXITY: 1, // 0, 1, or 2 (higher = more accurate but slower)
        SMOOTH_LANDMARKS: true,
        MIN_DETECTION_CONFIDENCE: 0.5,
        MIN_TRACKING_CONFIDENCE: 0.5
    },

    // Video Configuration
    VIDEO: {
        WIDTH: 640,
        HEIGHT: 480,
        FPS: 30
    },

    // Feedback Configuration
    FEEDBACK: {
        COOLDOWN_MS: 5000, // Minimum time between same feedback
        MAX_QUEUE_SIZE: 3,
        PRIORITY_LEVELS: {
            high: 3,
            medium: 2,
            low: 1
        }
    },

    // Audio Configuration
    AUDIO: {
        RATE: 1.1, // Speech rate
        PITCH: 1.0, // Speech pitch
        VOLUME: 1.0, // Speech volume
        LANG: 'en-US'
    },

    // Rep Counter Configuration
    REP_COUNTER: {
        MIN_ANGLE_THRESHOLD: 100, // Minimum knee angle to count as bottom
        MAX_ANGLE_THRESHOLD: 160, // Maximum knee angle to count as standing
        DEBOUNCE_FRAMES: 5 // Frames to wait before counting rep
    },

    // UI Configuration
    UI: {
        SKELETON_COLOR: '#3b82f6', // Energetic Blue
        SKELETON_WIDTH: 2,
        ERROR_COLOR: '#ef4444', // Red
        SUCCESS_COLOR: '#3b82f6', // Blue
        WARNING_COLOR: '#f59e0b' // Amber
    },

    // Workout Modes
    WORKOUT_MODES: {
        GYM: 'gym',
        YOGA: 'yoga',
        SURYA: 'surya'
    },

    // Exercise Definitions
    EXERCISES: {
        // Gym Exercises
        squat: {
            name: 'Beginner Gym Workout',
            description: 'Perfect beginner workout routine',
            videoId: 'ixkQaZXVQjs',
            difficulty: 'Beginner',
            icon: '🏋️',
            mode: 'gym'
        },
        pushup: {
            name: 'Intermediate Gym Workout',
            description: '20 min intermediate strength training',
            videoId: 'gji0qsw9O4M',
            difficulty: 'Intermediate',
            icon: '💪',
            mode: 'gym'
        },
        lunge: {
            name: 'Lunges',
            description: 'Unilateral leg exercise for balance and strength',
            videoId: 'QOVaHwm-Q6U',
            difficulty: 'Beginner',
            icon: '🦵',
            mode: 'gym'
        },
        plank: {
            name: 'Plank',
            description: 'Core stability exercise',
            videoId: 'pSHjTRCQxIw',
            difficulty: 'Beginner',
            icon: '🪵',
            mode: 'gym'
        },
        jumping_jack: {
            name: 'Jumping Jacks',
            description: 'Full body cardio exercise',
            videoId: 'iSSAk4XCsRA',
            difficulty: 'Beginner',
            icon: '⭐',
            mode: 'gym'
        },
        high_knees: {
            name: 'High Knees',
            description: 'Cardio exercise for leg speed and core',
            videoId: 'Z-Haa7qXg6M',
            difficulty: 'Intermediate',
            icon: '🏃',
            mode: 'gym'
        },
        burpee: {
            name: 'Advanced Gym Workout',
            description: '40 min intermediate-advanced step workout',
            videoId: 'SHyuQCguP10',
            difficulty: 'Advanced',
            icon: '🔥',
            mode: 'gym'
        },

        // Yoga Poses
        tadasana: {
            name: 'Tadasana',
            description: 'Mountain Pose - Base standing posture',
            videoId: 'WnB9o_qZ6b8', // Placeholder
            difficulty: 'Beginner',
            icon: '🧘',
            mode: 'yoga'
        },
        vrikshasana: {
            name: 'Intermediate Yoga',
            description: '30 min Yoga for Strength & Flexibility',
            videoId: 'v7AYKMP6rOE',
            difficulty: 'Intermediate',
            icon: '🧘',
            mode: 'yoga'
        },
        bhujangasana: {
            name: 'Bhujangasana',
            description: 'Cobra Pose - Back extension',
            videoId: 'fOdrW7nf9gw', // Placeholder
            difficulty: 'Beginner',
            icon: '🐍',
            mode: 'yoga'
        },
        adho_mukha_svanasana: {
            name: 'Advanced Yoga',
            description: 'Advanced Surya Namaskar with variations',
            videoId: 'efiQbf8kI3k',
            difficulty: 'Advanced',
            icon: '🧘',
            mode: 'yoga'
        },
        balasana: {
            name: 'Beginner Yoga',
            description: 'Yoga for Beginners Flow',
            videoId: 'NS-6BkrQNqQ',
            difficulty: 'Beginner',
            icon: '🧘',
            mode: 'yoga'
        },

        // Surya Namaskar - 3 Levels
        surya_beginner: {
            name: 'Beginner Surya Namaskar',
            description: 'Step by Step Surya Namaskar for Beginners',
            videoId: '1xRX1MuoImw',
            difficulty: 'Beginner',
            icon: '🌅',
            mode: 'surya'
        },
        surya_intermediate: {
            name: 'Intermediate Surya Namaskar',
            description: 'Cardio Yoga Surya Namaskar Workout',
            videoId: 'N2llU2s9bZw',
            difficulty: 'Intermediate',
            icon: '☀️',
            mode: 'surya'
        },
        surya_advanced: {
            name: 'Advanced Surya Namaskar',
            description: '108 Surya Namaskar Full Intense Guide',
            videoId: 'zTt8p7P_xug',
            difficulty: 'Advanced',
            icon: '🔥',
            mode: 'surya'
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
