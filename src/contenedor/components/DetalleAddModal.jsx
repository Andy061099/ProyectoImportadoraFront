import React, { useState, useEffect } from "react";
import { createDetalle } from "../api/detalles.api.js";
import { getProductos } from "../../producto/api/producto.api.js";
import "./DetallesModal.css";

export default function DetalleAddModal({ contenedor, onClose, onSuccess }) {
    const [productos, setProductos] = useState([]);
    const [formData, setFormData] = useState({
        contenedorId: contenedor.id,
        productoId: "",
        cantidadRecibida: "",
        esBulto: false, // 👈 RENOMBRADO
        cantProductosPorBulto: "", // 👈 RENOMBRADO
        cantidadMerma: "",
        costoUnitario: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProductos();
    }, []);

    const fetchProductos = async () => {
        try {
            const data = await getProductos();
            setProductos(data || []);
        } catch (err) {
            console.error(err);
            setError("Error al cargar productos");
        }
    };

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

        const cantidadRecibida = parseFloat(formData.cantidadRecibida);
        const cantidadMerma = formData.cantidadMerma ? parseFloat(formData.cantidadMerma) : 0;
        const cantProductosPorBulto = formData.cantProductosPorBulto ? parseFloat(formData.cantProductosPorBulto) : 0;
        const costoUnitario = parseFloat(formData.costoUnitario);

        if (!formData.productoId) {
            setError("Debe seleccionar un producto");
            return;
        }

        if (isNaN(cantidadRecibida) || cantidadRecibida <= 0) {
            setError("La cantidad recibida debe ser mayor que 0");
            return;
        }

        if (formData.esBulto && (isNaN(cantProductosPorBulto) || cantProductosPorBulto <= 0)) {
            setError("La cantidad de productos por bulto debe ser mayor que 0");
            return;
        }

        if (cantidadMerma < 0) {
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
            await createDetalle({
                contenedorId: formData.contenedorId,
                productoId: formData.productoId,
                cantidadRecibida,
                esBulto: formData.esBulto, // 👈 RENOMBRADO
                cantProductosPorBulto: formData.esBulto ? cantProductosPorBulto : 0, // 👈 RENOMBRADO
                cantidadMerma,
                costoUnitario
            });
            onSuccess();
        } catch (err) {
            setError(err.message || "Error al crear el detalle");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Agregar Detalle</h2>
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
                            <label>Contenedor</label>
                            <input
                                type="text"
                                value={`${contenedor.codigo} - ${contenedor.nombreContenedor}`}
                                disabled
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label>Producto *</label>
                            <select
                                name="productoId"
                                value={formData.productoId}
                                onChange={handleChange}
                                required
                                className="form-input"
                            >
                                <option value="">Seleccione un producto</option>
                                {productos.map(producto => (
                                    <option key={producto.id} value={producto.id}>
                                        {producto.nombre}
                                    </option>
                                ))}
                            </select>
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
                                    min="0.01"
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
                                    name="esBulto"
                                    checked={formData.esBulto}
                                    onChange={handleChange}
                                />
                                <span>¿Es Bulto?</span>
                            </label>
                        </div>

                        {formData.esBulto && (
                            <div className="form-group">
                                <label>Cantidad de Productos por Bulto *</label>
                                <input
                                    type="number"
                                    name="cantProductosPorBulto"
                                    value={formData.cantProductosPorBulto}
                                    onChange={handleChange}
                                    step="0.01"
                                    min="0.01"
                                    required={formData.esBulto}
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