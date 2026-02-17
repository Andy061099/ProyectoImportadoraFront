// src/consignacion/components/ConsignacionPage.jsx
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import { getConsignacionByVenta } from "../api/consignacion.api.js";
import ConsignacionMovimientoAddModal from "./ConsignacionMovimientoAddModal.jsx";
import "./ConsignacionPage.css";

export default function ConsignacionPage({ venta, onVolver }) {
    const { user } = useContext(AuthContext);
    const [consignacion, setConsignacion] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mostrarAgregarModal, setMostrarAgregarModal] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        fetchConsignacion();
    }, [refreshKey]);

    const fetchConsignacion = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getConsignacionByVenta(venta.id);
            setConsignacion(data);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar consignación");
        } finally {
            setLoading(false);
        }
    };

    const handleAgregarMovimiento = () => {
        setMostrarAgregarModal(true);
    };

    const handleCerrarModal = () => {
        setMostrarAgregarModal(false);
    };

    const handleSuccessAgregar = () => {
        setRefreshKey(prev => prev + 1);
        setMostrarAgregarModal(false);
    };

    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC", 4: "EUR" };
        return monedas[moneda] || "N/A";
    };

    const getEstadoLabel = (estado) => {
        return estado === 2 ? "Cerrada" : "Abierta";
    };

    if (loading) {
        return (
            <div className="consignacion-page">
                <div className="page-header-with-back">
                    <button className="btn-back" onClick={onVolver}>
                        ← Volver a Ventas
                    </button>
                    <h2>Consignación</h2>
                </div>
                <div className="loading-state">
                    <p>Cargando consignación...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="consignacion-page">
                <div className="page-header-with-back">
                    <button className="btn-back" onClick={onVolver}>
                        ← Volver a Ventas
                    </button>
                    <h2>Consignación</h2>
                </div>
                <div className="error-state">
                    <p className="error-text">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="consignacion-page">
            <div className="page-header-with-back">
                <button className="btn-back" onClick={onVolver}>
                    ← Volver a Ventas
                </button>
                <h2>Consignación de Venta</h2>
            </div>

            {/* Información de la Venta */}
            <div className="venta-info-card">
                <h3>📋 Información de la Venta</h3>
                <div className="venta-info-grid">
                    <div className="info-item">
                        <label>Fecha:</label>
                        <span>{formatFecha(venta.fecha)}</span>
                    </div>
                    <div className="info-item">
                        <label>Cliente:</label>
                        <span>{venta.cliente || "Sin cliente"}</span>
                    </div>
                    <div className="info-item">
                        <label>Total Venta:</label>
                        <span className="monto-total">${venta.total.toFixed(2)}</span>
                    </div>
                    <div className="info-item">
                        <label>Total Pagado:</label>
                        <span className="monto-pagado">${venta.totalPagado.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Resumen de Consignación */}
            <div className="consignacion-resumen">
                <div className="resumen-item">
                    <label>Estado:</label>
                    <span className={`badge-estado ${consignacion.estado === 2 ? "cerrada" : "abierta"}`}>
                        {getEstadoLabel(consignacion.estado)}
                    </span>
                </div>
                <div className="resumen-item">
                    <label>Monto Total:</label>
                    <span className="monto">${consignacion.montoTotal.toFixed(2)}</span>
                </div>
                <div className="resumen-item pendiente">
                    <label>Monto Pendiente:</label>
                    <span className="monto">${consignacion.montoPendiente.toFixed(2)}</span>
                </div>
            </div>

            {/* Botón Agregar Pago */}
            {consignacion.estado === 1 && (
                <div className="section-header">
                    <h3>Movimientos de Pago</h3>
                    <button className="btn-primary" onClick={handleAgregarMovimiento}>
                        + Registrar Pago
                    </button>
                </div>
            )}

            {/* Lista de Movimientos */}
            <div className="movimientos-list">
                {consignacion.movimientos && consignacion.movimientos.length > 0 ? (
                    consignacion.movimientos.map((movimiento, index) => (
                        <div key={movimiento.id} className="movimiento-card">
                            <div className="movimiento-header">
                                <h4>Pago #{index + 1}</h4>
                                <span className="movimiento-fecha">{formatFecha(movimiento.fecha)}</span>
                            </div>

                            <div className="movimiento-info">
                                <div className="info-row">
                                    <label>Usuario:</label>
                                    <span>{movimiento.usuarioNombre}</span>
                                </div>
                                <div className="info-row">
                                    <label>Monto en USD:</label>
                                    <span className="monto-destacado">${movimiento.monto.toFixed(2)}</span>
                                </div>
                                {movimiento.observaciones && (
                                    <div className="info-row">
                                        <label>Observaciones:</label>
                                        <span>{movimiento.observaciones}</span>
                                    </div>
                                )}
                            </div>

                            {/* Desglose de Pagos */}
                            {movimiento.pagos && movimiento.pagos.length > 0 && (
                                <div className="pagos-desglose">
                                    <h5>Desglose de Pagos:</h5>
                                    <table className="pagos-table">
                                        <thead>
                                            <tr>
                                                <th>Moneda</th>
                                                <th>Cantidad</th>
                                                <th>Tasa</th>
                                                <th>En USD</th>
                                                <th>Tipo</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {movimiento.pagos.map((pago, pIndex) => (
                                                <tr key={pIndex}>
                                                    <td>
                                                        <span className="moneda-badge">
                                                            {getMonedaLabel(pago.tipoMoneda)}
                                                        </span>
                                                    </td>
                                                    <td>{pago.cantidad.toFixed(2)}</td>
                                                    <td>{pago.tasaCambio.toFixed(2)}</td>
                                                    <td className="monto-usd">${pago.cantidadEnUsd.toFixed(2)}</td>
                                                    <td>
                                                        <span className={`badge-tipo-pago ${pago.transferencia ? "transferencia" : "efectivo"}`}>
                                                            {pago.transferencia ? "Transferencia" : "Efectivo"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Monto Restante después de este pago */}
                            <div className="movimiento-footer">
                                <label>Monto restante después de este pago:</label>
                                <span className="monto-restante">
                                    ${(consignacion.montoTotal -
                                        consignacion.movimientos
                                            .slice(0, index + 1)
                                            .reduce((sum, m) => sum + m.monto, 0)
                                    ).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No hay movimientos de pago registrados</p>
                    </div>
                )}
            </div>

            {/* Modal para Agregar Movimiento */}
            {mostrarAgregarModal && (
                <ConsignacionMovimientoAddModal
                    consignacion={consignacion}
                    user={user}
                    onClose={handleCerrarModal}
                    onSuccess={handleSuccessAgregar}
                />
            )}
        </div>
    );
}