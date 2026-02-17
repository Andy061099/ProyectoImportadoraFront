import React, { useState, useEffect } from "react";
import { crearOActualizarCierre } from "../api/cierreDiario.api.js";
import { getAlmacenes } from "../../almacen/api/getalalmacenes.api.js";
import "./CierreDiarioModal.css";

export default function CierreDiarioModal({ onClose, onSuccess }) {
    const [almacenes, setAlmacenes] = useState([]);
    const [formData, setFormData] = useState({
        fecha: new Date().toISOString().split('T')[0],
        almacenId: ""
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

        try {
            setLoading(true);
            setError("");

            const dataToSend = {
                fecha: new Date(formData.fecha).toISOString(),
                almacenId: formData.almacenId || null
            };

            const response = await crearOActualizarCierre(dataToSend);

            console.log("Respuesta del servidor:", response);

            if (response) {
                // ✅ MENSAJE MEJORADO mostrando los totales en USD
                const accion = response.actualizado ? "actualizado" : "creado";
                const mensaje = `Cierre diario ${accion} exitosamente\n\n` +
                    `💰 Ingresos: $${response.totalIngresos.toFixed(2)} USD\n` +
                    `💸 Gastos: $${response.totalGastos.toFixed(2)} USD\n` +
                    `📊 Ganancia Neta: $${response.gananciaNeta.toFixed(2)} USD\n\n` +
                    `Todos los montos han sido convertidos a USD usando la tasa del día.`;

                alert(mensaje);
                onSuccess();
                onClose();
            } else {
                throw new Error("No se recibió respuesta del servidor");
            }
        } catch (err) {
            console.error("Error completo:", err);
            setError(err.message || "Error al procesar el cierre");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Realizar Cierre Diario</h2>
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
                            <label className="form-label">
                                Fecha a cerrar <span className="required">*</span>
                            </label>
                            <input
                                type="date"
                                name="fecha"
                                value={formData.fecha}
                                onChange={handleChange}
                                required
                                className="form-input"
                            />
                            <small className="form-hint">
                                Si ya existe un cierre para esta fecha, se actualizará
                            </small>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Almacén</label>
                            <select
                                name="almacenId"
                                value={formData.almacenId}
                                onChange={handleChange}
                                className="form-input"
                            >
                                <option value="">Todos los almacenes</option>
                                {almacenes.map(almacen => (
                                    <option key={almacen.id} value={almacen.id}>
                                        {almacen.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* ✅ INFO BOX ACTUALIZADO */}
                        <div className="info-box">
                            <p>ℹ️ El cierre calculará automáticamente (en USD):</p>
                            <ul>
                                <li>Total de ingresos del día</li>
                                <li>Total de gastos del día</li>
                                <li>Ganancia neta</li>
                                <li>Cantidad de ventas realizadas</li>
                            </ul>
                            <p style={{ marginTop: '10px', fontSize: '0.9em', color: '#666' }}>
                                💱 Todos los montos se convertirán a USD usando la tasa de cambio del día
                            </p>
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
                            {loading ? "Procesando..." : "Realizar Cierre"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}