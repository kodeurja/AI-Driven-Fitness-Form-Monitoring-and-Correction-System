"""
User Authentication Models
"""
import sqlite3
import os
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

DATABASE_PATH = os.path.join(os.path.dirname(__file__), 'users.db')

def get_db():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database with users table"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            goal TEXT DEFAULT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()
    print("Database initialized")

class User:
    def __init__(self, id=None, username=None, password_hash=None, goal=None, created_at=None):
        self.id = id
        self.username = username
        self.password_hash = password_hash
        self.goal = goal
        self.created_at = created_at
    
    @staticmethod
    def create(username, password):
        """Create a new user"""
        conn = get_db()
        cursor = conn.cursor()
        
        password_hash = generate_password_hash(password)
        
        try:
            cursor.execute(
                'INSERT INTO users (username, password_hash) VALUES (?, ?)',
                (username, password_hash)
            )
            conn.commit()
            user_id = cursor.lastrowid
            conn.close()
            return User(id=user_id, username=username, password_hash=password_hash)
        except sqlite3.IntegrityError:
            conn.close()
            return None  # Username already exists
    
    @staticmethod
    def find_by_username(username):
        """Find user by username"""
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return User(
                id=row['id'],
                username=row['username'],
                password_hash=row['password_hash'],
                goal=row['goal'],
                created_at=row['created_at']
            )
        return None
    
    @staticmethod
    def find_by_id(user_id):
        """Find user by ID"""
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return User(
                id=row['id'],
                username=row['username'],
                password_hash=row['password_hash'],
                goal=row['goal'],
                created_at=row['created_at']
            )
        return None
    
    def check_password(self, password):
        """Verify password"""
        return check_password_hash(self.password_hash, password)
    
    def update_goal(self, goal):
        """Update user's fitness goal"""
        conn = get_db()
        cursor = conn.cursor()
        
        cursor.execute('UPDATE users SET goal = ? WHERE id = ?', (goal, self.id))
        conn.commit()
        conn.close()
        
        self.goal = goal
        return True
    
    def to_dict(self):
        """Convert to dictionary (for JSON response)"""
        return {
            'id': self.id,
            'username': self.username,
            'goal': self.goal,
            'created_at': str(self.created_at) if self.created_at else None
        }

# Initialize database on module load
init_db()
