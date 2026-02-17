import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import { getDetallesByContenedor } from "../api/detalles.api.js";
import DetalleEditModal from "./DetalleEditModal.jsx";
import DetalleAddModal from "./DetalleAddModal.jsx";
import DistribucionesModal from "./DistribucionesModal.jsx";
import "./DetallesPage.css";

export default function DetallesPage({ contenedor, onVolver }) {
    const { user } = useContext(AuthContext);
    const [detalles, setDetalles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [editandoDetalle, setEditandoDetalle] = useState(null);
    const [agregandoDetalle, setAgregandoDetalle] = useState(false);
    const [viendoDistribuciones, setViendoDistribuciones] = useState(null);

    const fetchDetalles = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getDetallesByContenedor(contenedor.id);
            setDetalles(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar detalles");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (contenedor?.id) {
            fetchDetalles();
        }
    }, [contenedor]);

    const handleEditar = (detalle) => setEditandoDetalle(detalle);
    const handleCerrarEdicion = () => setEditandoDetalle(null);
    const handleSuccessEdicion = () => {
        handleCerrarEdicion();
        fetchDetalles();
    };

    const handleAgregar = () => setAgregandoDetalle(true);
    const handleCerrarAgregar = () => setAgregandoDetalle(false);
    const handleSuccessAgregar = () => {
        handleCerrarAgregar();
        fetchDetalles();
    };

    const handleVerDistribuciones = (detalle) => setViendoDistribuciones(detalle);
    const handleCerrarDistribuciones = () => setViendoDistribuciones(null);

    return (
        <div className="detalles-page">
            <div className="page-header">
                <div>
                    <button className="btn-back" onClick={onVolver}>
                        ← Volver a Contenedores
                    </button>
                    <h2>Detalles del Contenedor</h2>
                    <p className="page-subtitle">
                        {contenedor.codigo} - {contenedor.nombreContenedor}
                    </p>
                </div>
                {user?.rol?.toLowerCase() === "admin" && (
                    <button className="btn-primary" onClick={handleAgregar}>
                        + Agregar Detalle
                    </button>
                )}
            </div>

            {error && (
                <div className="error-alert">
                    <p>{error}</p>
                </div>
            )}

            {loading ? (
                <div className="loading-state">
                    <p>Cargando detalles...</p>
                </div>
            ) : detalles.length === 0 ? (
                <div className="empty-state">
                    <p>No hay detalles registrados</p>
                    {user?.rol?.toLowerCase() === "admin" && (
                        <button className="btn-primary" onClick={handleAgregar}>
                            Agregar primer detalle
                        </button>
                    )}
                </div>
            ) : (
                <div className="table-container">
                    <table className="detalles-table">
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th className="text-right">Cant. Recibida</th>
                                <th className="text-right">Cant. Actual</th>
                                <th className="text-center">Bulto</th>
                                <th className="text-right">Unid/Bulto</th>
                                <th className="text-right">Cant. Bultos</th>
                                <th className="text-right">Merma</th>
                                <th className="text-right">Costo Unit.</th>
                                <th className="text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {detalles.map((detalle) => (
                                <tr key={detalle.id}>
                                    <td>
                                        <strong>{detalle.nombreProducto}</strong>
                                    </td>
                                    <td className="text-right">
                                        {detalle.cantidadRecibida.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="text-right">
                                        {detalle.cantidadActual.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="text-center">
                                        <span className={`badge ${detalle.esBulto ? 'badge-si' : 'badge-no'}`}>
                                            {detalle.esBulto ? "Sí" : "No"}
                                        </span>
                                    </td>
                                    <td className="text-right">
                                        {detalle.esBulto ? detalle.cantProductosPorBulto.toLocaleString('es-ES') : "-"}
                                    </td>
                                    <td className="text-right">
                                        {detalle.esBulto && detalle.cantProductosPorBulto > 0
                                            ? detalle.cantidadDeBultos.toLocaleString('es-ES', { minimumFractionDigits: 2 })
                                            : "-"
                                        }
                                    </td>
                                    <td className="text-right text-secondary">
                                        {detalle.cantidadMerma.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="text-right precio-cell">
                                        ${detalle.costoUnitario.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn-icon"
                                                onClick={() => handleVerDistribuciones(detalle)}
                                                title="Ver distribuciones"
                                            >
                                                📊
                                            </button>

                                            {user?.rol?.toLowerCase() === "admin" && (
                                                <button
                                                    className="btn-icon btn-edit"
                                                    onClick={() => handleEditar(detalle)}
                                                    title="Editar"
                                                >
                                                    ✏️
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {editandoDetalle && (
                <DetalleEditModal
                    detalle={editandoDetalle}
                    onClose={handleCerrarEdicion}
                    onSuccess={handleSuccessEdicion}
                />
            )}

            {agregandoDetalle && (
                <DetalleAddModal
                    contenedor={contenedor}
                    onClose={handleCerrarAgregar}
                    onSuccess={handleSuccessAgregar}
                />
            )}

            {viendoDistribuciones && (
                <DistribucionesModal
                    detalle={viendoDistribuciones}
                    onClose={handleCerrarDistribuciones}
                />
            )}
        </div>
    );
}