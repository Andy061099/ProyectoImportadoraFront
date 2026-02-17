import React, { useState, useEffect } from "react";
import { getVentas } from "../api/venta.api.js";
import "./VentaList.css";

export default function VentaList({ onVerDetalles, onVerConsignaciones, refreshKey }) {
    const [ventas, setVentas] = useState([]);
    const [ventasFiltradas, setVentasFiltradas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Estados para filtros
    const [fechaInicio, setFechaInicio] = useState("");
    const [fechaFin, setFechaFin] = useState("");
    const [tipoVenta, setTipoVenta] = useState("");
    const [tieneConsignacion, setTieneConsignacion] = useState("");
    const [usuarioFiltro, setUsuarioFiltro] = useState("");
    const [usuariosUnicos, setUsuariosUnicos] = useState([]);

    const fetchVentas = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getVentas();
            setVentas(data || []);

            // Extraer usuarios únicos para el filtro
            const usuarios = [...new Set(data.map(v => v.usuarioNombre))].filter(Boolean);
            setUsuariosUnicos(usuarios.sort());
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar ventas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVentas();
    }, [refreshKey]);

    useEffect(() => {
        aplicarFiltros();
    }, [ventas, fechaInicio, fechaFin, tipoVenta, tieneConsignacion, usuarioFiltro]);

    const aplicarFiltros = () => {
        let resultado = [...ventas];

        // Filtro por fecha inicio
        if (fechaInicio) {
            const inicio = new Date(fechaInicio);
            inicio.setHours(0, 0, 0, 0);
            resultado = resultado.filter(venta => {
                const fechaVenta = new Date(venta.fecha);
                fechaVenta.setHours(0, 0, 0, 0);
                return fechaVenta >= inicio;
            });
        }

        // Filtro por fecha fin
        if (fechaFin) {
            const fin = new Date(fechaFin);
            fin.setHours(23, 59, 59, 999);
            resultado = resultado.filter(venta => {
                const fechaVenta = new Date(venta.fecha);
                return fechaVenta <= fin;
            });
        }

        // Filtro por tipo de venta (1 = Mayorista, 2 = Minorista)
        if (tipoVenta !== "") {
            const tipo = parseInt(tipoVenta);
            resultado = resultado.filter(venta => venta.tipoVenta === tipo);
        }

        // Filtro por consignación
        if (tieneConsignacion !== "") {
            const conConsignacion = tieneConsignacion === "true";
            resultado = resultado.filter(venta => venta.tieneConsignacion === conConsignacion);
        }

        // Filtro por usuario
        if (usuarioFiltro) {
            resultado = resultado.filter(venta => venta.usuarioNombre === usuarioFiltro);
        }

        setVentasFiltradas(resultado);
    };

    const limpiarFiltros = () => {
        setFechaInicio("");
        setFechaFin("");
        setTipoVenta("");
        setTieneConsignacion("");
        setUsuarioFiltro("");
    };

    const hayFiltrosActivos = () => {
        return fechaInicio || fechaFin || tipoVenta !== "" || tieneConsignacion !== "" || usuarioFiltro;
    };

    const getEstadoLabel = (estado) => {
        return estado === 1 ? "Pagada" : "Abierta";
    };

    const getTipoVentaLabel = (tipo) => {
        return tipo === 2 ? "Minorista" : "Mayorista";
    };

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC" };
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
        return <div className="loading-state"><p>Cargando ventas...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    if (!ventas || ventas.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay ventas registradas.</p>
            </div>
        );
    }

    return (
        <div className="venta-list-container">
            {/* Panel de Filtros */}
            <div className="filtros-panel">
                <h3 className="filtros-titulo">🔍 Filtros</h3>

                <div className="filtros-grid">
                    {/* Filtro por Fecha Inicio */}
                    <div className="filtro-item">
                        <label htmlFor="fechaInicio">Desde:</label>
                        <input
                            type="date"
                            id="fechaInicio"
                            value={fechaInicio}
                            onChange={(e) => setFechaInicio(e.target.value)}
                            className="filtro-input"
                        />
                    </div>

                    {/* Filtro por Fecha Fin */}
                    <div className="filtro-item">
                        <label htmlFor="fechaFin">Hasta:</label>
                        <input
                            type="date"
                            id="fechaFin"
                            value={fechaFin}
                            onChange={(e) => setFechaFin(e.target.value)}
                            className="filtro-input"
                        />
                    </div>

                    {/* Filtro por Tipo de Venta */}
                    <div className="filtro-item">
                        <label htmlFor="tipoVenta">Tipo de Venta:</label>
                        <select
                            id="tipoVenta"
                            value={tipoVenta}
                            onChange={(e) => setTipoVenta(e.target.value)}
                            className="filtro-select"
                        >
                            <option value="">Todos</option>
                            <option value="1">Mayorista</option>
                            <option value="2">Minorista</option>
                        </select>
                    </div>

                    {/* Filtro por Consignación */}
                    <div className="filtro-item">
                        <label htmlFor="tieneConsignacion">Consignación:</label>
                        <select
                            id="tieneConsignacion"
                            value={tieneConsignacion}
                            onChange={(e) => setTieneConsignacion(e.target.value)}
                            className="filtro-select"
                        >
                            <option value="">Todos</option>
                            <option value="true">Con Consignación</option>
                            <option value="false">Sin Consignación</option>
                        </select>
                    </div>

                    {/* Filtro por Usuario */}
                    <div className="filtro-item">
                        <label htmlFor="usuarioFiltro">Usuario:</label>
                        <select
                            id="usuarioFiltro"
                            value={usuarioFiltro}
                            onChange={(e) => setUsuarioFiltro(e.target.value)}
                            className="filtro-select"
                        >
                            <option value="">Todos</option>
                            {usuariosUnicos.map(usuario => (
                                <option key={usuario} value={usuario}>
                                    {usuario}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Botón Limpiar Filtros */}
                    {hayFiltrosActivos() && (
                        <div className="filtro-item filtro-acciones">
                            <button
                                className="btn-limpiar-filtros"
                                onClick={limpiarFiltros}
                            >
                                ✕ Limpiar Filtros
                            </button>
                        </div>
                    )}
                </div>

                {/* Información de resultados */}
                <div className="filtros-info">
                    Mostrando {ventasFiltradas.length} de {ventas.length} ventas
                    {hayFiltrosActivos() && " (filtradas)"}
                </div>
            </div>

            {/* Tabla de Ventas */}
            <div className="table-container">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Cliente</th>
                            <th>Usuario</th>
                            <th>Tipo</th>
                            <th>Estado</th>
                            <th className="text-right">Total</th>
                            <th>Moneda</th>
                            <th className="text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ventasFiltradas.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="empty-message">
                                    No se encontraron ventas con los filtros aplicados
                                </td>
                            </tr>
                        ) : (
                            ventasFiltradas.map((venta) => (
                                <tr key={venta.id}>
                                    <td>
                                        <span className="fecha-text">
                                            {formatFecha(venta.fecha)}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="cliente-nombre">
                                            {venta.cliente || "Sin cliente"}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="usuario-nombre">
                                            {venta.usuarioNombre || "N/A"}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge-tipo-venta ${venta.tipoVenta === 2 ? "minorista" : "mayorista"}`}>
                                            {getTipoVentaLabel(venta.tipoVenta)}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge-estado ${venta.estado === 1 ? "pagada" : "abierta"}`}>
                                            {getEstadoLabel(venta.estado)}
                                        </span>
                                    </td>
                                    <td className="text-right precio-cell">
                                        {venta.total.toLocaleString('es-ES', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })}
                                    </td>
                                    <td>
                                        <span className="moneda-badge">
                                            {getMonedaLabel(venta.monedaDeclarada)}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn-action btn-detalles"
                                                onClick={() => onVerDetalles(venta)}
                                                title="Ver Detalles"
                                            >
                                                📋 Detalles
                                            </button>
                                            {venta.tieneConsignacion && (
                                                <button
                                                    className="btn-action btn-consignacion"
                                                    onClick={() => onVerConsignaciones(venta)}
                                                    title="Ver historial de pagos de la consignación"
                                                >
                                                    💰 Consignación
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}