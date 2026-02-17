import React, { useState } from "react";
import { updateDetalle } from "../api/detalles.api.js";
import "./DetallesModal.css";

export default function DetalleEditModal({ detalle, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        contenedorId: detalle.contenedorId,
        productoId: detalle.productoId,
        cantidadRecibida: detalle.cantidadRecibida,
        packa: detalle.packa,
        cantProductosPorPacka: detalle.cantProductosPorPacka,
        cantidadMerma: detalle.cantidadMerma,
        costoUnitario: detalle.costoUnitario
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        // Convertir a números
        const cantidadRecibida = parseFloat(formData.cantidadRecibida);
        const cantidadMerma = parseFloat(formData.cantidadMerma);
        const cantProductosPorPacka = parseFloat(formData.cantProductosPorPacka);
        const costoUnitario = parseFloat(formData.costoUnitario);

        if (isNaN(cantidadRecibida) || cantidadRecibida <= 0) {
            setError("La cantidad recibida debe ser mayor que 0");
            return;
        }

        if (formData.packa && (isNaN(cantProductosPorPacka) || cantProductosPorPacka <= 0)) {
            setError("La cantidad de productos por packa debe ser mayor que 0");
            return;
        }

        if (isNaN(cantidadMerma) || cantidadMerma < 0) {
            setError("La merma no puede ser negativa");
            return;
        }

        if (cantidadMerma > cantidadRecibida) {
            setError("La merma no puede ser mayor a la cantidad recibida");
            return;
        }

        if (isNaN(costoUnitario) || costoUnitario < 0) {
            setError("El costo unitario no puede ser negativo");
            return;
        }

        try {
            setLoading(true);
            // Enviar los datos con valores numéricos
            await updateDetalle(detalle.id, {
                ...formData,
                cantidadRecibida,
                cantidadMerma,
                cantProductosPorPacka,
                costoUnitario
            });
            onSuccess();
        } catch (err) {
            setError(err.message || "Error al actualizar el detalle");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Editar Detalle</h2>
                    <button className="modal-close-btn" onClick={onClose}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div className="error-alert">
                                <p>{error}</p>
                            </div>
                        )}

                        <div className="form-group">
                            <label>Producto</label>
                            <input
                                type="text"
                                value={detalle.nombreProducto}
                                disabled
                                className="form-input"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Cantidad Recibida *</label>
                                <input
                                    type="number"
                                    name="cantidadRecibida"
                                    value={formData.cantidadRecibida}
                                    onChange={handleChange}
                                    step="0.01"
                                    required
                                    className="form-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>Merma</label>
                                <input
                                    type="number"
                                    name="cantidadMerma"
                                    value={formData.cantidadMerma}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0"
                                    className="form-input"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    name="packa"
                                    checked={formData.packa}
                                    onChange={handleChange}
                                />
                                <span>¿Es Packa?</span>
                            </label>
                        </div>

                        {formData.packa && (
                            <div className="form-group">
                                <label>Cantidad de Productos por Packa *</label>
                                <input
                                    type="number"
                                    name="cantProductosPorPacka"
                                    value={formData.cantProductosPorPacka}
                                    onChange={handleChange}
                                    step="0.01"
                                    required={formData.packa}
                                    className="form-input"
                                />
                            </div>
                        )}

                        <div className="form-group">
                            <label>Costo Unitario *</label>
                            <input
                                type="number"
                                name="costoUnitario"
                                value={formData.costoUnitario}
                                onChange={handleChange}
                                step="0.01"
                                min="0"
                                required
                                className="form-input"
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
                            {loading ? "Guardando..." : "Guardar"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}