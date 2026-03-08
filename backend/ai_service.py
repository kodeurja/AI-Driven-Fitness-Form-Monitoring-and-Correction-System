"""
AI Service Module
Integrates with Google Gemini API for feedback generation and workout analysis.
"""

import os
import time
from typing import Dict, List, Optional
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)


class FeedbackCache:
    """Simple cache to prevent repetitive feedback."""
    
    def __init__(self, cooldown_seconds: int = 5):
        self.cache = {}
        self.cooldown = cooldown_seconds
    
    def should_generate(self, error_type: str) -> bool:
        """Check if enough time has passed since last feedback for this error."""
        current_time = time.time()
        last_time = self.cache.get(error_type, 0)
        
        if current_time - last_time >= self.cooldown:
            self.cache[error_type] = current_time
            return True
        return False
    
    def clear(self):
        """Clear the cache."""
        self.cache = {}


class GeminiService:
    """Service for interacting with Gemini AI models."""
    
    def __init__(self):
        self.flash_model = genai.GenerativeModel('gemini-1.5-flash')
        self.pro_model = genai.GenerativeModel('gemini-1.5-pro')
        self.feedback_cache = FeedbackCache(cooldown_seconds=5)
    
    def generate_correction(self, error_data: Dict) -> Optional[str]:
        """
        Generate instant corrective feedback using Gemini 1.5 Flash.
        
        Args:
            error_data: Dictionary containing:
                - type: Error type (e.g., 'rounded_back')
                - severity: 'low', 'medium', or 'high'
                - message: Default message
                - angles: Current joint angles (optional)
        
        Returns:
            Short, actionable correction text or None
        """
        error_type = error_data.get('type', 'unknown')
        
        # Check cache to avoid repetitive feedback
        if not self.feedback_cache.should_generate(error_type):
            return None
        
        severity = error_data.get('severity', 'medium')
        default_message = error_data.get('message', 'Adjust your form')
        
        # Create concise prompt for instant feedback
        prompt = f"""You are a professional fitness coach providing real-time form corrections during exercise.

Error detected: {error_type}
Severity: {severity}
Default suggestion: {default_message}

Generate a SHORT, CLEAR, ACTIONABLE voice correction (maximum 8 words).
The correction will be spoken aloud immediately.
Be direct, encouraging, and specific.

Examples:
- "Straighten your back, keep chest up"
- "Lower your hips more"
- "Keep knees behind toes"

Correction:"""
        
        try:
            response = self.flash_model.generate_content(
                prompt,
                generation_config={
                    'temperature': 0.7,
                    'max_output_tokens': 50,
                }
            )
            
            correction = response.text.strip()
            
            # Fallback to default if response is too long or empty
            if not correction or len(correction.split()) > 12:
                return default_message
            
            return correction
            
        except Exception as e:
            print(f"Error generating correction: {e}")
            return default_message
    
    def analyze_workout(self, workout_data: Dict) -> Dict:
        """
        Analyze workout session and generate personalized recommendations using Gemini 1.5 Pro.
        
        Args:
            workout_data: Dictionary containing:
                - total_reps: Total repetitions completed
                - total_sets: Total sets completed
                - correct_reps: Number of reps with good form
                - errors: List of all errors detected during workout
                - exercise: Exercise name
        
        Returns:
            Dictionary containing:
                - summary: Workout performance summary
                - strengths: What user did well
                - weaknesses: Areas needing improvement
                - drills: Personalized corrective exercises
        """
        total_reps = workout_data.get('total_reps', 0)
        correct_reps = workout_data.get('correct_reps', 0)
        errors = workout_data.get('errors', [])
        exercise = workout_data.get('exercise', 'squat')
        
        # Calculate form accuracy
        form_accuracy = (correct_reps / total_reps * 100) if total_reps > 0 else 0
        
        # Count error frequencies
        error_counts = {}
        for error in errors:
            error_type = error.get('type', 'unknown')
            error_counts[error_type] = error_counts.get(error_type, 0) + 1
        
        # Sort errors by frequency
        common_errors = sorted(error_counts.items(), key=lambda x: x[1], reverse=True)[:3]
        
        # Create detailed analysis prompt
        prompt = f"""You are an expert fitness coach analyzing a workout session.

WORKOUT SUMMARY:
- Exercise: {exercise.title()}
- Total Reps: {total_reps}
- Correct Form Reps: {correct_reps}
- Form Accuracy: {form_accuracy:.1f}%

COMMON MISTAKES:
{self._format_errors(common_errors)}

Provide a comprehensive analysis in the following JSON format:
{{
    "summary": "Brief overall performance assessment (2-3 sentences)",
    "strengths": ["strength 1", "strength 2"],
    "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
    "drills": [
        {{
            "name": "Drill name",
            "description": "How to perform it",
            "purpose": "What it improves",
            "sets_reps": "Recommended volume"
        }}
    ]
}}

Focus on:
1. Identifying the root cause of form issues
2. Suggesting specific mobility/strength drills
3. Providing actionable next steps
4. Being encouraging but honest

Analysis:"""
        
        try:
            response = self.pro_model.generate_content(
                prompt,
                generation_config={
                    'temperature': 0.8,
                    'max_output_tokens': 1000,
                }
            )
            
            # Parse response (assuming JSON format)
            import json
            analysis_text = response.text.strip()
            
            # Extract JSON from markdown code blocks if present
            if '```json' in analysis_text:
                analysis_text = analysis_text.split('```json')[1].split('```')[0].strip()
            elif '```' in analysis_text:
                analysis_text = analysis_text.split('```')[1].split('```')[0].strip()
            
            analysis = json.loads(analysis_text)
            
            return analysis
            
        except Exception as e:
            print(f"Error analyzing workout: {e}")
            # Return fallback analysis
            return {
                'summary': f"Completed {total_reps} reps with {form_accuracy:.1f}% form accuracy.",
                'strengths': ["Completed the workout"],
                'weaknesses': ["Form needs improvement"],
                'drills': [
                    {
                        'name': 'Bodyweight Squats',
                        'description': 'Practice slow, controlled squats focusing on form',
                        'purpose': 'Improve overall squat mechanics',
                        'sets_reps': '3 sets of 10 reps'
                    }
                ]
            }
    
    def _format_errors(self, common_errors: List[tuple]) -> str:
        """Format error list for prompt."""
        if not common_errors:
            return "No significant errors detected"
        
        formatted = []
        for error_type, count in common_errors:
            formatted.append(f"- {error_type.replace('_', ' ').title()}: {count} occurrences")
        
        return '\n'.join(formatted)
    
    def clear_cache(self):
        """Clear feedback cache (useful when starting new workout)."""
        self.feedback_cache.clear()


# Singleton instance
_gemini_service = None

def get_gemini_service() -> GeminiService:
    """Get or create GeminiService singleton instance."""
    global _gemini_service
    if _gemini_service is None:
        _gemini_service = GeminiService()
    return _gemini_service
