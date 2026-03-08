/**
 * Form Analyzer Module
 * Analyzes exercise form and detects errors in real-time
 */

class FormAnalyzer {
    constructor(exerciseName = 'squat') {
        this.exerciseName = exerciseName;
        this.previousPhase = 'standing';
        this.currentErrors = [];
    }

    /**
     * Reset analyzer state
     */
    resetState() {
        this.previousPhase = 'standing';
        this.currentErrors = [];
    }

    /**
     * Calculate angle between three points
     */
    calculateAngle(point1, point2, point3) {
        if (!point1 || !point2 || !point3) return null;

        const x1 = point1.x, y1 = point1.y;
        const x2 = point2.x, y2 = point2.y;
        const x3 = point3.x, y3 = point3.y;

        const vector1 = { x: x1 - x2, y: y1 - y2 };
        const vector2 = { x: x3 - x2, y: y3 - y2 };

        const dotProduct = vector1.x * vector2.x + vector1.y * vector2.y;
        const magnitude1 = Math.sqrt(vector1.x ** 2 + vector1.y ** 2);
        const magnitude2 = Math.sqrt(vector2.x ** 2 + vector2.y ** 2);

        if (magnitude1 === 0 || magnitude2 === 0) return null;

        const cosAngle = dotProduct / (magnitude1 * magnitude2);
        const clampedCos = Math.max(-1, Math.min(1, cosAngle));
        const angleRad = Math.acos(clampedCos);
        const angleDeg = (angleRad * 180) / Math.PI;

        return angleDeg;
    }

    /**
     * Calculate horizontal distance between two points
     */
    calculateHorizontalDistance(point1, point2) {
        if (!point1 || !point2) return null;
        return Math.abs(point1.x - point2.x);
    }

    /**
     * Analyze squat form
     */
    analyzeSquat(landmarks) {
        const angles = this.calculateSquatAngles(landmarks);
        const errors = this.detectSquatErrors(landmarks, angles);
        const phase = this.determineSquatPhase(angles);

        return {
            angles,
            errors,
            phase,
            isValidForm: errors.length === 0
        };
    }

    /**
     * Calculate all relevant angles for squat
     */
    calculateSquatAngles(landmarks) {
        const angles = {};

        // Left knee angle (hip-knee-ankle)
        angles.leftKnee = this.calculateAngle(
            landmarks.left_hip,
            landmarks.left_knee,
            landmarks.left_ankle
        );

        // Right knee angle
        angles.rightKnee = this.calculateAngle(
            landmarks.right_hip,
            landmarks.right_knee,
            landmarks.right_ankle
        );

        // Left hip angle (shoulder-hip-knee)
        angles.leftHip = this.calculateAngle(
            landmarks.left_shoulder,
            landmarks.left_hip,
            landmarks.left_knee
        );

        // Right hip angle
        angles.rightHip = this.calculateAngle(
            landmarks.right_shoulder,
            landmarks.right_hip,
            landmarks.right_knee
        );

        // Back angle (approximation using shoulder-hip vertical)
        if (landmarks.left_shoulder && landmarks.left_hip) {
            const virtualPoint = {
                x: landmarks.left_hip.x,
                y: landmarks.left_hip.y + 0.1,
                z: landmarks.left_hip.z
            };
            angles.back = this.calculateAngle(
                landmarks.left_shoulder,
                landmarks.left_hip,
                virtualPoint
            );
        }

        // Average angles for stability
        // Use single-side angles if one is missing, instead of averaging with 0 or null
        const kneeAngles = [angles.leftKnee, angles.rightKnee].filter(a => a !== null);
        angles.avgKnee = kneeAngles.length > 0 ?
            kneeAngles.reduce((a, b) => a + b, 0) / kneeAngles.length : null;

        const hipAngles = [angles.leftHip, angles.rightHip].filter(a => a !== null);
        angles.avgHip = hipAngles.length > 0 ?
            hipAngles.reduce((a, b) => a + b, 0) / hipAngles.length : null;

        return angles;
    }

