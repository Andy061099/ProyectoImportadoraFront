import React, { useState } from "react";
import { updateUsuario } from "../api/usuario.api.js";
import "./UsuarioModal.css";

export default function UsuarioEditModal({ usuario, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        nombre: usuario.nombre || "",
        email: usuario.email || "",
        rol: usuario.rol || "Usuario"
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.nombre.trim()) {
            setError("El nombre es obligatorio");
            return;
        }

        if (!formData.email.trim()) {
            setError("El email es obligatorio");
            return;
        }

        if (!formData.rol.trim()) {
            setError("El rol es obligatorio");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await updateUsuario(usuario.id, formData);

            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al actualizar el usuario");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Editar Usuario</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-group">
                        <label htmlFor="nombre">Nombre *</label>
                        <input
                            type="text"
                            id="nombre"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            placeholder="Nombre completo del usuario"
                            disabled={loading}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email *</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="correo@ejemplo.com"
                            disabled={loading}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="rol">Rol *</label>
                        <select
                            id="rol"
                            name="rol"
                            value={formData.rol}
                            onChange={handleChange}
                            disabled={loading}
                            required
                        >
                            <option value="Usuario">Usuario</option>
                            <option value="Admin">Admin</option>
                            <option value="Contable">Contable</option>
                        </select>
                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading ? "Guardando..." : "Guardar Cambios"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}