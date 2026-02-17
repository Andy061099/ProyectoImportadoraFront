// src/cierreDiario/components/CierreDiarioList.jsx
import React, { useState, useEffect } from "react";
import { getCierresDiarios } from "../api/cierreDiario.api.js";
import "./CierreDiarioList.css";

export default function CierreDiarioList({ filtros, aplicarFiltros, onVerDetalle }) {
    const [cierres, setCierres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchCierres = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getCierresDiarios(filtros);
            setCierres(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar cierres diarios");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCierres();
    }, [aplicarFiltros]);

    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    };

    const formatFechaHora = (fecha) => {
        return new Date(fecha).toLocaleString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return <div className="loading-state"><p>Cargando cierres diarios...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    if (!cierres || cierres.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay cierres diarios disponibles con los filtros seleccionados.</p>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>Fecha Cerrada</th>
                        <th>Fecha Cierre</th>
                        <th>Almacén</th>
                        <th>Usuario</th>
                        {/* ✅ HEADERS ACTUALIZADOS para indicar USD */}
                        <th className="text-right">Ingresos (USD)</th>
                        <th className="text-right">Gastos (USD)</th>
                        <th className="text-right">Ganancia Neta (USD)</th>
                        <th className="text-center">Ventas</th>
                        <th className="text-center">Registros</th>
                        <th className="text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {cierres.map((cierre) => (
                        <tr key={cierre.id}>
                            <td>
                                <strong>{formatFecha(cierre.fecha)}</strong>
                            </td>
                            <td>
                                <span className="fecha-text">
                                    {formatFechaHora(cierre.fechaCierre)}
                                </span>
                            </td>
                            <td>
                                <span className="almacen-nombre">
                                    {cierre.almacenNombre}
                                </span>
                            </td>
                            <td>
                                <span className="usuario-nombre">
                                    {cierre.usuarioNombre}
                                </span>
                            </td>
                            <td className="text-right precio-cell positivo">
                                ${cierre.totalIngresos.toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </td>
                            <td className="text-right precio-cell negativo">
                                ${cierre.totalGastos.toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </td>
                            <td className={`text-right precio-cell ${cierre.gananciaNeta >= 0 ? 'positivo' : 'negativo'}`}>
                                <strong>
                                    ${cierre.gananciaNeta.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </strong>
                            </td>
                            <td className="text-center">
                                <span className="badge-info">
                                    {cierre.cantidadVentas}
                                </span>
                            </td>
                            <td className="text-center">
                                <span className="badge-info">
                                    {cierre.cantidadRegistros}
                                </span>
                            </td>
                            <td className="text-center">
                                <button
                                    className="btn-action"
                                    onClick={() => onVerDetalle(cierre)}
                                    title="Ver detalle"
                                >
                                    📋 Ver Registros
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}