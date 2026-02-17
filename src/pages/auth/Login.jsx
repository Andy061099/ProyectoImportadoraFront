import { useState, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext";
import { loginApi } from "../../api/auth.api";

export const Login = () => {
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await loginApi(email, password);
            login({ Id: data.id, Nombre: data.nombre, Email: data.email, Rol: data.rol }, data.accessToken);
        } catch (err) {
            setError(err.message || "Error al iniciar sesión");
        }
    };

    return (
        <div style={{ maxWidth: 400, margin: "50px auto" }}>
            <h2>Login</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ width: "100%", padding: 8, marginBottom: 10 }}
                />
                <input
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ width: "100%", padding: 8, marginBottom: 10 }}
                />
                <button type="submit" style={{ width: "100%", padding: 10 }}>
                    Iniciar sesión
                </button>
            </form>
            {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
    );
};
