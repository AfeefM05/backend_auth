import { useState } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await axios.post(`${API}/auth/register`, { name, email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));
            navigate('/dashboard');
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                setError(
                    err.response?.data?.errors?.[0]?.msg ||
                    err.response?.data?.message ||
                    'Registration failed'
                );
            } else {
                setError('An unexpected error occurred');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="glass-panel" style={{ width: '420px' }}>
                <h2>Create Account</h2>
                <p style={{ marginBottom: '2rem', color: 'var(--text-muted)' }}>Join us today</p>
                {error && <div className="error-text">{error}</div>}
                <form onSubmit={handleRegister}>
                    <input
                        id="register-name"
                        type="text"
                        className="input"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <input
                        id="register-email"
                        type="email"
                        className="input"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        id="register-password"
                        type="password"
                        className="input"
                        placeholder="Password (8+ chars, upper, number, symbol)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={8}
                    />
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '-0.5rem', marginBottom: '1rem' }}>
                        Must include uppercase, number, and special character (@$!%*?&)
                    </p>
                    <button type="submit" className="button" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Creating account...' : 'Sign Up'}
                    </button>
                </form>
                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Already have an account? </span>
                    <Link to="/login" className="link">Log in here</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
