import React, { useState, useEffect } from "react";
import { createMerma } from "../api/merma.api.js";
import "./MermaModal.css";

export default function MermaModal({ almacen, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        almacenId: almacen.id,
        productoId: "",
        cantidad: "",
        motivo: "",
        usuarioId: ""
    });

    const [productos, setProductos] = useState([]);
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        // Obtener usuario del localStorage
        const userData = localStorage.getItem("user");
        if (userData) {
            const user = JSON.parse(userData);
            setFormData(prev => ({ ...prev, usuarioId: user.id }));
        }

        // Cargar productos del almacén
        fetchProductosAlmacen();
    }, [almacen.id]);

    const fetchProductosAlmacen = async () => {
        try {
            const response = await fetch(
                // 👇 CAMBIO: De "Inventario" a "InventarioProducto"
                `${import.meta.env.VITE_API_URL}/InventarioProducto/productos/almacen/${almacen.id}`,
                {
                    headers: {
                        "Authorization": `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            // 👇 MEJORADO: Manejo de errores HTTP
            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                setProductos(result.data || []);
            } else {
                setError(result.message || "Error al cargar productos");
            }
        } catch (err) {
            console.error("Error al cargar productos:", err);
            setError("Error al cargar los productos del almacén");
        }
    };

    const handleProductoChange = (e) => {
        const productoId = e.target.value;
        setFormData(prev => ({ ...prev, productoId }));

        const producto = productos.find(p => p.productoId === productoId);
        setProductoSeleccionado(producto);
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
        setLoading(true);
        setError("");

        try {
            // Validaciones
            if (!formData.productoId) {
                throw new Error("Debe seleccionar un producto");
            }

            if (!formData.cantidad || parseFloat(formData.cantidad) <= 0) {
                throw new Error("La cantidad debe ser mayor a 0");
            }

            if (productoSeleccionado && parseFloat(formData.cantidad) > productoSeleccionado.stockActual) {
                throw new Error(`La cantidad supera el stock disponible (${productoSeleccionado.stockActual})`);
            }

            if (!formData.motivo.trim()) {
                throw new Error("El motivo es obligatorio");
            }

            if (!formData.usuarioId) {
                throw new Error("Usuario no identificado. Por favor, inicie sesión nuevamente");
            }

            // Preparar datos para enviar
            const dataToSend = {
                almacenId: formData.almacenId,
                productoId: formData.productoId,
                cantidad: parseFloat(formData.cantidad),
                motivo: formData.motivo.trim(),
                usuarioId: formData.usuarioId
            };

            await createMerma(dataToSend);
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al registrar la merma");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Registrar Merma - {almacen.nombre}</h2>
                    <button className="close-button" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="productoId">Producto *</label>
                        <select
                            id="productoId"
                            name="productoId"
                            value={formData.productoId}
                            onChange={handleProductoChange}
                            required
                        >
                            <option value="">-- Seleccione un producto --</option>
                            {productos.map(producto => (
                                <option key={producto.productoId} value={producto.productoId}>
                                    {producto.nombreProducto} - Stock: {producto.stockActual}
                                </option>
                            ))}
                        </select>
                    </div>

                    {productoSeleccionado && (
                        <div className="info-box">
                            <p><strong>Stock disponible:</strong> {productoSeleccionado.stockActual}</p>
                            <p><strong>Costo unitario:</strong> ${productoSeleccionado.costoUnitario?.toFixed(2) || 'N/A'}</p>
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="cantidad">Cantidad *</label>
                        <input
                            type="number"
                            id="cantidad"
                            name="cantidad"
                            value={formData.cantidad}
                            onChange={handleChange}
                            step="0.01"
                            min="0.01"
                            max={productoSeleccionado?.stockActual || 999999}
                            placeholder="0.00"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="motivo">Motivo *</label>
                        <textarea
                            id="motivo"
                            name="motivo"
                            value={formData.motivo}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Describa el motivo de la merma..."
                            required
                        />
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn-cancel"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn-submit"
                            disabled={loading}
                        >
                            {loading ? "Registrando..." : "Registrar Merma"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}