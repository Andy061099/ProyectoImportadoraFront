import React, { useState, useEffect } from "react";
import { createDistribucion } from "../api/distribuciones.api.js";
import { getAlmacenes } from "../../almacen/api/getalalmacenes.api.js";
import "./DetallesModal.css";

export default function DistribucionAddModal({ detalle, onClose, onSuccess }) {
    const [almacenes, setAlmacenes] = useState([]);
    const [formData, setFormData] = useState({
        origenId: detalle.id,
        productoId: detalle.productoId,
        almacenId: "",
        cantidad: 0
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchAlmacenes();
    }, []);

    const fetchAlmacenes = async () => {
        try {
            const data = await getAlmacenes();
            setAlmacenes(data || []);
        } catch (err) {
            console.error(err);
            setError("Error al cargar almacenes");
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
        setError("");

        const cantidad = parseFloat(formData.cantidad);

        if (!formData.almacenId) {
            setError("Debe seleccionar un almacén");
            return;
        }

        if (isNaN(cantidad) || cantidad <= 0) {
            setError("La cantidad debe ser mayor que 0");
            return;
        }

        if (cantidad > detalle.cantidadActual) {
            setError(`La cantidad no puede ser mayor a la cantidad actual (${detalle.cantidadActual})`);
            return;
        }

        try {
            setLoading(true);
            await createDistribucion({
                ...formData,
                cantidad
            });
            onSuccess();
        } catch (err) {
            setError(err.message || "Error al crear la distribución");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Crear Distribución</h2>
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

                        <div className="form-group">
                            <label>Cantidad Actual Disponible</label>
                            <input
                                type="text"
                                value={detalle.cantidadActual.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                disabled
                                className="form-input"
                            />
                        </div>

                        <div className="form-group">
                            <label>Almacén Destino *</label>
                            <select
                                name="almacenId"
                                value={formData.almacenId}
                                onChange={handleChange}
                                required
                                className="form-input"
                            >
                                <option value="">Seleccione un almacén</option>
                                {almacenes.map(almacen => (
                                    <option key={almacen.id} value={almacen.id}>
                                        {almacen.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Cantidad a Distribuir *</label>
                            <input
                                type="number"
                                name="cantidad"
                                value={formData.cantidad}
                                onChange={handleChange}
                                step="0.01"
                                min="0.01"
                                max={detalle.cantidadActual}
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
                            {loading ? "Guardando..." : "Distribuir"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}