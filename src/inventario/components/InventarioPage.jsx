import React, { useState, useEffect } from "react";
import { getInventarioByAlmacen } from "../api/inventario.api.js";
import EditarBultoModal from "./EditarBultoModal.jsx";
import "./InventarioPage.css";

export default function InventarioPage({ almacen, onVolver }) {
    const [inventario, setInventario] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [productoEditar, setProductoEditar] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);

    useEffect(() => {
        fetchInventario();
    }, [almacen]);

    const fetchInventario = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getInventarioByAlmacen(almacen.id);
            setInventario(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "No se pudo cargar el inventario");
        } finally {
            setLoading(false);
        }
    };

    const handleEditarBulto = (producto) => {
        setProductoEditar(producto);
        setShowEditModal(true);
    };

    const handleCloseModal = () => {
        setShowEditModal(false);
        setProductoEditar(null);
    };

    const handleSuccessEdit = () => {
        fetchInventario(); // Refrescar inventario
        handleCloseModal();
    };

    return (
        <div className="inventario-page">
            <div className="page-header-inventario">
                <div className="header-content">
                    <button className="btn-back" onClick={onVolver}>
                        ← Volver
                    </button>
                    <div className="header-info">
                        <h1 className="page-title">Inventario de {almacen.nombre}</h1>
                        <p className="page-subtitle">{almacen.ubicacion || "Sin ubicación"}</p>
                    </div>
                </div>
                <div className="header-stats">
                    <div className="stat-card">
                        <span className="stat-label">Total Productos</span>
                        <span className="stat-value">{inventario.length}</span>
                    </div>
                </div>
            </div>

            <div className="inventario-content">
                {loading && (
                    <div className="loading-state">
                        <p>Cargando inventario...</p>
                    </div>
                )}

                {error && (
                    <div className="error-state">
                        <p className="error-text">{error}</p>
                    </div>
                )}

                {!loading && !error && inventario.length === 0 && (
                    <div className="empty-state">
                        <p>No hay productos en este almacén</p>
                    </div>
                )}

                {!loading && !error && inventario.length > 0 && (
                    <div className="table-container">
                        <table className="inventory-table">
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Producto</th>
                                    <th>Stock Actual</th>
                                    <th>Unidad</th>
                                    <th className="text-right">P. Minorista</th>
                                    <th className="text-right">P. Mayorista</th>
                                    <th>Moneda</th>
                                    <th className="text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inventario.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <span className="codigo-badge">{item.codigo}</span>
                                        </td>
                                        <td>
                                            <div className="producto-info">
                                                <strong className="producto-nombre">{item.nombreProducto}</strong>
                                                {item.descripcion && (
                                                    <span className="producto-desc">{item.descripcion}</span>
                                                )}
                                                {/* Badge de bulto */}
                                                {item.esBulto && item.cantProductosPorBulto > 0 && (
                                                    <span className="badge-bulto">
                                                        📦 {item.cantProductosPorBulto} unidades/bulto
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="stock-info">
                                                <span className={`stock-badge ${item.stockActual > 0 ? 'stock-ok' : 'stock-low'}`}>
                                                    {item.stockActual.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} unidades
                                                </span>
                                                {/* Mostrar bultos disponibles */}
                                                {item.esBulto && item.cantProductosPorBulto > 0 && (
                                                    <span className="stock-bultos">
                                                        ({item.cantidadDeBultos.toFixed(2)} bultos)
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="text-secondary">{item.unidadMedida}</td>
                                        <td className="text-right precio-cell">
                                            {item.precioMinorista.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                        <td className="text-right precio-cell">
                                            {item.precioMayorista.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                        <td>
                                            <span className="moneda-badge">{item.monedaDeEntrada}</span>
                                        </td>
                                        <td className="text-center">
                                            <button
                                                className="btn-edit-bulto"
                                                onClick={() => handleEditarBulto(item)}
                                                title="Configurar bultos"
                                            >
                                                ⚙️
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal de edición */}
            {showEditModal && productoEditar && (
                <EditarBultoModal
                    producto={productoEditar}
                    onClose={handleCloseModal}
                    onSuccess={handleSuccessEdit}
                />
            )}
        </div>
    );
}