import React, { useState } from "react";
import { updateContenedor } from "../api/contenedor.api.js";
import "./ContenedorEditModal.css";

export default function ContenedorEditModal({ contenedor, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        codigo: contenedor.codigo || "",
        nombreContenedor: contenedor.nombreContenedor || "",
        propietario: contenedor.propietario || "", // 👈 NUEVO
        fechaArribo: contenedor.fechaArribo ? new Date(contenedor.fechaArribo).toISOString().split('T')[0] : ""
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

        if (!formData.codigo.trim() || !formData.nombreContenedor.trim() || !formData.propietario.trim() || !formData.fechaArribo) { // 👈 MODIFICADO
            setError("Todos los campos son obligatorios");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await updateContenedor(contenedor.id, formData);

            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al actualizar el contenedor");
        } finally {
            setLoading(false);
        }
    };

    if (!contenedor) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Editar Contenedor</h2>
                    <button className="modal-close-btn" onClick={onClose}>
                        ✖
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div className="error-alert">
                                <p>{error}</p>
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="codigo" className="form-label">
                                Código <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="codigo"
                                name="codigo"
                                value={formData.codigo}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Ej: CONT-001"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="nombreContenedor" className="form-label">
                                Nombre del Contenedor <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="nombreContenedor"
                                name="nombreContenedor"
                                value={formData.nombreContenedor}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Ej: Contenedor Enero 2025"
                                required
                            />
                        </div>

                        {/* 👇 NUEVO CAMPO */}
                        <div className="form-group">
                            <label htmlFor="propietario" className="form-label">
                                Propietario <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="propietario"
                                name="propietario"
                                value={formData.propietario}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Ej: Juan Pérez"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="fechaArribo" className="form-label">
                                Fecha de Arribo <span className="required">*</span>
                            </label>
                            <input
                                type="date"
                                id="fechaArribo"
                                name="fechaArribo"
                                value={formData.fechaArribo}
                                onChange={handleChange}
                                className="form-input"
                                required
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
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