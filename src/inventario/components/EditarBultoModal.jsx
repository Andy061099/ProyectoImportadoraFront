import React, { useState } from "react";
import { updateInventarioProducto } from "../api/inventario.api.js";
import "./EditarBultoModal.css";

export default function EditarBultoModal({ producto, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        esBulto: producto.esBulto || false,
        cantProductosPorBulto: producto.cantProductosPorBulto || 0
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Calcular cantidad de bultos en tiempo real
    const cantidadDeBultos = formData.esBulto && formData.cantProductosPorBulto > 0
        ? (producto.stockActual / formData.cantProductosPorBulto).toFixed(2)
        : 0;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === "checkbox") {
            setFormData(prev => ({
                ...prev,
                [name]: checked,
                // Si desmarca "Es Bulto", resetear cantidad
                ...(name === "esBulto" && !checked && { cantProductosPorBulto: 0 })
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: parseFloat(value) || 0
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validaciones
        if (formData.esBulto && formData.cantProductosPorBulto <= 0) {
            setError("La cantidad de productos por bulto debe ser mayor a 0");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await updateInventarioProducto(producto.id, {
                esBulto: formData.esBulto,
                cantProductosPorBulto: formData.esBulto ? parseInt(formData.cantProductosPorBulto) : 0
            });

            onSuccess();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al actualizar el producto");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content-bulto" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>⚙️ Configurar Bultos</h3>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div className="error-alert">
                                <p>{error}</p>
                            </div>
                        )}

                        {/* Info del producto */}
                        <div className="producto-info-section">
                            <h4>{producto.nombreProducto}</h4>
                            <p className="text-muted">Código: {producto.codigo}</p>
                            <p className="stock-actual">
                                Stock actual: <strong>{producto.stockActual.toFixed(2)}</strong> unidades
                            </p>
                        </div>

                        {/* Formulario */}
                        <div className="form-section">
                            <div className="form-group-checkbox">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="esBulto"
                                        checked={formData.esBulto}
                                        onChange={handleChange}
                                    />
                                    <span>Este producto se vende por bultos</span>
                                </label>
                            </div>

                            {formData.esBulto && (
                                <div className="form-group">
                                    <label className="form-label">
                                        Cantidad de productos por bulto *
                                    </label>
                                    <input
                                        type="number"
                                        name="cantProductosPorBulto"
                                        value={formData.cantProductosPorBulto}
                                        onChange={handleChange}
                                        min="1"
                                        step="1"
                                        required
                                        className="form-input"
                                        placeholder="Ej: 20"
                                    />
                                    <small className="form-hint">
                                        Número de unidades que contiene cada bulto
                                    </small>
                                </div>
                            )}

                            {/* Resultado calculado */}
                            {formData.esBulto && formData.cantProductosPorBulto > 0 && (
                                <div className="resultado-calculo">
                                    <div className="calculo-item">
                                        <span className="calculo-label">Stock actual:</span>
                                        <span className="calculo-value">
                                            {producto.stockActual.toFixed(2)} unidades
                                        </span>
                                    </div>
                                    <div className="calculo-item">
                                        <span className="calculo-label">Unidades por bulto:</span>
                                        <span className="calculo-value">
                                            {formData.cantProductosPorBulto}
                                        </span>
                                    </div>
                                    <div className="calculo-item destacado">
                                        <span className="calculo-label">📦 Bultos disponibles:</span>
                                        <span className="calculo-value-grande">
                                            {cantidadDeBultos}
                                        </span>
                                    </div>
                                </div>
                            )}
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
                            {loading ? "Guardando..." : "Guardar"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}