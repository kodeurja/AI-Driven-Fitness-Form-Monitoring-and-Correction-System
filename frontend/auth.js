/**
 * Authentication Module
 * Handles Login, Sign Up, and Session Management
 */

class AuthService {
    constructor(app) {
        this.app = app;
        this.user = null;
        this.setupAuthListeners();
    }

    setupAuthListeners() {
        // Modal toggles
        document.getElementById('showLoginBtn')?.addEventListener('click', () => this.showModal('login'));
        document.getElementById('showSignupBtn')?.addEventListener('click', () => this.showModal('signup'));
        document.getElementById('closeAuthModal')?.addEventListener('click', () => this.hideModal());

        document.getElementById('switchToSignup')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showModal('signup');
        });

        document.getElementById('switchToLogin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showModal('login');
        });

        // Form submissions
        document.getElementById('loginForm')?.addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm')?.addEventListener('submit', (e) => this.handleSignup(e));

        // Goal selection
        document.querySelectorAll('.goal-card').forEach(card => {
            card.addEventListener('click', () => {
                const goal = card.dataset.goal;
                this.handleGoalSelection(goal);
            });
        });

        // Logout
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.handleLogout());
    }

    showModal(type) {
        const modal = document.getElementById('authModal');
        const loginContainer = document.getElementById('loginFormContainer');
        const signupContainer = document.getElementById('signupFormContainer');

        modal.classList.remove('hidden');
        if (type === 'login') {
            loginContainer.classList.remove('hidden');
            signupContainer.classList.add('hidden');
        } else {
            loginContainer.classList.add('hidden');
            signupContainer.classList.remove('hidden');
        }
    }

    hideModal() {
        document.getElementById('authModal').classList.add('hidden');
    }

    async handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
                credentials: 'include'
            });

            const data = await response.json();

            if (response.ok) {
                this.user = data.user;
                this.hideModal();
                this.onAuthSuccess();
            } else {
                alert(data.error || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Something went wrong. Please try again.');
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const username = document.getElementById('signupUsername').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('signupConfirmPassword').value;

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, confirmPassword }),
                credentials: 'include'
            });

            const data = await response.json();

            if (response.ok) {
                this.user = data.user;
                this.hideModal();
                this.onAuthSuccess();
            } else {
                alert(data.error || 'Registration failed');
            }
        } catch (error) {
            console.error('Signup error:', error);
            alert('Something went wrong. Please try again.');
        }
    }

    onAuthSuccess() {
        document.getElementById('displayUsername').textContent = this.user.username;

        if (!this.user.goal) {
            this.app.showScreen('goalSelection');
        } else {
            this.app.showScreen('featureMenu');
        }
    }

    async handleGoalSelection(goal) {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/auth/goal`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ goal }),
                credentials: 'include'
            });

            if (response.ok) {
                this.user.goal = goal;
                this.app.showScreen('featureMenu');
            } else {
                const data = await response.json();
                alert(data.error || 'Failed to save goal');
            }
        } catch (error) {
            console.error('Goal selection error:', error);
        }
    }

    async handleLogout() {
        try {
            await fetch(`${CONFIG.API_BASE_URL}/auth/logout`, {
                method: 'POST',
                credentials: 'include'
            });
            this.user = null;
            this.app.showScreen('landing');
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    async checkSession() {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/auth/me`, {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                this.user = data.user;
                this.onAuthSuccess();
                return true;
            }
        } catch (error) {
            console.error('Session check error:', error);
        }
        return false;
    }
}