    /**
     * Detect squat form errors
     */
    detectSquatErrors(landmarks, angles) {
        const errors = [];

        // Check knee angle (too deep)
        if (angles.avgKnee && angles.avgKnee < 70) {
            errors.push({
                type: 'knee_too_deep',
                severity: 'medium',
                message: 'Knees bending too much - risk of injury'
            });
        }

        // Check squat depth
        if (landmarks.left_hip && landmarks.left_knee) {
            const hipHeight = landmarks.left_hip.y;
            const kneeHeight = landmarks.left_knee.y;

            // If hip is significantly higher than knee (insufficient depth)
            if (angles.avgKnee < 140 && hipHeight < kneeHeight * 0.7) {
                errors.push({
                    type: 'insufficient_depth',
                    severity: 'low',
                    message: 'Lower your hips more - go deeper'
                });
            }
        }

        // Check knee-toe alignment
        if (landmarks.left_knee && landmarks.left_ankle) {
            const kneeToeDistance = this.calculateHorizontalDistance(
                landmarks.left_knee,
                landmarks.left_ankle
            );

            if (kneeToeDistance > 0.05) {
                errors.push({
                    type: 'knees_over_toes',
                    severity: 'high',
                    message: 'Keep your knees behind your toes'
                });
            }
        }

        // Check back angle (rounded back)
        if (angles.back) {
            if (angles.back < 70) {
                errors.push({
                    type: 'rounded_back',
                    severity: 'high',
                    message: 'Straighten your back - keep chest up'
                });
            } else if (angles.back > 110) {
                errors.push({
                    type: 'excessive_lean',
                    severity: 'medium',
                    message: 'Reduce forward lean - stay more upright'
                });
            }
        }

        // Check knee alignment (knees caving in)
        if (landmarks.left_knee && landmarks.right_knee && landmarks.left_hip && landmarks.right_hip) {
            const hipWidth = Math.abs(landmarks.left_hip.x - landmarks.right_hip.x);
            const kneeWidth = Math.abs(landmarks.left_knee.x - landmarks.right_knee.x);

            if (kneeWidth < hipWidth * 0.7) {
                errors.push({
                    type: 'knees_caving',
                    severity: 'high',
                    message: 'Push your knees outward - keep them aligned'
                });
            }
        }

        this.currentErrors = errors;
        return errors;
    }

    /**
     * Determine current squat phase
     */
    determineSquatPhase(angles) {
        if (!angles.avgKnee) return 'standing';

        let phase;

        if (angles.avgKnee > 160) {
            phase = 'standing';
        } else if (angles.avgKnee < 100) {
            phase = 'bottom';
        } else if (this.previousPhase === 'standing' || this.previousPhase === 'up') {
            phase = 'down';
        } else {
            phase = 'up';
        }

        this.previousPhase = phase;
        return phase;
    }

    /**
     * Set workout mode
     */
    setMode(mode) {
        this.mode = mode;
        this.resetState();
    }

    /**
     * Change exercise
     */
    setExercise(exerciseName) {
        this.exerciseName = exerciseName;
        this.resetState();
    }

