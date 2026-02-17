import React, { useState, useEffect } from "react";
import { getVentas } from "../../venta/api/venta.api.js";
import "./UsuarioVentasModal.css";

export default function UsuarioVentasModal({ usuario, onClose }) {
    const [ventas, setVentas] = useState([]);
    const [ventasFiltradas, setVentasFiltradas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filtros, setFiltros] = useState({
        fechaInicio: "",
        fechaFin: "",
        tipoVenta: "",
        estado: ""
    });

    const fetchVentas = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getVentas();

            // Filtrar solo las ventas de este usuario
            const ventasUsuario = (data || []).filter(
                venta => venta.usuarioNombre === usuario.nombre
            );

            setVentas(ventasUsuario);
            setVentasFiltradas(ventasUsuario);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar ventas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVentas();
    }, []);

    useEffect(() => {
        aplicarFiltros();
    }, [filtros, ventas]);

    const aplicarFiltros = () => {
        let resultado = [...ventas];

        // Filtro por fecha inicio
        if (filtros.fechaInicio) {
            const inicio = new Date(filtros.fechaInicio);
            inicio.setHours(0, 0, 0, 0);
            resultado = resultado.filter(venta => {
                const fechaVenta = new Date(venta.fecha);
                fechaVenta.setHours(0, 0, 0, 0);
                return fechaVenta >= inicio;
            });
        }

        // Filtro por fecha fin
        if (filtros.fechaFin) {
            const fin = new Date(filtros.fechaFin);
            fin.setHours(23, 59, 59, 999);
            resultado = resultado.filter(venta => {
                const fechaVenta = new Date(venta.fecha);
                return fechaVenta <= fin;
            });
        }

        // Filtro por tipo de venta
        if (filtros.tipoVenta !== "") {
            const tipo = parseInt(filtros.tipoVenta);
            resultado = resultado.filter(venta => venta.tipoVenta === tipo);
        }

        // Filtro por estado
        if (filtros.estado !== "") {
            const estado = parseInt(filtros.estado);
            resultado = resultado.filter(venta => venta.estado === estado);
        }

        setVentasFiltradas(resultado);
    };

    const handleFiltroChange = (e) => {
        const { name, value } = e.target;
        setFiltros(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleLimpiarFiltros = () => {
        setFiltros({
            fechaInicio: "",
            fechaFin: "",
            tipoVenta: "",
            estado: ""
        });
    };

    const getTipoVentaLabel = (tipo) => {
        return tipo === 2 ? "Mayorista" : "Minorista";
    };

    const getEstadoLabel = (estado) => {
        return estado === 1 ? "Pagada" : "Abierta";
    };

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

    const calcularTotales = () => {
        const totales = {
            totalVentas: ventasFiltradas.reduce((sum, v) => sum + v.total, 0),
            totalPagado: ventasFiltradas.reduce((sum, v) => sum + v.totalPagado, 0),
            totalPendiente: ventasFiltradas.reduce((sum, v) => sum + (v.total - v.totalPagado), 0),
            cantidadVentas: ventasFiltradas.length
        };
        return totales;
    };

    const totales = calcularTotales();

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h2>Ventas</h2>
                        <p className="modal-subtitle">Usuario: {usuario.nombre}</p>
                    </div>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    {/* Filtros */}
                    <div className="filtros-container-modal">
                        <div className="filtros-row-modal">
                            <div className="filtro-group-modal">
                                <label className="filtro-label-modal">Fecha Inicio</label>
                                <input
                                    type="date"
                                    name="fechaInicio"
                                    value={filtros.fechaInicio}
                                    onChange={handleFiltroChange}
                                    className="filtro-input-modal"
                                />
                            </div>

                            <div className="filtro-group-modal">
                                <label className="filtro-label-modal">Fecha Fin</label>
                                <input
                                    type="date"
                                    name="fechaFin"
                                    value={filtros.fechaFin}
                                    onChange={handleFiltroChange}
                                    className="filtro-input-modal"
                                />
                            </div>

                            <div className="filtro-group-modal">
                                <label className="filtro-label-modal">Tipo</label>
                                <select
                                    name="tipoVenta"
                                    value={filtros.tipoVenta}
                                    onChange={handleFiltroChange}
                                    className="filtro-input-modal"
                                >
                                    <option value="">Todos</option>
                                    <option value="1">Minorista</option>
                                    <option value="2">Mayorista</option>
                                </select>
                            </div>

                            <div className="filtro-group-modal">
                                <label className="filtro-label-modal">Estado</label>
                                <select
                                    name="estado"
                                    value={filtros.estado}
                                    onChange={handleFiltroChange}
                                    className="filtro-input-modal"
                                >
                                    <option value="">Todos</option>
                                    <option value="1">Pagada</option>
                                    <option value="0">Abierta</option>
                                </select>
                            </div>

                            <div className="filtro-group-modal">
                                <button
                                    className="btn-limpiar-modal"
                                    onClick={handleLimpiarFiltros}
                                    type="button"
                                >
                                    Limpiar
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Resumen */}
                    {!loading && !error && ventasFiltradas.length > 0 && (
                        <div className="resumen-container">
                            <div className="resumen-card cantidad">
                                <span className="resumen-label">Total Ventas</span>
                                <span className="resumen-valor">{totales.cantidadVentas}</span>
                            </div>
                            <div className="resumen-card ventas">
                                <span className="resumen-label">Monto Total</span>
                                <span className="resumen-valor">
                                    {totales.totalVentas.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </span>
                            </div>
                            <div className="resumen-card pagado">
                                <span className="resumen-label">Total Pagado</span>
                                <span className="resumen-valor">
                                    {totales.totalPagado.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </span>
                            </div>
                            <div className="resumen-card pendiente">
                                <span className="resumen-label">Total Pendiente</span>
                                <span className="resumen-valor">
                                    {totales.totalPendiente.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Tabla */}
                    {loading && (
                        <div className="loading-state">
                            <p>Cargando ventas...</p>
                        </div>
                    )}

                    {error && (
                        <div className="error-state">
                            <p className="error-text">{error}</p>
                        </div>
                    )}

                    {!loading && !error && ventasFiltradas.length === 0 && (
                        <div className="empty-state">
                            <p>No hay ventas para este usuario.</p>
                        </div>
                    )}

                    {!loading && !error && ventasFiltradas.length > 0 && (
                        <div className="table-container-modal">
                            <table className="ventas-table">
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Cliente</th>
                                        <th>Tipo</th>
                                        <th>Estado</th>
                                        <th className="text-right">Monto</th>
                                        <th>Moneda</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ventasFiltradas.map((venta) => (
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
                                                <span className={`badge-tipo-venta ${venta.tipoVenta === 2 ? "mayorista" : "minorista"}`}>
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
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}