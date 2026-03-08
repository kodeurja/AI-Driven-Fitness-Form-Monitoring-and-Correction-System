"""
Biomechanical Analysis Module
Calculates joint angles, validates form, and detects errors during exercise.
"""

import math
from typing import Dict, List, Tuple, Optional


def calculate_angle(point1: Dict, point2: Dict, point3: Dict) -> float:
    """
    Calculate angle between three points (in degrees).
    
    Args:
        point1: First point (x, y, z coordinates)
        point2: Vertex point (x, y, z coordinates)
        point3: Third point (x, y, z coordinates)
    
    Returns:
        Angle in degrees (0-180)
    """
    # Extract coordinates
    x1, y1 = point1['x'], point1['y']
    x2, y2 = point2['x'], point2['y']
    x3, y3 = point3['x'], point3['y']
    
    # Calculate vectors
    vector1 = (x1 - x2, y1 - y2)
    vector2 = (x3 - x2, y3 - y2)
    
    # Calculate angle using dot product
    dot_product = vector1[0] * vector2[0] + vector1[1] * vector2[1]
    magnitude1 = math.sqrt(vector1[0]**2 + vector1[1]**2)
    magnitude2 = math.sqrt(vector2[0]**2 + vector2[1]**2)
    
    # Avoid division by zero
    if magnitude1 == 0 or magnitude2 == 0:
        return 0.0
    
    # Calculate angle in radians then convert to degrees
    cos_angle = dot_product / (magnitude1 * magnitude2)
    cos_angle = max(-1.0, min(1.0, cos_angle))  # Clamp to [-1, 1]
    angle_rad = math.acos(cos_angle)
    angle_deg = math.degrees(angle_rad)
    
    return angle_deg


def calculate_vertical_alignment(point1: Dict, point2: Dict) -> float:
    """
    Calculate horizontal distance between two points (for knee-toe alignment).
    
    Args:
        point1: First point (x, y coordinates)
        point2: Second point (x, y coordinates)
    
    Returns:
        Horizontal distance
    """
    return abs(point1['x'] - point2['x'])