    /**
     * Analyze pushup form
     */
    analyzePushup(landmarks) {
        const angles = {};

        // Elbow angle (shoulder-elbow-wrist)
        angles.leftElbow = this.calculateAngle(
            landmarks.left_shoulder,
            landmarks.left_elbow,
            landmarks.left_wrist
        );
        angles.rightElbow = this.calculateAngle(
            landmarks.right_shoulder,
            landmarks.right_elbow,
            landmarks.right_wrist
        );
        angles.avgElbow = (angles.leftElbow + angles.rightElbow) / 2;

        const errors = [];
        if (angles.avgElbow > 160 && this.previousPhase === 'bottom') {
            // Rep complete
        }

        // Back alignment error
        if (landmarks.left_shoulder && landmarks.left_hip && landmarks.left_ankle) {
            const backAngle = this.calculateAngle(
                landmarks.left_shoulder,
                landmarks.left_hip,
                landmarks.left_ankle
            );
            if (backAngle < 150) {
                errors.push({
                    type: 'sagging_back',
                    severity: 'high',
                    message: 'Keep your body in a straight line - don\'t sag'
                });
            }
        }

        let phase = 'top';
        if (angles.avgElbow < 90) {
            phase = 'bottom';
        } else if (angles.avgElbow < 150) {
            phase = this.previousPhase === 'top' ? 'down' : 'up';
        }

        this.previousPhase = phase;

        return {
            angles,
            errors,
            phase,
            isValidForm: errors.length === 0
        };
    }

    /**
     * Analyze Yoga Pose (Static Hold)
     */
    analyzeYoga(landmarks) {
        const errors = [];

        // Specific analysis for Tree Pose (Vrikshasana)
        if (this.exerciseName === 'vrikshasana') {
            // Check if one foot is raised
            const leftAnkleY = landmarks.left_ankle.y;
            const rightAnkleY = landmarks.right_ankle.y;
            const leftKneeY = landmarks.left_knee.y;
            const rightKneeY = landmarks.right_knee.y;

            const footRaised = Math.abs(leftAnkleY - rightAnkleY) > 0.15;

            if (!footRaised) {
                errors.push({
                    type: 'no_lift',
                    severity: 'low',
                    message: 'Lift one foot and place it on your inner thigh'
                });
            }

            // Check shoulder level for balance
            if (Math.abs(landmarks.left_shoulder.y - landmarks.right_shoulder.y) > 0.08) {
                errors.push({
                    type: 'balance',
                    severity: 'medium',
                    message: 'Keep your shoulders level - focus on a point'
                });
            }
        }

        return {
            angles: {},
            errors: errors,
            phase: errors.length === 0 ? 'holding' : 'adjusting',
            isValidForm: errors.length === 0
        };
    }

    /**
     * Analyze Surya Namaskar (Sequence)
     */
    analyzeSurya(landmarks) {
        const angles = this.calculateSquatAngles(landmarks);
        let phase = 'flow';
        const errors = [];

        // Check for specific poses in Surya Namaskar
        const wristDist = this.calculateHorizontalDistance(landmarks.left_wrist, landmarks.right_wrist);
        const wristY = (landmarks.left_wrist.y + landmarks.right_wrist.y) / 2;
        const noseY = landmarks.nose.y;

        if (wristDist && wristDist < 0.1 && wristY > noseY) {
            phase = 'pranamasana';
        } else if (wristY < noseY) {
            phase = 'urdhva_hastasana';
        }

        return {
            angles: angles,
            errors: errors,
            phase: phase,
            isValidForm: true
        };
    }

    /**
     * Main analysis function
     */
    analyze(landmarks) {
        if (!landmarks) return null;

        // Check required landmarks (Be more relaxed to allow sitting/sleeping detection)
        const requiredLandmarks = ['left_hip', 'right_hip', 'left_shoulder', 'right_shoulder'];
        const hasCoreLandmarks = requiredLandmarks.every(name => landmarks[name]);

        if (!hasCoreLandmarks) return null;

        // Mode-based analysis
        if (this.mode === 'yoga') {
            return this.analyzeYoga(landmarks);
        } else if (this.mode === 'surya') {
            return this.analyzeSurya(landmarks);
        } else {
            // Gym Mode (Default)
            if (this.exerciseName === 'squat') {
                return this.analyzeSquat(landmarks);
            } else if (this.exerciseName === 'pushup') {
                return this.analyzePushup(landmarks);
            }
            // Fallback for other gym exercises (like burpees)
            return {
                angles: {},
                errors: [],
                phase: 'active',
                isValidForm: true
            };
        }
    }

    reset() {
        this.resetState();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FormAnalyzer;
}
