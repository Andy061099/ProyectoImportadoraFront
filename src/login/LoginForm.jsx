// src/login/LoginForm.jsx
import { useState, useContext } from "react";
import { AuthContext } from "../auth/AuthContext.jsx";
import { loginApi } from "../api/auth.api.js";
import "./LoginForm.css"; // 🔹 importamos el CSS

export default function LoginForm() {
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState("admin@importadora.com");
    const [password, setPassword] = useState("admin");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const data = await loginApi(email, password);
            login(
                { id: data.id, nombre: data.nombre, email: data.email, rol: data.rol },
                data.accessToken
            );
        } catch (err) {
            setError("Usuario o contraseña incorrectos");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <form onSubmit={handleSubmit} className="login-form">
                <h2 className="login-title">Iniciar Sesión</h2>

                <input
                    className="login-input"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    className="login-input"
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {error && <p className="login-error">{error}</p>}

                <button className="login-button" type="submit" disabled={loading}>
                    {loading ? "Cargando..." : "Login"}
                </button>
            </form>
        </div>
    );
}
