import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import { getDistribucionesByDetalle } from "../api/distribuciones.api.js";
import DistribucionAddModal from "./DistribucionAddModal.jsx";
import "./DetallesModal.css";

export default function DistribucionesModal({ detalle, onClose }) {
    const { user } = useContext(AuthContext);
    const [distribuciones, setDistribuciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [agregandoDistribucion, setAgregandoDistribucion] = useState(false);

    const fetchDistribuciones = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getDistribucionesByDetalle(detalle.id);
            setDistribuciones(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar distribuciones");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (detalle?.id) {
            fetchDistribuciones();
        }
    }, [detalle]);

    const handleAgregar = () => setAgregandoDistribucion(true);
    const handleCerrarAgregar = () => setAgregandoDistribucion(false);
    const handleSuccessAgregar = () => {
        handleCerrarAgregar();
        fetchDistribuciones();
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

    const totalDistribuido = distribuciones.reduce((sum, d) => sum + (d.cantidad || 0), 0);

    return (
        <>
            <div className="modal-overlay" onClick={onClose}>
                <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-header">
                        <div>
                            <h2 className="modal-title">Distribuciones</h2>
                            <p className="modal-subtitle">{detalle.nombreProducto}</p>
                            <p className="modal-subtitle">
                                Cantidad Actual: {detalle.cantidadActual.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                {distribuciones.length > 0 && ` | Total Distribuido: ${totalDistribuido.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            {user?.rol?.toLowerCase() === "admin" && detalle.cantidadActual > 0 && (
                                <button className="btn-primary" onClick={handleAgregar}>
                                    + Nueva Distribución
                                </button>
                            )}
                            <button className="modal-close-btn" onClick={onClose}>✖</button>
                        </div>
                    </div>

                    <div className="modal-body">
                        {error && (
                            <div className="error-alert">
                                <p>{error}</p>
                            </div>
                        )}

                        {loading ? (
                            <div className="loading-state">
                                <p>Cargando distribuciones...</p>
                            </div>
                        ) : distribuciones.length === 0 ? (
                            <div className="empty-state">
                                <p>No hay distribuciones registradas para este producto</p>
                                {user?.rol?.toLowerCase() === "admin" && detalle.cantidadActual > 0 && (
                                    <button className="btn-primary" onClick={handleAgregar}>
                                        Crear primera distribución
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="detalles-table">
                                    <thead>
                                        <tr>
                                            <th>Almacén</th>
                                            <th className="text-right">Cantidad</th>
                                            <th className="text-center">Fecha</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {distribuciones.map((dist) => (
                                            <tr key={dist.id}>
                                                <td>
                                                    <strong>{dist.nombreAlmacen || 'N/A'}</strong>
                                                </td>
                                                <td className="text-right">
                                                    {dist.cantidad?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="text-center text-secondary">
                                                    {dist.fecha ? formatFecha(dist.fecha) : 'N/A'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button className="btn-secondary" onClick={onClose}>
                            Cerrar
                        </button>
                    </div>
                </div>
            </div>

            {agregandoDistribucion && (
                <DistribucionAddModal
                    detalle={detalle}
                    onClose={handleCerrarAgregar}
                    onSuccess={handleSuccessAgregar}
                />
            )}
        </>
    );
}