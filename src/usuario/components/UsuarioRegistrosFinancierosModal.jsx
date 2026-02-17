import React, { useState, useEffect } from "react";
import { getRegistrosFinancieros } from "../../registroFinanciero/api/registroFinanciero.api.js";
import "./UsuarioRegistrosFinancierosModal.css";

export default function UsuarioRegistrosFinancierosModal({ usuario, onClose }) {
    const [registros, setRegistros] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filtros, setFiltros] = useState({
        fechaInicio: "",
        fechaFin: "",
        tipo: ""
    });

    const fetchRegistros = async () => {
        try {
            setLoading(true);
            setError("");
            const filtrosCompletos = {
                ...filtros,
                usuarioNombre: usuario.nombre
            };
            const data = await getRegistrosFinancieros(filtrosCompletos);
            setRegistros(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar registros financieros");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRegistros();
    }, [filtros]);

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
            tipo: ""
        });
    };

    const getTipoLabel = (tipo) => {
        return tipo === 1 ? "Ingreso" : "Gasto";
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
        const totales = { ingresos: 0, gastos: 0 };
        registros.forEach(registro => {
            if (registro.tipo === 1) {
                totales.ingresos += registro.monto;
            } else {
                totales.gastos += registro.monto;
            }
        });
        return totales;
    };

    const totales = calcularTotales();

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h2>Registros Financieros</h2>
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
                                    name="tipo"
                                    value={filtros.tipo}
                                    onChange={handleFiltroChange}
                                    className="filtro-input-modal"
                                >
                                    <option value="">Todos</option>
                                    <option value="1">Ingreso</option>
                                    <option value="2">Gasto</option>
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
                    {!loading && !error && registros.length > 0 && (
                        <div className="resumen-container">
                            <div className="resumen-card ingreso">
                                <span className="resumen-label">Total Ingresos</span>
                                <span className="resumen-valor">
                                    {totales.ingresos.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </span>
                            </div>
                            <div className="resumen-card gasto">
                                <span className="resumen-label">Total Gastos</span>
                                <span className="resumen-valor">
                                    {totales.gastos.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    })}
                                </span>
                            </div>
                            <div className="resumen-card balance">
                                <span className="resumen-label">Balance</span>
                                <span className="resumen-valor">
                                    {(totales.ingresos - totales.gastos).toLocaleString('es-ES', {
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
                            <p>Cargando registros financieros...</p>
                        </div>
                    )}

                    {error && (
                        <div className="error-state">
                            <p className="error-text">{error}</p>
                        </div>
                    )}

                    {!loading && !error && registros.length === 0 && (
                        <div className="empty-state">
                            <p>No hay registros financieros para este usuario.</p>
                        </div>
                    )}

                    {!loading && !error && registros.length > 0 && (
                        <div className="table-container-modal">
                            <table className="registros-table">
                                <thead>
                                    <tr>
                                        <th>Fecha</th>
                                        <th>Tipo</th>
                                        <th>Referencia</th>
                                        <th>Almacén</th>
                                        <th className="text-right">Monto</th>
                                        <th>Moneda</th>
                                        <th>Observaciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {registros.map((registro) => (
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
                                                <div className="referencia-info">
                                                    <strong>{registro.referenciaTipo}</strong>
                                                    {registro.referenciaId && (
                                                        <span className="referencia-id">
                                                            {registro.referenciaId.substring(0, 8)}...
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>
                                                <span className="almacen-nombre">
                                                    {registro.almacenNombre || "N/A"}
                                                </span>
                                            </td>
                                            <td className="text-right precio-cell">
                                                {registro.monto.toLocaleString('es-ES', {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2
                                                })}
                                            </td>
                                            <td>
                                                <span className="moneda-badge">
                                                    {getMonedaLabel(registro.monedaDeclarada)}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="observaciones-text">
                                                    {registro.observaciones || "-"}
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