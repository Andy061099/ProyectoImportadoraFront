// src/tasaCambiaria/components/TasaCambiariaList.jsx
import React, { useState, useEffect } from "react";
import { getTasas } from "../../tasaCambiaria/api/tasacambiaria.api.js";
import "./TasaCambiariaList.css";

export default function TasaCambiariaList({ refreshKey }) {
    const [tasas, setTasas] = useState([]);
    const [tasasFiltradas, setTasasFiltradas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Estado para el filtro
    const [fechaFiltro, setFechaFiltro] = useState("");

    useEffect(() => {
        fetchTasas();
    }, [refreshKey]);

    useEffect(() => {
        aplicarFiltro();
    }, [tasas, fechaFiltro]);

    const fetchTasas = async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getTasas();
            setTasas(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar las tasas cambiarias");
        } finally {
            setLoading(false);
        }
    };

    const aplicarFiltro = () => {
        if (!fechaFiltro) {
            // Si no hay filtro, mostrar todas las tasas
            setTasasFiltradas(tasas);
            return;
        }

        // Filtrar por fecha específica
        const fechaSeleccionada = new Date(fechaFiltro);
        fechaSeleccionada.setHours(0, 0, 0, 0);

        const resultado = tasas.filter(tasa => {
            const fechaTasa = new Date(tasa.fecha);
            fechaTasa.setHours(0, 0, 0, 0);

            return fechaTasa.getTime() === fechaSeleccionada.getTime();
        });

        setTasasFiltradas(resultado);
    };

    const limpiarFiltro = () => {
        setFechaFiltro("");
    };

    const formatearFecha = (fecha) => {
        const date = new Date(fecha);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const esHoy = (fecha) => {
        const hoy = new Date();
        const fechaTasa = new Date(fecha);
        return (
            hoy.getDate() === fechaTasa.getDate() &&
            hoy.getMonth() === fechaTasa.getMonth() &&
            hoy.getFullYear() === fechaTasa.getFullYear()
        );
    };

    if (loading) {
        return (
            <div className="loading-container">
                <p>Cargando tasas cambiarias...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <p className="error-text">{error}</p>
                <button className="btn-secondary" onClick={fetchTasas}>
                    Reintentar
                </button>
            </div>
        );
    }

    if (tasas.length === 0) {
        return (
            <div className="empty-container">
                <p>No hay tasas cambiarias registradas</p>
            </div>
        );
    }

    return (
        <div className="tasa-cambiaria-list-container">
            {/* Filtro Simple por Fecha */}
            <div className="filtros-container">
                <div className="filtro-grupo">
                    <label htmlFor="fechaFiltro">🔍 Buscar por fecha:</label>
                    <input
                        type="date"
                        id="fechaFiltro"
                        value={fechaFiltro}
                        onChange={(e) => setFechaFiltro(e.target.value)}
                        className="filtro-input"
                    />
                </div>

                {fechaFiltro && (
                    <button
                        className="btn-limpiar-filtros"
                        onClick={limpiarFiltro}
                        title="Mostrar todas las tasas"
                    >
                        ✕ Limpiar
                    </button>
                )}

                <div className="filtro-info">
                    {fechaFiltro ? (
                        tasasFiltradas.length > 0
                            ? `Tasa del ${formatearFecha(fechaFiltro)}`
                            : `No hay tasa registrada para el ${formatearFecha(fechaFiltro)}`
                    ) : (
                        `Mostrando ${tasasFiltradas.length} registros`
                    )}
                </div>
            </div>

            {/* Tabla */}
            <div className="table-responsive">
                <table className="tasa-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>USD</th>
                            <th>CUP</th>
                            <th>MLC</th>
                            <th>EUR</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasasFiltradas.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="empty-message">
                                    {fechaFiltro
                                        ? `No se encontró tasa para la fecha seleccionada`
                                        : `No hay tasas registradas`
                                    }
                                </td>
                            </tr>
                        ) : (
                            tasasFiltradas.map((tasa) => (
                                <tr key={tasa.id} className={esHoy(tasa.fecha) ? "row-highlight" : ""}>
                                    <td className="cell-fecha">
                                        {formatearFecha(tasa.fecha)}
                                        {esHoy(tasa.fecha) && (
                                            <span className="badge-hoy">HOY</span>
                                        )}
                                    </td>
                                    <td className="cell-moneda usd">
                                        <span className="moneda-simbolo">$</span>
                                        {tasa.usd?.toFixed(2) || "1.00"}
                                    </td>
                                    <td className="cell-moneda cup">
                                        <span className="tasa-label">1 USD =</span>
                                        <span className="tasa-valor">{tasa.cup?.toFixed(2) || "0.00"}</span>
                                        <span className="moneda-codigo">CUP</span>
                                    </td>
                                    <td className="cell-moneda mlc">
                                        <span className="tasa-label">1 USD =</span>
                                        <span className="tasa-valor">{tasa.mlc?.toFixed(2) || "0.00"}</span>
                                        <span className="moneda-codigo">MLC</span>
                                    </td>
                                    <td className="cell-moneda euro">
                                        <span className="tasa-label">1 USD =</span>
                                        <span className="tasa-valor">{tasa.euro?.toFixed(2) || "0.00"}</span>
                                        <span className="moneda-codigo">EUR</span>
                                    </td>
                                    <td>
                                        {esHoy(tasa.fecha) ? (
                                            <span className="status-badge active">Activa</span>
                                        ) : (
                                            <span className="status-badge inactive">Histórica</span>
                                        )}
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