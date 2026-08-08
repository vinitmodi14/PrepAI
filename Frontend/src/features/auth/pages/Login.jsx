import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const Login = () => {

    const { loading, handleLogin } = useAuth()
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        const result = await handleLogin({ email, password })
        if (result) navigate('/')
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

                    <h1 className="auth-left-title">Welcome<br />Back</h1>
                    <p className="auth-left-subtitle">Don't have an account yet?</p>

                    <Link to="/register" className="auth-switch-btn">
                        Sign up
                    </Link>
                </div>
            </div>

            {/* ── Right Panel ────────────────────────────────── */}
            <div className="auth-right-panel">
                <a href="#" className="auth-help-link">Need help?</a>

                <div className="auth-form-container">
                    <h2 className="auth-form-title">Sign in</h2>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="auth-input-group">
                            <label htmlFor="login-email">Email</label>
                            <input
                                onChange={(e) => setEmail(e.target.value)}
                                value={email}
                                type="email"
                                id="login-email"
                                name="email"
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="auth-input-group">
                            <label htmlFor="login-password">Password</label>
                            <input
                                onChange={(e) => setPassword(e.target.value)}
                                value={password}
                                type="password"
                                id="login-password"
                                name="password"
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        <button
                            className="auth-submit-btn"
                            type="submit"
                        >
                            Sign in
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default Login