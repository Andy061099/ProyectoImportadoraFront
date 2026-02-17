import React, { useState } from "react";
import { updateAlmacen } from "../api/updateAlmacen.api.js";
import "./AlmacenEditModal.css";

export default function AlmacenEditModal({ almacen, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        nombre: almacen.nombre || "",
        nombreEncargado: almacen.nombreEncargado || "",
        ubicacion: almacen.ubicacion || "",
        descripcion: almacen.descripcion || ""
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

        // Validación
        if (!formData.nombre.trim()) {
            setError("El nombre es obligatorio");
            return;
        }
        if (!formData.nombreEncargado.trim()) {
            setError("El nombre del encargado es obligatorio");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await updateAlmacen(almacen.id, formData);

            // Llamar al callback de éxito
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al actualizar el almacén");
        } finally {
            setLoading(false);
        }
    };

    if (!almacen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <h2 className="modal-title">Editar Almacén</h2>
                    <button className="modal-close-btn" onClick={onClose}>
                        ✖
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div className="error-alert">
                                <p>{error}</p>
                            </div>
                        )}

                        <div className="form-group">
                            <label htmlFor="nombre" className="form-label">
                                Nombre del Almacén <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="nombre"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Ej: Almacén Central"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="nombreEncargado" className="form-label">
                                Nombre del Encargado <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="nombreEncargado"
                                name="nombreEncargado"
                                value={formData.nombreEncargado}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Ej: Juan Pérez"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="ubicacion" className="form-label">
                                Ubicación
                            </label>
                            <input
                                type="text"
                                id="ubicacion"
                                name="ubicacion"
                                value={formData.ubicacion}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Ej: Calle 123, Ciudad"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="descripcion" className="form-label">
                                Descripción
                            </label>
                            <textarea
                                id="descripcion"
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                                className="form-textarea"
                                placeholder="Descripción del almacén..."
                                rows="3"
                            />
                        </div>
                    </div>

                    {/* Footer */}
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