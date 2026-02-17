import React, { useState, useEffect } from "react";
import { getRegistrosFinancieros } from "../api/registroFinanciero.api.js";
import "./RegistroFinancieroList.css";

export default function RegistroFinancieroList({ filtros, aplicarFiltros }) {
    const [registros, setRegistros] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchRegistros = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getRegistrosFinancieros(filtros);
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
    }, [aplicarFiltros]);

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

    if (loading) {
        return <div className="loading-state"><p>Cargando registros financieros...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    if (!registros || registros.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay registros financieros disponibles con los filtros seleccionados.</p>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Tipo</th>
                        <th>Referencia</th>
                        <th>Usuario</th>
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
                                <span className="usuario-nombre">
                                    {registro.usuarioNombre}
                                </span>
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
    );
}

