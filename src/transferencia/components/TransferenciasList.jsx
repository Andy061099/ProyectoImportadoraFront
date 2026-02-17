import React, { useState, useEffect } from "react";
import { getTransferencias } from "../api/transferencia.api.js";
import "./Transferencias.css";

export default function TransferenciasList({ filtros, aplicarFiltros }) {
    const [transferencias, setTransferencias] = useState([]);
    const [totalesPorMoneda, setTotalesPorMoneda] = useState([]);
    const [totalesPorTipo, setTotalesPorTipo] = useState([]);
    const [totalGeneralUsd, setTotalGeneralUsd] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchTransferencias = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getTransferencias(filtros);

            setTransferencias(data.transferencias || []);
            setTotalesPorMoneda(data.totalesPorMoneda || []);
            setTotalesPorTipo(data.totalesPorTipo || []);
            setTotalGeneralUsd(data.totalGeneralUsd || 0);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar transferencias");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransferencias();
    }, [aplicarFiltros]);

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC", 4: "EUR" };
        return monedas[moneda] || "N/A";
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

    if (loading) {
        return <div className="loading-state"><p>Cargando transferencias...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    if (!transferencias || transferencias.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay transferencias registradas con los filtros seleccionados.</p>
            </div>
        );
    }

    return (
        <>
            {/* Resumen de Totales */}
            <div className="resumen-transferencias">
                <div className="resumen-card total-general">
                    <h3>Total General</h3>
                    <p className="monto-grande">${totalGeneralUsd.toLocaleString('es-ES', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    })} USD</p>
                </div>

                {totalesPorTipo.length > 0 && (
                    <div className="resumen-card">
                        <h3>Por Tipo de Operación</h3>
                        <div className="resumen-items">
                            {totalesPorTipo.map(tipo => (
                                <div key={tipo.tipo} className="resumen-item">
                                    <span className="resumen-label">{tipo.tipo}:</span>
                                    <span className="resumen-valor">
                                        {tipo.cantidad} ({tipo.totalUsd.toFixed(2)} USD)
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {totalesPorMoneda.length > 0 && (
                    <div className="resumen-card">
                        <h3>Por Moneda</h3>
                        <div className="resumen-items">
                            {totalesPorMoneda.map(moneda => (
                                <div key={moneda.moneda} className="resumen-item">
                                    <span className="resumen-label">{getMonedaLabel(moneda.moneda)}:</span>
                                    <span className="resumen-valor">
                                        {moneda.total.toFixed(2)} (${moneda.totalUsd.toFixed(2)} USD)
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Tabla de Transferencias */}
            <div className="table-container">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Referencia</th>
                            <th>Usuario</th>
                            <th>Moneda</th>
                            <th className="text-right">Monto Original</th>
                            <th className="text-right">Tasa</th>
                            <th className="text-right">Monto USD</th>
                            <th>Observaciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transferencias.map((trans) => (
                            <tr key={trans.id}>
                                <td>
                                    <span className="fecha-text">
                                        {formatFecha(trans.fecha)}
                                    </span>
                                </td>
                                <td>
                                    <span className={`badge-tipo-operacion ${trans.tipoOperacion.toLowerCase().replace(/\s+/g, '-')}`}>
                                        {trans.tipoOperacion}
                                    </span>
                                </td>
                                <td>
                                    <span className="referencia-text">
                                        {trans.referencia}
                                    </span>
                                </td>
                                <td>
                                    <span className="usuario-nombre">
                                        {trans.usuarioNombre}
                                    </span>
                                </td>
                                <td>
                                    <span className="moneda-badge">
                                        {getMonedaLabel(trans.tipoMoneda)}
                                    </span>
                                </td>
                                <td className="text-right precio-cell">
                                    {trans.cantidad.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </td>
                                <td className="text-right">
                                    {trans.tasaCambio.toFixed(2)}
                                </td>
                                <td className="text-right precio-cell destacado">
                                    ${trans.cantidadEnUsd.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </td>
                                <td>
                                    <span className="observaciones-text">
                                        {trans.observaciones || "-"}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}