// src/consignacion/components/ConsignacionMovimientoAddModal.jsx
import React, { useState, useEffect } from "react";
import { createConsignacionMovimiento } from "../api/consignacion.api.js";
import { getTasaHoy } from "../../tasacambiaria/api/tasacambiaria.api.js";
import "./ConsignacionMovimientoAddModal.css";

export default function ConsignacionMovimientoAddModal({ consignacion, user, onClose, onSuccess }) {
    const [tasaCambio, setTasaCambio] = useState(null);
    const [formData, setFormData] = useState({
        observaciones: "",
        pagos: [{ tipoMoneda: 2, cantidad: 0, transferencia: false }] // USD por defecto
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [loadingTasa, setLoadingTasa] = useState(false);

    useEffect(() => {
        fetchTasaDelDia();
    }, []);

    const fetchTasaDelDia = async () => {
        try {
            setLoadingTasa(true);
            const tasa = await getTasaHoy();
            setTasaCambio(tasa);
        } catch (err) {
            console.error(err);
            setError("⚠️ No hay tasa de cambio registrada para hoy.");
        } finally {
            setLoadingTasa(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAgregarPago = () => {
        setFormData(prev => ({
            ...prev,
            pagos: [...prev.pagos, { tipoMoneda: 2, cantidad: 0, transferencia: false }]
        }));
    };

    const handleEliminarPago = (index) => {
        setFormData(prev => ({
            ...prev,
            pagos: prev.pagos.filter((_, i) => i !== index)
        }));
    };

    const handlePagoChange = (index, field, value) => {
        setFormData(prev => {
            const newPagos = [...prev.pagos];
            newPagos[index][field] = field === "transferencia" ? value === "true" : value;
            return {
                ...prev,
                pagos: newPagos
            };
        });
    };

    const convertirAUsd = (cantidad, tipoMoneda) => {
        if (!tasaCambio) return 0;

        switch (parseInt(tipoMoneda)) {
            case 1: // CUP
                return cantidad / tasaCambio.cup;
            case 2: // USD
                return cantidad;
            case 3: // MLC
                return cantidad / tasaCambio.mlc;
            case 4: // EUR
                return cantidad / tasaCambio.euro;
            default:
                return cantidad;
        }
    };

    const calcularTotalEnUsd = () => {
        return formData.pagos.reduce((sum, pago) => {
            return sum + convertirAUsd(parseFloat(pago.cantidad) || 0, pago.tipoMoneda);
        }, 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!tasaCambio) {
            setError("⚠️ No hay tasa de cambio registrada para hoy.");
            return;
        }

        if (formData.pagos.length === 0) {
            setError("⚠️ Debe agregar al menos un pago");
            return;
        }

        for (let i = 0; i < formData.pagos.length; i++) {
            if (formData.pagos[i].cantidad <= 0) {
                setError(`⚠️ Pago ${i + 1}: La cantidad debe ser mayor a 0`);
                return;
            }
        }

        const totalEnUsd = calcularTotalEnUsd();

        if (totalEnUsd > consignacion.montoPendiente + 0.01) {
            setError(
                `❌ El total de pagos ($${totalEnUsd.toFixed(2)} USD) excede el monto pendiente ($${consignacion.montoPendiente.toFixed(2)} USD). ` +
                `Por favor, ajuste los montos para no superar lo que falta por pagar.`
            );
            return;
        }

        if (totalEnUsd <= 0) {
            setError("⚠️ El total del pago debe ser mayor a 0");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const dataToSend = {
                consignacionId: consignacion.id,
                observaciones: formData.observaciones.trim() || null,
                usuarioId: user.id,
                pagos: formData.pagos.map(p => ({
                    transferencia: p.transferencia,
                    tipoMoneda: parseInt(p.tipoMoneda),
                    cantidad: parseFloat(p.cantidad)
                }))
            };

            console.log("Datos a enviar:", dataToSend);

            await createConsignacionMovimiento(dataToSend);
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al registrar el pago");
        } finally {
            setLoading(false);
        }
    };

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC", 4: "EUR" };
        return monedas[moneda] || "";
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>💰 Registrar Pago de Consignación</h3>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    {/* Indicador de Tasa de Cambio */}
                    {loadingTasa ? (
                        <div className="tasa-indicator loading">Cargando tasa de cambio...</div>
                    ) : tasaCambio ? (
                        <div className="tasa-indicator success">
                            <h4>📊 Tasa de Cambio del Día:</h4>
                            <div className="tasa-values">
                                <span>1 USD = {tasaCambio.cup} CUP</span>
                                <span>1 USD = {tasaCambio.mlc} MLC</span>
                                {tasaCambio.euro > 0 && <span>1 USD = {tasaCambio.euro} EUR</span>}
                            </div>
                        </div>
                    ) : (
                        <div className="tasa-indicator error">
                            ⚠️ No hay tasa de cambio registrada para hoy
                        </div>
                    )}

                    {/* Info de Consignación */}
                    <div className="consignacion-info">
                        <div className="info-item">
                            <label>Monto Total:</label>
                            <span>${consignacion.montoTotal.toFixed(2)}</span>
                        </div>
                        <div className="info-item pendiente">
                            <label>Monto Pendiente:</label>
                            <span className="monto-destacado">${consignacion.montoPendiente.toFixed(2)}</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="consignacion-form">
                        {error && (
                            <div className="error-alert">
                                <p>{error}</p>
                            </div>
                        )}

                        {/* Observaciones */}
                        <div className="form-group">
                            <label className="form-label">Observaciones</label>
                            <textarea
                                name="observaciones"
                                value={formData.observaciones}
                                onChange={handleChange}
                                className="form-input"
                                rows="3"
                                placeholder="Observaciones sobre el pago (opcional)"
                            />
                        </div>

                        {/* Pagos */}
                        <div className="pagos-section">
                            <div className="pagos-header">
                                <label className="form-label">
                                    Pagos *
                                    <span className="hint-text"> (Puede pagar en múltiples monedas)</span>
                                </label>
                                <button
                                    type="button"
                                    className="btn-add-mini"
                                    onClick={handleAgregarPago}
                                    disabled={!tasaCambio}
                                >
                                    + Agregar Pago
                                </button>
                            </div>

                            {formData.pagos.map((pago, index) => {
                                const cantidadEnUsd = convertirAUsd(parseFloat(pago.cantidad) || 0, pago.tipoMoneda);

                                return (
                                    <div key={index} className="pago-row">
                                        <select
                                            value={pago.tipoMoneda}
                                            onChange={(e) => handlePagoChange(index, "tipoMoneda", e.target.value)}
                                            className="form-input form-input-small"
                                        >
                                            <option value="1">CUP</option>
                                            <option value="2">USD</option>
                                            <option value="3">MLC</option>
                                            <option value="4">EUR</option>
                                        </select>

                                        <input
                                            type="number"
                                            value={pago.cantidad}
                                            onChange={(e) => handlePagoChange(index, "cantidad", e.target.value)}
                                            step="0.01"
                                            min="0"
                                            required
                                            className="form-input form-input-small"
                                            placeholder="Cantidad"
                                        />

                                        <span className="moneda-label">
                                            {getMonedaLabel(parseInt(pago.tipoMoneda))}
                                        </span>

                                        <span className="conversion-label">
                                            ≈ ${cantidadEnUsd.toFixed(2)} USD
                                        </span>

                                        <select
                                            value={pago.transferencia}
                                            onChange={(e) => handlePagoChange(index, "transferencia", e.target.value)}
                                            className="form-input form-input-small"
                                        >
                                            <option value="false">Efectivo</option>
                                            <option value="true">Transferencia</option>
                                        </select>

                                        {formData.pagos.length > 1 && (
                                            <button
                                                type="button"
                                                className="btn-remove-mini"
                                                onClick={() => handleEliminarPago(index)}
                                            >
                                                ✖
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Total */}
                        {formData.pagos.length > 0 && (
                            <div className="total-pago">
                                <label>Total del Pago (USD):</label>
                                <span className="total-monto">${calcularTotalEnUsd().toFixed(2)}</span>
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
                                disabled={loading || !tasaCambio}
                            >
                                {loading ? "Registrando..." : "Registrar Pago"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}