import React, { useState, useEffect } from "react";
import { getMovimientosByAlmacen } from "../api/getMovimientos.api.js";
import "./MovimientosPage.css";

export default function MovimientosPage({ almacen, onVolver }) {
    const [movimientos, setMovimientos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMovimientos = async () => {
            try {
                setLoading(true);
                setError("");
                const data = await getMovimientosByAlmacen(almacen.id);
                setMovimientos(data || []);
            } catch (err) {
                console.error(err);
                setError(err.message || "No se pudieron cargar los movimientos");
            } finally {
                setLoading(false);
            }
        };

        if (almacen?.id) {
            fetchMovimientos();
        }
    }, [almacen]);

    const getTipoMovimientoBadge = (tipo) => {
        const tipos = {
            1: { label: "Entrada", class: "badge-entrada" },
            2: { label: "Salida", class: "badge-salida" },
            3: { label: "Ajuste", class: "badge-ajuste" }
        };
        return tipos[tipo] || { label: "Desconocido", class: "badge-default" };
    };

    const getOrigenLabel = (origen) => {
        const origenes = {
            1: "Venta",
            2: "Contenedor",
            3: "Merma",
            4: "Compra Productos"
        };
        return origenes[origen] || "Desconocido";
    };

    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="movimientos-page">
            {/* Header */}
            <div className="page-header-movimientos">
                <div className="header-content">
                    <button className="btn-back" onClick={onVolver}>
                        ← Volver
                    </button>
                    <div className="header-info">
                        <h1 className="page-title">Movimientos de {almacen.nombre}</h1>
                        <p className="page-subtitle">{almacen.ubicacion || "Sin ubicación"}</p>
                    </div>
                </div>
                <div className="header-stats">
                    <div className="stat-card">
                        <span className="stat-label">Total Movimientos</span>
                        <span className="stat-value">{movimientos.length}</span>
                    </div>
                </div>
            </div>

            {/* Contenido */}
            <div className="movimientos-content">
                {loading && (
                    <div className="loading-state">
                        <p>Cargando movimientos...</p>
                    </div>
                )}

                {error && (
                    <div className="error-state">
                        <p className="error-text">{error}</p>
                    </div>
                )}

                {!loading && !error && movimientos.length === 0 && (
                    <div className="empty-state">
                        <p>No hay movimientos registrados en este almacén</p>
                    </div>
                )}

                {!loading && !error && movimientos.length > 0 && (
                    <div className="table-container">
                        <table className="movimientos-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Producto</th>
                                    <th>Tipo</th>
                                    <th>Cantidad</th>
                                    <th className="text-right">Stock Anterior</th>
                                    <th className="text-right">Stock Posterior</th>
                                    <th>Origen</th>
                                    <th>Usuario</th>
                                </tr>
                            </thead>
                            <tbody>
                                {movimientos.map((mov) => {
                                    const tipoBadge = getTipoMovimientoBadge(mov.tipoMovimiento);
                                    return (
                                        <tr key={mov.id}>
                                            <td className="fecha-cell">
                                                {formatFecha(mov.fecha)}
                                            </td>
                                            <td>
                                                <strong className="producto-nombre">
                                                    {mov.productoNombre}
                                                </strong>
                                            </td>
                                            <td>
                                                <span className={`badge-tipo ${tipoBadge.class}`}>
                                                    {tipoBadge.label}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="cantidad-badge">
                                                    {mov.cantidad.toLocaleString('es-ES', {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2
                                                    })}
                                                </span>
                                            </td>
                                            <td className="text-right stock-cell">
                                                {mov.stockAnterior.toLocaleString('es-ES', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })}
                                            </td>
                                            <td className="text-right stock-cell">
                                                {mov.stockPosterior.toLocaleString('es-ES', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })}
                                            </td>
                                            <td>
                                                <span className="origen-badge">
                                                    {getOrigenLabel(mov.origen)}
                                                </span>
                                            </td>
                                            <td className="text-secondary">
                                                {mov.usuarioNombre}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}