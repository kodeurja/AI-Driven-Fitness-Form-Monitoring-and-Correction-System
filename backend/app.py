"""
Flask Backend API for Fitness Form AI
Provides endpoints for AI feedback generation and workout analysis.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv

from biomechanics import get_analyzer
from ai_service import get_gemini_service
from auth import auth_bp

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Session configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'fitness-ai-secret-key-2024')
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_COOKIE_SAMESITE'] = 'None'
app.config['SESSION_COOKIE_SECURE'] = True  # Required for SameSite=None

# Enable CORS for frontend communication (with credentials for sessions)
CORS(app, supports_credentials=True, origins=['http://localhost:8000', 'http://127.0.0.1:8000'])

# Register blueprints
app.register_blueprint(auth_bp)

# Initialize services
gemini_service = get_gemini_service()


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'message': 'Fitness Form AI API is running'
    })


@app.route('/api/generate-correction', methods=['POST'])
def generate_correction():
    """
    Generate instant corrective feedback using Gemini 1.5 Flash.
    
    Expected JSON body:
    {
        "type": "rounded_back",
        "severity": "high",
        "message": "Straighten your back",
        "angles": {...}
    }
    
    Returns:
    {
        "correction": "Keep your chest up and back straight"
    }
    """
    try:
        error_data = request.get_json()
        
        if not error_data:
            return jsonify({'error': 'No error data provided'}), 400
        
        # Generate correction using Gemini
        correction = gemini_service.generate_correction(error_data)
        
        if correction is None:
            # Feedback was cached (too soon to repeat)
            return jsonify({'correction': None, 'cached': True})
        
        return jsonify({
            'correction': correction,
            'cached': False
        })
    
    except Exception as e:
        print(f"Error in generate_correction: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/analyze-workout', methods=['POST'])
def analyze_workout():
    """
    Analyze workout session and provide personalized recommendations.
    
    Expected JSON body:
    {
        "total_reps": 20,
        "total_sets": 2,
        "correct_reps": 15,
        "errors": [
            {"type": "rounded_back", "severity": "high"},
            ...
        ],
        "exercise": "squat"
    }
    
    Returns:
    {
        "summary": "...",
        "strengths": [...],
        "weaknesses": [...],
        "drills": [...]
    }
    """
    try:
        workout_data = request.get_json()
        
        if not workout_data:
            return jsonify({'error': 'No workout data provided'}), 400
        
        # Analyze using Gemini Pro
        analysis = gemini_service.analyze_workout(workout_data)
        
        return jsonify(analysis)
    
    except Exception as e:
        print(f"Error in analyze_workout: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/exercises', methods=['GET'])
def get_exercises():
    """
    Get available exercises and their configurations.
    
    Returns:
    {
        "exercises": [
            {
                "name": "squat",
                "display_name": "Squats",
                "description": "...",
                "available": true
            }
        ]
    }
    """
    exercises = [
        {
            'name': 'squat',
            'display_name': 'Squats',
            'description': 'Lower body exercise focusing on quads, glutes, and core',
            'available': True,
            'difficulty': 'beginner'
        }
        # Future exercises can be added here
    ]
    
    return jsonify({'exercises': exercises})


@app.route('/api/validate-form', methods=['POST'])
def validate_form():
    """
    Validate exercise form from pose landmarks.
    
    Expected JSON body:
    {
        "exercise": "squat",
        "landmarks": {
            "left_hip": {"x": 0.5, "y": 0.6, "z": 0.1},
            ...
        }
    }
    
    Returns:
    {
        "angles": {...},
        "errors": [...],
        "is_valid_rep": true/false,
        "phase": "down/bottom/up/standing"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'exercise' not in data or 'landmarks' not in data:
            return jsonify({'error': 'Missing exercise or landmarks data'}), 400
        
        exercise_name = data['exercise']
        landmarks = data['landmarks']
        
        # Get appropriate analyzer
        analyzer = get_analyzer(exercise_name)
        
        if analyzer is None:
            return jsonify({'error': f'Exercise {exercise_name} not supported'}), 400
        
        # Analyze form
        result = analyzer.analyze_form(landmarks)
        
        return jsonify(result)
    
    except Exception as e:
        print(f"Error in validate_form: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/clear-cache', methods=['POST'])
def clear_cache():
    """Clear feedback cache (useful when starting new workout)."""
    try:
        gemini_service.clear_cache()
        return jsonify({'message': 'Cache cleared successfully'})
    except Exception as e:
        print(f"Error clearing cache: {e}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'True') == 'True'
    
    print(f"Starting Fitness Form AI API on port {port}...")
    print(f"Debug mode: {debug}")
    
    app.run(host='0.0.0.0', port=port, debug=debug)
