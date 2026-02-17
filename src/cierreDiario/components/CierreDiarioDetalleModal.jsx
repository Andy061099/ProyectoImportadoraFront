// src/cierreDiario/components/CierreDiarioDetalleModal.jsx
import React, { useState, useEffect } from "react";
import { getCierreDiarioById } from "../api/cierreDiario.api.js";
import "./CierreDiarioDetalleModal.css";

export default function CierreDiarioDetalleModal({ cierreId, onClose }) {
    const [cierre, setCierre] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchDetalle();
    }, [cierreId]);

    const fetchDetalle = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getCierreDiarioById(cierreId);
            setCierre(data);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar el detalle");
        } finally {
            setLoading(false);
        }
    };

    const getTipoLabel = (tipo) => {
        return tipo === 1 ? "Ingreso" : "Gasto";
    };

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC", 4: "EUR" };
        return monedas[moneda] || "N/A";
    };

    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleString('es-ES');
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Detalle del Cierre Diario</h2>
                    <button className="modal-close-btn" onClick={onClose}>✖</button>
                </div>

                <div className="modal-body">
                    {loading && <p>Cargando detalle...</p>}
                    {error && <p className="error-text">{error}</p>}

                    {cierre && (
                        <>
                            <div className="cierre-resumen">
                                <div className="resumen-row">
                                    <div className="resumen-item">
                                        <label>Fecha Cerrada:</label>
                                        <strong>{formatFecha(cierre.fecha)}</strong>
                                    </div>
                                    <div className="resumen-item">
                                        <label>Almacén:</label>
                                        <strong>{cierre.almacenNombre}</strong>
                                    </div>
                                    <div className="resumen-item">
                                        <label>Usuario:</label>
                                        <strong>{cierre.usuarioNombre}</strong>
                                    </div>
                                </div>

                                {/* ✅ TOTALES CON INDICACIÓN USD */}
                                <div className="resumen-totales">
                                    <div className="total-item positivo">
                                        <label>Ingresos (USD):</label>
                                        <span>${cierre.totalIngresos.toFixed(2)}</span>
                                    </div>
                                    <div className="total-item negativo">
                                        <label>Gastos (USD):</label>
                                        <span>${cierre.totalGastos.toFixed(2)}</span>
                                    </div>
                                    <div className={`total-item ganancia ${cierre.gananciaNeta >= 0 ? 'positivo' : 'negativo'}`}>
                                        <label>Ganancia Neta (USD):</label>
                                        <span>${cierre.gananciaNeta.toFixed(2)}</span>
                                    </div>
                                    <div className="total-item">
                                        <label>Ventas:</label>
                                        <span>{cierre.cantidadVentas}</span>
                                    </div>
                                </div>

                                {/* ✅ NOTA INFORMATIVA */}
                                <div style={{
                                    marginTop: '15px',
                                    padding: '10px',
                                    backgroundColor: '#f0f8ff',
                                    borderRadius: '5px',
                                    fontSize: '0.9em',
                                    color: '#555'
                                }}>
                                    💱 Los totales están calculados en USD. Abajo se muestran los montos originales en su moneda declarada.
                                </div>
                            </div>

                            <h3>Registros Financieros ({cierre.registros.length})</h3>

                            <div className="table-container">
                                <table className="inventory-table">
                                    <thead>
                                        <tr>
                                            <th>Fecha</th>
                                            <th>Tipo</th>
                                            <th>Referencia</th>
                                            <th>Usuario</th>
                                            {/* ✅ INDICAR QUE ES MONTO ORIGINAL */}
                                            <th className="text-right">Monto Original</th>
                                            <th>Moneda</th>
                                            <th>Observaciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cierre.registros.map((registro) => (
                                            <tr key={registro.id}>
                                                <td>
                                                    <span className="fecha-text">
                                                        {formatFecha(registro.fecha)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`badge-tipo ${registro.tipo === 1 ? "ingreso" : "gasto"}`}>
                                                        {getTipoLabel(registro.tipo)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <strong>{registro.referenciaTipo}</strong>
                                                </td>
                                                <td>{registro.usuarioNombre}</td>
                                                <td className="text-right precio-cell">
                                                    {registro.monto.toFixed(2)}
                                                </td>
                                                <td>
                                                    <span className="moneda-badge">
                                                        {getMonedaLabel(registro.monedaDeclarada)}
                                                    </span>
                                                </td>
                                                <td>{registro.observaciones || "-"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>

                <div className="modal-footer">
                    <button className="btn-secondary" onClick={onClose}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}