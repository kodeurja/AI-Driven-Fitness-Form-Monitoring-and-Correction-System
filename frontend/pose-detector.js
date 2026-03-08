/**
 * Pose Detector Module
 * Handles MediaPipe Pose detection and skeleton visualization
 */

class PoseDetector {
    constructor() {
        this.pose = null;
        this.camera = null;
        this.videoElement = null;
        this.canvasElement = null;
        this.canvasCtx = null;
        this.isInitialized = false;
        this.onResultsCallback = null;
        this.landmarks = null;
    }

    /**
     * Initialize MediaPipe Pose and camera
     */
    async initialize(videoElement, canvasElement) {
        this.videoElement = videoElement;
        this.canvasElement = canvasElement;
        this.canvasCtx = canvasElement.getContext('2d');

        try {
            // First, request camera permission using native API
            console.log('📷 Requesting camera access...');
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: CONFIG.VIDEO.WIDTH },
                    height: { ideal: CONFIG.VIDEO.HEIGHT },
                    facingMode: 'user'
                }
            });

            // Attach stream to video element
            this.videoElement.srcObject = stream;
            await this.videoElement.play();
            console.log('✅ Camera access granted');

            // Initialize MediaPipe Pose
            this.pose = new Pose({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
                }
            });

            this.pose.setOptions({
                modelComplexity: CONFIG.MEDIAPIPE.MODEL_COMPLEXITY,
                smoothLandmarks: CONFIG.MEDIAPIPE.SMOOTH_LANDMARKS,
                minDetectionConfidence: CONFIG.MEDIAPIPE.MIN_DETECTION_CONFIDENCE,
                minTrackingConfidence: CONFIG.MEDIAPIPE.MIN_TRACKING_CONFIDENCE
            });

            this.pose.onResults((results) => this.onResults(results));

            // Start the detection loop
            this.startDetectionLoop();

            this.isInitialized = true;
            console.log('✅ Pose detector initialized successfully');
            return true;

        } catch (error) {
            console.error('❌ Error initializing pose detector:', error);
            if (error.name === 'NotAllowedError') {
                throw new Error('Camera permission denied. Please allow camera access and try again.');
            } else if (error.name === 'NotFoundError') {
                throw new Error('No camera found. Please connect a camera and try again.');
            }
            throw error;
        }
    }

    /**
     * Start continuous detection loop
     */
    startDetectionLoop() {
        const detectFrame = async () => {
            if (this.isInitialized && this.pose && this.videoElement.readyState >= 2) {
                await this.pose.send({ image: this.videoElement });
            }
            if (this.isInitialized) {
                requestAnimationFrame(detectFrame);
            }
        };
        requestAnimationFrame(detectFrame);
    }

    /**
     * Process pose detection results
     */
    onResults(results) {
        // Clear canvas
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);

        // Set canvas size to match video
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;

        // Draw skeleton if landmarks detected
        if (results.poseLandmarks) {
            this.landmarks = this.convertLandmarks(results.poseLandmarks);
            this.drawSkeleton(results.poseLandmarks);

            // Call external callback with landmarks
            if (this.onResultsCallback) {
                this.onResultsCallback(this.landmarks);
            }
        } else {
            this.landmarks = null;
        }

        this.canvasCtx.restore();
    }

    /**
     * Convert MediaPipe landmarks to our format
     */
    convertLandmarks(poseLandmarks) {
        const landmarkNames = {
            0: 'nose',
            11: 'left_shoulder',
            12: 'right_shoulder',
            13: 'left_elbow',
            14: 'right_elbow',
            15: 'left_wrist',
            16: 'right_wrist',
            23: 'left_hip',
            24: 'right_hip',
            25: 'left_knee',
            26: 'right_knee',
            27: 'left_ankle',
            28: 'right_ankle',
            29: 'left_heel',
            30: 'right_heel',
            31: 'left_foot_index',
            32: 'right_foot_index'
        };

        const landmarks = {};

        for (const [index, name] of Object.entries(landmarkNames)) {
            const landmark = poseLandmarks[parseInt(index)];
            if (landmark) {
                landmarks[name] = {
                    x: landmark.x,
                    y: landmark.y,
                    z: landmark.z,
                    visibility: landmark.visibility
                };
            }
        }

        return landmarks;
    }

    /**
     * Draw skeleton overlay on canvas
     */
    drawSkeleton(landmarks) {
        const ctx = this.canvasCtx;
        const width = this.canvasElement.width;
        const height = this.canvasElement.height;

        // Define connections for skeleton
        const connections = [
            // Torso
            [11, 12], // shoulders
            [11, 23], // left shoulder to hip
            [12, 24], // right shoulder to hip
            [23, 24], // hips

            // Left arm
            [11, 13], // shoulder to elbow
            [13, 15], // elbow to wrist

            // Right arm
            [12, 14],
            [14, 16],

            // Left leg
            [23, 25], // hip to knee
            [25, 27], // knee to ankle
            [27, 29], // ankle to heel
            [27, 31], // ankle to foot

            // Right leg
            [24, 26],
            [26, 28],
            [28, 30],
            [28, 32]
        ];

        // Draw connections
        ctx.strokeStyle = CONFIG.UI.SKELETON_COLOR;
        ctx.lineWidth = CONFIG.UI.SKELETON_WIDTH;
        ctx.shadowBlur = 10;
        ctx.shadowColor = CONFIG.UI.SKELETON_COLOR;

        for (const [startIdx, endIdx] of connections) {
            const start = landmarks[startIdx];
            const end = landmarks[endIdx];

            if (start && end && start.visibility > 0.5 && end.visibility > 0.5) {
                ctx.beginPath();
                ctx.moveTo(start.x * width, start.y * height);
                ctx.lineTo(end.x * width, end.y * height);
                ctx.stroke();
            }
        }

        // Draw landmarks (joints)
        ctx.fillStyle = CONFIG.UI.SKELETON_COLOR;
        ctx.shadowBlur = 15;

        for (const landmark of landmarks) {
            if (landmark.visibility > 0.5) {
                ctx.beginPath();
                ctx.arc(
                    landmark.x * width,
                    landmark.y * height,
                    5,
                    0,
                    2 * Math.PI
                );
                ctx.fill();
            }
        }

        ctx.shadowBlur = 0;
    }

    /**
     * Set callback for pose results
     */
    setOnResultsCallback(callback) {
        this.onResultsCallback = callback;
    }

    /**
     * Get current landmarks
     */
    getLandmarks() {
        return this.landmarks;
    }

    /**
     * Stop camera and cleanup
     */
    stop() {
        this.isInitialized = false;

        // Stop video stream
        if (this.videoElement && this.videoElement.srcObject) {
            const tracks = this.videoElement.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.videoElement.srcObject = null;
        }

        if (this.pose) {
            this.pose.close();
        }
        console.log('🛑 Pose detector stopped');
    }

    /**
     * Check if detector is ready
     */
    isReady() {
        return this.isInitialized;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PoseDetector;
}
