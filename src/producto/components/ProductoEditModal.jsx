import React, { useState, useEffect } from "react";
import { updateProducto } from "../api/producto.api.js";
import "./ProductoModal.css";

export default function ProductoEditModal({ producto, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        codigo: "",
        nombre: "",
        descripcion: "",
        unidadMedida: "",
        costoUnitario: "",
        precioMinorista: "",
        precioMayorista: "",
        monedaDeEntrada: 1
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (producto) {
            setFormData({
                codigo: producto.codigo || "",
                nombre: producto.nombre || "",
                descripcion: producto.descripcion || "",
                unidadMedida: producto.unidadMedida || "",
                costoUnitario: producto.costoUnitario || "",
                precioMinorista: producto.precioMinorista || "",
                precioMayorista: producto.precioMayorista || "",
                monedaDeEntrada: producto.monedaDeEntrada || 1
            });
        }
    }, [producto]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.codigo.trim() || !formData.nombre.trim() || !formData.unidadMedida.trim()) {
            setError("Código, nombre y unidad de medida son obligatorios");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await updateProducto(producto.id, {
                codigo: formData.codigo.trim(),
                nombre: formData.nombre.trim(),
                descripcion: formData.descripcion.trim() || null,
                unidadMedida: formData.unidadMedida.trim(),
                costoUnitario: parseFloat(formData.costoUnitario) || 0,
                precioMinorista: parseFloat(formData.precioMinorista) || 0,
                precioMayorista: parseFloat(formData.precioMayorista) || 0,
                monedaDeEntrada: parseInt(formData.monedaDeEntrada)
            });

            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al actualizar el producto");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Editar Producto</h2>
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

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">
                                    Código <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="codigo"
                                    value={formData.codigo}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Ej: PROD-001"
                                    required
                                />
                            </div>

                            <div className="form-group flex-2">
                                <label className="form-label">
                                    Nombre <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Nombre del producto"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Descripción</label>
                            <textarea
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                                className="form-textarea"
                                placeholder="Descripción del producto..."
                                rows="2"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">
                                    Unidad de Medida <span className="required">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="unidadMedida"
                                    value={formData.unidadMedida}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="Ej: Unidad, Kg, Litro"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Moneda</label>
                                <select
                                    name="monedaDeEntrada"
                                    value={formData.monedaDeEntrada}
                                    onChange={handleChange}
                                    className="form-input"
                                >
                                    <option value="1">CUP</option>
                                    <option value="2">USD</option>
                                    <option value="3">MLC</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Costo Unitario</label>
                                <input
                                    type="number"
                                    name="costoUnitario"
                                    value={formData.costoUnitario}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Precio Minorista</label>
                                <input
                                    type="number"
                                    name="precioMinorista"
                                    value={formData.precioMinorista}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Precio Mayorista</label>
                                <input
                                    type="number"
                                    name="precioMayorista"
                                    value={formData.precioMayorista}
                                    onChange={handleChange}
                                    className="form-input"
                                    placeholder="0.00"
                                    step="0.01"
                                    min="0"
                                />
                            </div>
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
                            {loading ? "Guardando..." : "Actualizar Producto"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}