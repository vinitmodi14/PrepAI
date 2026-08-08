import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import '../auth.form.scss'

const Register = () => {

    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [acceptTerms, setAcceptTerms] = useState(false)

    const { loading, handleRegister } = useAuth()

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!acceptTerms) return
        const result = await handleRegister({ username, email, password })
        if (result) navigate("/")
    }

    if (loading) {
        return (
            <div className="auth-loading">
                <div className="auth-spinner"></div>
            </div>
        )
    }

    return (
        <div className="auth-page">
            {/* ── Left Panel ─────────────────────────────────── */}
            <div className="auth-left-panel">
                <div className="auth-left-decoration"></div>
                <div className="auth-left-circle"></div>

                <div className="auth-left-content">
                    <Link to="/" className="auth-back-link">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="15 18 9 12 15 6" />
                        </svg>
                        Home Page
                    </Link>

                    <h1 className="auth-left-title">Get Started</h1>
                    <p className="auth-left-subtitle">Already have an account?</p>

                    <Link to="/login" className="auth-switch-btn">
                        Log in
                    </Link>
                </div>
            </div>

            {/* ── Right Panel ────────────────────────────────── */}
            <div className="auth-right-panel">
                <a href="#" className="auth-help-link">Need help?</a>

                <div className="auth-form-container">
                    <h2 className="auth-form-title">Create account</h2>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-input-group">
                            <label htmlFor="reg-email">Email</label>
                            <input
                                onChange={(e) => setEmail(e.target.value)}
                                value={email}
                                type="email"
                                id="reg-email"
                                name="email"
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="auth-input-group">
                            <label htmlFor="reg-password">Password</label>
                            <input
                                onChange={(e) => setPassword(e.target.value)}
                                value={password}
                                type="password"
                                id="reg-password"
                                name="password"
                                placeholder="Create a password"
                                required
                            />
                        </div>

                        <div className="auth-input-group">
                            <label htmlFor="reg-username">Full Name</label>
                            <input
                                onChange={(e) => setUsername(e.target.value)}
                                value={username}
                                type="text"
                                id="reg-username"
                                name="username"
                                placeholder="Enter your full name"
                                required
                            />
                        </div>

                        <div className="auth-checkbox-group">
                            <input
                                type="checkbox"
                                id="terms"
                                checked={acceptTerms}
                                onChange={(e) => setAcceptTerms(e.target.checked)}
                            />
                            <label htmlFor="terms">I accept the terms of the agreement</label>
                        </div>

                        <button
                            className="auth-submit-btn"
                            type="submit"
                            disabled={!acceptTerms}
                        >
                            Sign up
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default Register