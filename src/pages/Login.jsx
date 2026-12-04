
import { useState } from "react";
import api from "../api";

function Login({ onLogin, goToRegister }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            onLogin(response.data);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Login failed. Check your connection."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleLogin}>
                <h1>UCU Lost and Found</h1>
                <p>Welcome back. Log in to continue.</p>

                <label>Email Address</label>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <label>Password</label>
                <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />

                {message && (
                    <p className="error-message">{message}</p>
                )}

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

                <p>
                    Don't have an account?
                    <button
                        type="button"
                        className="link-button"
                        onClick={goToRegister}
                    >
                        Register here
                    </button>
                </p>
            </form>
        </div>
    );
}

export default Login;

