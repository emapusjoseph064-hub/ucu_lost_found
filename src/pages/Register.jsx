
import { useState } from "react";
import api from "../api";

function Register({ goToLogin }) {
    const [form, setForm] = useState({
        full_name: "",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage("");
        setSuccess(false);

        try {
            const response = await api.post(
                "/auth/register",
                form
            );

            setMessage(response.data.message);
            setSuccess(true);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Registration failed."
            );
        }
    };

    return (
        <div className="auth-container">
            <form className="auth-card" onSubmit={handleRegister}>
                <h1>Create Account</h1>
                <p>Join the UCU Lost and Found community.</p>

                <label>Full Name</label>
                <input
                    name="full_name"
                    placeholder="Enter your full name"
                    value={form.full_name}
                    onChange={handleChange}
                    required
                />

                <label>Email Address</label>
                <input
                    name="email"
                    type="email"
                    placeholder="Enter email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>Password</label>
                <input
                    name="password"
                    type="password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    minLength="8"
                    required
                />

                {message && (
                    <p className={success ? "success-message" : "error-message"}>
                        {message}
                    </p>
                )}

                <button type="submit">
                    Register
                </button>

                <p>
                    Already registered?
                    <button
                        type="button"
                        className="link-button"
                        onClick={goToLogin}
                    >
                        Login
                    </button>
                </p>
            </form>
        </div>
    );
}

export default Register;

