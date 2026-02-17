import React, { useState } from "react";
import { createContenedor } from "../api/contenedor.api.js";
import "./ContenedorEditModal.css";

export default function ContenedorAddModal({ onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        codigo: "",
        nombreContenedor: "",
        propietario: "", // 👈 NUEVO
        fechaArribo: "",
        costoCompraContenedor: "",
        moneda: 1,
        descripcion: "",
        transferencia: false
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

        const costoCompraContenedor = parseFloat(formData.costoCompraContenedor);
        const moneda = parseInt(formData.moneda);

        if (!formData.codigo.trim()) {
            setError("El código es requerido");
            return;
        }

        if (!formData.nombreContenedor.trim()) {
            setError("El nombre del contenedor es requerido");
            return;
        }

        if (!formData.propietario.trim()) { // 👈 NUEVO
            setError("El propietario es requerido");
            return;
        }

        if (!formData.fechaArribo) {
            setError("La fecha de arribo es requerida");
            return;
        }

        if (isNaN(costoCompraContenedor) || costoCompraContenedor < 0) {
            setError("El costo debe ser un número válido mayor o igual a 0");
            return;
        }

        if (isNaN(moneda)) {
            setError("Debe seleccionar una moneda válida");
            return;
        }

        try {
            setLoading(true);
            await createContenedor({
                codigo: formData.codigo.trim(),
                nombreContenedor: formData.nombreContenedor.trim(),
                propietario: formData.propietario.trim(), // 👈 NUEVO
                fechaArribo: formData.fechaArribo,
                costoCompraContenedor,
                moneda,
                descripcion: formData.descripcion.trim() || null,
                transferencia: formData.transferencia
            });
            onSuccess();
        } catch (err) {
            setError(err.message || "Error al crear el contenedor");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Agregar Contenedor</h2>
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
                            <label>Código *</label>
                            <input
                                type="text"
                                name="codigo"
                                value={formData.codigo}
                                onChange={handleChange}
                                placeholder="Ej: CONT-001"
                                required
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label>Nombre del Contenedor *</label>
                            <input
                                type="text"
                                name="nombreContenedor"
                                value={formData.nombreContenedor}
                                onChange={handleChange}
                                placeholder="Ej: Contenedor Productos Electrónicos"
                                required
                                className="form-input"
                            />
                        </div>

                        {/* 👇 NUEVO CAMPO */}
                        <div className="form-group">
                            <label>Propietario *</label>
                            <input
                                type="text"
                                name="propietario"
                                value={formData.propietario}
                                onChange={handleChange}
                                placeholder="Ej: Juan Pérez"
                                required
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label>Fecha de Arribo *</label>
                            <input
                                type="date"
                                name="fechaArribo"
                                value={formData.fechaArribo}
                                onChange={handleChange}
                                required
                                className="form-input"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Costo de Compra *</label>
                                <input
                                    type="number"
                                    name="costoCompraContenedor"
                                    value={formData.costoCompraContenedor}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0"
                                    required
                                    className="form-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>Moneda *</label>
                                <select
                                    name="moneda"
                                    value={formData.moneda}
                                    onChange={handleChange}
                                    required
                                    className="form-input"
                                >
                                    <option value="1">CUP - Peso Cubano</option>
                                    <option value="2">USD - Dólar</option>
                                    <option value="3">MLC - Moneda Libremente Convertible</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    name="transferencia"
                                    checked={formData.transferencia}
                                    onChange={handleChange}
                                    className="checkbox-input"
                                />
                                <span>¿Se pagó por transferencia?</span>
                            </label>
                        </div>

                        <div className="form-group">
                            <label>Descripción</label>
                            <textarea
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                                placeholder="Descripción opcional del contenedor"
                                rows="3"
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