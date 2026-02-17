import React, { useState, useEffect } from "react";
import { getAllMovimientos } from "../api/getMovimientos.api.js";
import "./MovimientosGlobales.css";

export default function MovimientosGlobales() {
    const [movimientos, setMovimientos] = useState([]);
    const [movimientosFiltrados, setMovimientosFiltrados] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filtros
    const [filtroAlmacen, setFiltroAlmacen] = useState("");
    const [filtroProducto, setFiltroProducto] = useState("");
    const [filtroFechaInicio, setFiltroFechaInicio] = useState("");
    const [filtroFechaFin, setFiltroFechaFin] = useState("");

    useEffect(() => {
        const fetchMovimientos = async () => {
            try {
                setLoading(true);
                setError("");
                const data = await getAllMovimientos();
                setMovimientos(data || []);
                setMovimientosFiltrados(data || []);
            } catch (err) {
                console.error(err);
                setError(err.message || "No se pudieron cargar los movimientos");
            } finally {
                setLoading(false);
            }
        };

        fetchMovimientos();
    }, []);

    // Aplicar filtros
    useEffect(() => {
        let resultado = [...movimientos];

        // Filtro por almacén
        if (filtroAlmacen) {
            resultado = resultado.filter(mov =>
                mov.almacenNombre.toLowerCase().includes(filtroAlmacen.toLowerCase())
            );
        }

        // Filtro por producto
        if (filtroProducto) {
            resultado = resultado.filter(mov =>
                mov.productoNombre.toLowerCase().includes(filtroProducto.toLowerCase())
            );
        }

        // Filtro por fecha inicio
        if (filtroFechaInicio) {
            const fechaInicio = new Date(filtroFechaInicio);
            resultado = resultado.filter(mov =>
                new Date(mov.fecha) >= fechaInicio
            );
        }

        // Filtro por fecha fin
        if (filtroFechaFin) {
            const fechaFin = new Date(filtroFechaFin);
            fechaFin.setHours(23, 59, 59, 999); // Incluir todo el día
            resultado = resultado.filter(mov =>
                new Date(mov.fecha) <= fechaFin
            );
        }

        setMovimientosFiltrados(resultado);
    }, [filtroAlmacen, filtroProducto, filtroFechaInicio, filtroFechaFin, movimientos]);

    const limpiarFiltros = () => {
        setFiltroAlmacen("");
        setFiltroProducto("");
        setFiltroFechaInicio("");
        setFiltroFechaFin("");
    };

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
        <div className="movimientos-globales-page">
            {/* Header */}
            <div className="page-header">
                <h2>Movimientos de Inventario</h2>
            </div>

            {/* Filtros */}
            <div className="filtros-container">
                <div className="filtros-grid">
                    <div className="filtro-item">
                        <label className="filtro-label">Almacén</label>
                        <input
                            type="text"
                            className="filtro-input"
                            placeholder="Buscar por almacén..."
                            value={filtroAlmacen}
                            onChange={(e) => setFiltroAlmacen(e.target.value)}
                        />
                    </div>

                    <div className="filtro-item">
                        <label className="filtro-label">Producto</label>
                        <input
                            type="text"
                            className="filtro-input"
                            placeholder="Buscar por producto..."
                            value={filtroProducto}
                            onChange={(e) => setFiltroProducto(e.target.value)}
                        />
                    </div>

                    <div className="filtro-item">
                        <label className="filtro-label">Desde</label>
                        <input
                            type="date"
                            className="filtro-input"
                            value={filtroFechaInicio}
                            onChange={(e) => setFiltroFechaInicio(e.target.value)}
                        />
                    </div>

                    <div className="filtro-item">
                        <label className="filtro-label">Hasta</label>
                        <input
                            type="date"
                            className="filtro-input"
                            value={filtroFechaFin}
                            onChange={(e) => setFiltroFechaFin(e.target.value)}
                        />
                    </div>
                </div>

                <button className="btn-limpiar" onClick={limpiarFiltros}>
                    Limpiar Filtros
                </button>

                <div className="filtros-info">
                    <span className="info-text">
                        Mostrando <strong>{movimientosFiltrados.length}</strong> de <strong>{movimientos.length}</strong> movimientos
                    </span>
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

                {!loading && !error && movimientosFiltrados.length === 0 && (
                    <div className="empty-state">
                        <p>No hay movimientos que coincidan con los filtros</p>
                    </div>
                )}

                {!loading && !error && movimientosFiltrados.length > 0 && (
                    <div className="table-container">
                        <table className="movimientos-table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Almacén</th>
                                    <th>Producto</th>
                                    <th>Tipo</th>
                                    <th>Cantidad</th>
                                    <th className="text-right">Stock Ant.</th>
                                    <th className="text-right">Stock Post.</th>
                                    <th>Origen</th>
                                    <th>Usuario</th>
                                </tr>
                            </thead>
                            <tbody>
                                {movimientosFiltrados.map((mov) => {
                                    const tipoBadge = getTipoMovimientoBadge(mov.tipoMovimiento);
                                    return (
                                        <tr key={mov.id}>
                                            <td className="fecha-cell">
                                                {formatFecha(mov.fecha)}
                                            </td>
                                            <td>
                                                <span className="almacen-badge">
                                                    {mov.almacenNombre}
                                                </span>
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