class SquatAnalyzer:
    """Analyzes squat form and detects common mistakes."""
    
    # Golden standard ranges for squat
    IDEAL_KNEE_ANGLE_BOTTOM = (70, 100)  # degrees at bottom of squat
    IDEAL_HIP_ANGLE_BOTTOM = (60, 90)    # degrees at bottom of squat
    IDEAL_BACK_ANGLE = (70, 110)         # degrees (torso to vertical)
    MAX_KNEE_TOE_DISTANCE = 0.05         # normalized distance
    MIN_SQUAT_DEPTH_RATIO = 0.7          # hip should drop below knee level
    
    def __init__(self):
        self.previous_state = None
        self.rep_in_progress = False
        
    def analyze_form(self, landmarks: Dict) -> Dict:
        """
        Analyze squat form from pose landmarks.
        
        Args:
            landmarks: Dictionary of pose landmarks from MediaPipe
        
        Returns:
            Dictionary containing:
                - angles: Dict of calculated joint angles
                - errors: List of detected form errors
                - is_valid_rep: Boolean indicating if form is acceptable
                - phase: 'down', 'bottom', 'up', or 'standing'
        """
        # Calculate key angles
        angles = self._calculate_squat_angles(landmarks)
        
        # Detect form errors
        errors = self._detect_errors(landmarks, angles)
        
        # Determine squat phase
        phase = self._determine_phase(angles)
        
        # Validate if this counts as a good rep
        is_valid_rep = len(errors) == 0
        
        return {
            'angles': angles,
            'errors': errors,
            'is_valid_rep': is_valid_rep,
            'phase': phase
        }
    
    def _calculate_squat_angles(self, landmarks: Dict) -> Dict:
        """Calculate all relevant angles for squat analysis."""
        angles = {}
        
        # Left knee angle (hip-knee-ankle)
        if all(k in landmarks for k in ['left_hip', 'left_knee', 'left_ankle']):
            angles['left_knee'] = calculate_angle(
                landmarks['left_hip'],
                landmarks['left_knee'],
                landmarks['left_ankle']
            )
        
        # Right knee angle
        if all(k in landmarks for k in ['right_hip', 'right_knee', 'right_ankle']):
            angles['right_knee'] = calculate_angle(
                landmarks['right_hip'],
                landmarks['right_knee'],
                landmarks['right_ankle']
            )
        
        # Left hip angle (shoulder-hip-knee)
        if all(k in landmarks for k in ['left_shoulder', 'left_hip', 'left_knee']):
            angles['left_hip'] = calculate_angle(
                landmarks['left_shoulder'],
                landmarks['left_hip'],
                landmarks['left_knee']
            )
        
        # Right hip angle
        if all(k in landmarks for k in ['right_shoulder', 'right_hip', 'right_knee']):
            angles['right_hip'] = calculate_angle(
                landmarks['right_shoulder'],
                landmarks['right_hip'],
                landmarks['right_knee']
            )
        
        # Back angle (shoulder-hip-vertical)
        if 'left_shoulder' in landmarks and 'left_hip' in landmarks:
            # Create virtual point below hip for vertical reference
            virtual_point = {
                'x': landmarks['left_hip']['x'],
                'y': landmarks['left_hip']['y'] + 0.1
            }
            angles['back'] = calculate_angle(
                landmarks['left_shoulder'],
                landmarks['left_hip'],
                virtual_point
            )
        
        return angles
    
    def _detect_errors(self, landmarks: Dict, angles: Dict) -> List[Dict]:
        """Detect form errors based on angles and positions."""
        errors = []
        
        # Check knee angle (too shallow)
        avg_knee_angle = (angles.get('left_knee', 180) + angles.get('right_knee', 180)) / 2
        if avg_knee_angle < self.IDEAL_KNEE_ANGLE_BOTTOM[0]:
            errors.append({
                'type': 'knee_too_deep',
                'severity': 'medium',
                'message': 'Knees bending too much - risk of injury'
            })
        
        # Check squat depth
        if 'left_hip' in landmarks and 'left_knee' in landmarks:
            hip_height = landmarks['left_hip']['y']
            knee_height = landmarks['left_knee']['y']
            
            # In MediaPipe, y increases downward, so lower y = higher position
            if hip_height < knee_height * self.MIN_SQUAT_DEPTH_RATIO:
                errors.append({
                    'type': 'insufficient_depth',
                    'severity': 'low',
                    'message': 'Lower your hips more - go deeper'
                })
        
        # Check knee-toe alignment (knees shouldn't go past toes)
        if all(k in landmarks for k in ['left_knee', 'left_ankle']):
            knee_toe_dist = calculate_vertical_alignment(
                landmarks['left_knee'],
                landmarks['left_ankle']
            )
            if knee_toe_dist > self.MAX_KNEE_TOE_DISTANCE:
                errors.append({
                    'type': 'knees_over_toes',
                    'severity': 'high',
                    'message': 'Keep your knees behind your toes'
                })
        
        # Check back angle (rounded back detection)
        back_angle = angles.get('back', 90)
        if back_angle < self.IDEAL_BACK_ANGLE[0]:
            errors.append({
                'type': 'rounded_back',
                'severity': 'high',
                'message': 'Straighten your back - keep chest up'
            })
        elif back_angle > self.IDEAL_BACK_ANGLE[1]:
            errors.append({
                'type': 'excessive_lean',
                'severity': 'medium',
                'message': 'Reduce forward lean - stay more upright'
            })
        
        return errors
    
    def _determine_phase(self, angles: Dict) -> str:
        """Determine current phase of squat movement."""
        avg_knee_angle = (angles.get('left_knee', 180) + angles.get('right_knee', 180)) / 2
        
        if avg_knee_angle > 160:
            return 'standing'
        elif avg_knee_angle < 100:
            return 'bottom'
        elif self.previous_state == 'standing' or self.previous_state == 'up':
            phase = 'down'
        else:
            phase = 'up'
        
        self.previous_state = phase
        return phase


# Exercise registry - easily extensible for more exercises
EXERCISE_ANALYZERS = {
    'squat': SquatAnalyzer,
    # Future exercises can be added here:
    # 'pushup': PushupAnalyzer,
    # 'deadlift': DeadliftAnalyzer,
}


def get_analyzer(exercise_name: str):
    """
    Get the appropriate analyzer for an exercise.
    
    Args:
        exercise_name: Name of the exercise (e.g., 'squat')
    
    Returns:
        Analyzer instance or None if not found
    """
    analyzer_class = EXERCISE_ANALYZERS.get(exercise_name.lower())
    if analyzer_class:
        return analyzer_class()
    return None
