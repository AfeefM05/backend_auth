import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/v1/auth/register', {
                name,
                email,
                password,
            });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data));
            navigate('/dashboard');
        } catch (err: any) {
            setError(
                err.response?.data?.errors?.[0]?.msg ||
                err.response?.data?.message ||
                'Registration failed'
            );
        }
    };

    return (
        <div className="auth-container">
            <div className="glass-panel" style={{ width: '400px' }}>
                <h2>Create Account</h2>
                <p style={{ marginBottom: '2rem', color: 'var(--text-muted)' }}>Join us today</p>
                {error && <div className="error-text">{error}</div>}
                <form onSubmit={handleRegister}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
                    <input
                        type="email"
                        className="input"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <input
                        type="password"
                        className="input"
                        placeholder="Password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={6}
                    />
                    <button type="submit" className="button" style={{ width: '100%' }}>
                        Sign Up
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
