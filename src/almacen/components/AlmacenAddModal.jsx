import React, { useState } from "react";
import { createAlmacen } from "../api/getalalmacenes.api.js";
import "./AlmacenEditModal.css";

export default function AlmacenAddModal({ onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        nombre: "",
        nombreEncargado: "",
        ubicacion: "",
        descripcion: ""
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

            await createAlmacen({
                nombre: formData.nombre.trim(),
                nombreEncargado: formData.nombreEncargado.trim(),
                ubicacion: formData.ubicacion.trim() || null,
                descripcion: formData.descripcion.trim() || null
            });

            // Llamar al callback de éxito
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al crear el almacén");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="modal-header">
                    <h2 className="modal-title">Agregar Almacén</h2>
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
                            {loading ? "Guardando..." : "Crear Almacén"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}