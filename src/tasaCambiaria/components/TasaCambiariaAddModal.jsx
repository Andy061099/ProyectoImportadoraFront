// src/tasaCambiaria/components/TasaCambiariaAddModal.jsx
import React, { useState, useEffect } from "react";
import { createOrUpdateTasa, getTasaHoy } from "../../tasaCambiaria/api/tasacambiaria.api.js";
import "./TasaCambiariaAddModal.css";

export default function TasaCambiariaAddModal({ user, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        cup: "",
        mlc: "",
        euro: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [loadingTasaExistente, setLoadingTasaExistente] = useState(true);
    const [tasaExistente, setTasaExistente] = useState(null);

    useEffect(() => {
        verificarTasaDelDia();
    }, []);

    const verificarTasaDelDia = async () => {
        try {
            setLoadingTasaExistente(true);
            const tasa = await getTasaHoy();
            if (tasa) {
                setTasaExistente(tasa);
                setFormData({
                    cup: tasa.cup.toString(),
                    mlc: tasa.mlc.toString(),
                    euro: tasa.euro.toString()
                });
            }
        } catch (err) {
            // Si no existe tasa del día, no pasa nada, se puede crear una nueva
            console.log("No hay tasa del día registrada", err.message);
        } finally {
            setLoadingTasaExistente(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const cup = parseFloat(formData.cup);
        const mlc = parseFloat(formData.mlc);
        const euro = parseFloat(formData.euro);

        if (isNaN(cup) || cup <= 0) {
            setError("La tasa de CUP debe ser un número mayor a 0");
            return;
        }

        if (isNaN(mlc) || mlc <= 0) {
            setError("La tasa de MLC debe ser un número mayor a 0");
            return;
        }

        if (isNaN(euro) || euro <= 0) {
            setError("La tasa de EUR debe ser un número mayor a 0");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const dataToSend = {
                cup,
                mlc,
                euro
            };

            await createOrUpdateTasa(dataToSend, user.id);
            onSuccess();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al guardar la tasa cambiaria");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>
                        {tasaExistente
                            ? "📊 Actualizar Tasa de Cambio del Día"
                            : "📊 Registrar Tasa de Cambio del Día"
                        }
                    </h3>
                    <button className="modal-close" onClick={onClose}>
                        ✕
                    </button>
                </div>

                {loadingTasaExistente ? (
                    <div className="modal-loading">
                        <p>Verificando tasa existente...</p>
                    </div>
                ) : (
                    <>
                        {tasaExistente && (
                            <div className="info-alert">
                                <p>
                                    ⚠️ Ya existe una tasa registrada para hoy.
                                    Al guardar, se actualizará la tasa actual.
                                </p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="tasa-form">
                            {error && (
                                <div className="error-alert">
                                    <p>{error}</p>
                                </div>
                            )}

                            <div className="info-box">
                                <p>
                                    💡 <strong>Instrucciones:</strong> Ingrese la cantidad de cada moneda
                                    que equivale a <strong>1 USD</strong>
                                </p>
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    1 USD = <span className="required">*</span>
                                </label>
                                <div className="input-with-unit">
                                    <input
                                        type="number"
                                        name="cup"
                                        value={formData.cup}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        required
                                        className="form-input"
                                        placeholder="Ej: 330"
                                    />
                                    <span className="input-unit">CUP</span>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    1 USD = <span className="required">*</span>
                                </label>
                                <div className="input-with-unit">
                                    <input
                                        type="number"
                                        name="mlc"
                                        value={formData.mlc}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        required
                                        className="form-input"
                                        placeholder="Ej: 1.20"
                                    />
                                    <span className="input-unit">MLC</span>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    1 USD = <span className="required">*</span>
                                </label>
                                <div className="input-with-unit">
                                    <input
                                        type="number"
                                        name="euro"
                                        value={formData.euro}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        required
                                        className="form-input"
                                        placeholder="Ej: 0.95"
                                    />
                                    <span className="input-unit">EUR</span>
                                </div>
                            </div>

                            {/* Preview */}
                            {formData.cup && formData.mlc && formData.euro && (
                                <div className="preview-box">
                                    <h4>Vista Previa:</h4>
                                    <div className="preview-items">
                                        <div className="preview-item">
                                            <span className="preview-label">1 USD</span>
                                            <span className="preview-arrow">→</span>
                                            <span className="preview-value">{formData.cup} CUP</span>
                                        </div>
                                        <div className="preview-item">
                                            <span className="preview-label">1 USD</span>
                                            <span className="preview-arrow">→</span>
                                            <span className="preview-value">{formData.mlc} MLC</span>
                                        </div>
                                        <div className="preview-item">
                                            <span className="preview-label">1 USD</span>
                                            <span className="preview-arrow">→</span>
                                            <span className="preview-value">{formData.euro} EUR</span>
                                        </div>
                                    </div>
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
                                    {loading
                                        ? "Guardando..."
                                        : tasaExistente
                                            ? "Actualizar Tasa"
                                            : "Registrar Tasa"
                                    }
                                </button>
                            </div>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
}