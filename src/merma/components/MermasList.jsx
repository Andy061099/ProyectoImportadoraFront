import React from "react";
import "./MermasList.css";

export default function MermasList({ mermas, loading, error }) {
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
        return (
            <div className="loading-state">
                <p>Cargando mermas...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-state">
                <p className="error-text">{error}</p>
            </div>
        );
    }

    if (!mermas || mermas.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay mermas registradas en este almacén.</p>
            </div>
        );
    }

    return (
        <div className="mermas-table-wrapper">
            <div className="mermas-table-container">
                <table className="mermas-inventory-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Producto</th>
                            <th className="text-right">Cantidad</th>
                            <th>Motivo</th>
                            <th className="text-right">Stock Anterior</th>
                            <th className="text-right">Stock Posterior</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mermas.map((merma) => (
                            <tr key={merma.mermaId}>
                                <td>
                                    <span className="fecha-text">
                                        {formatFecha(merma.fecha)}
                                    </span>
                                </td>
                                <td>
                                    <strong className="producto-nombre">
                                        {merma.producto}
                                    </strong>
                                </td>
                                <td className="text-right">
                                    <span className="cantidad-badge">
                                        {merma.cantidad.toLocaleString('es-ES', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })}
                                    </span>
                                </td>
                                <td>
                                    <span className="motivo-text">
                                        {merma.motivo}
                                    </span>
                                </td>
                                <td className="text-right text-secondary">
                                    {merma.stockAnterior?.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    }) || '-'}
                                </td>
                                <td className="text-right text-secondary">
                                    {merma.stockPosterior?.toLocaleString('es-ES', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2
                                    }) || '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}