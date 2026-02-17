import React, { useState, useEffect } from "react";
import { getProductos } from "../api/producto.api.js";
import "./ProductoList.css";

export default function ProductoList({ onEditar, refreshKey }) {
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProductos = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getProductos();
            setProductos(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar productos");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProductos();
    }, [refreshKey]);

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC" };
        return monedas[moneda] || "N/A";
    };

    if (loading) {
        return <div className="loading-state"><p>Cargando productos...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    if (!productos || productos.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay productos disponibles.</p>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Producto</th>
                        <th>Unidad</th>
                        <th className="text-right">Costo Unit.</th>
                        <th className="text-right">P. Minorista</th>
                        <th className="text-right">P. Mayorista</th>
                        <th>Moneda</th>
                        <th className="text-right">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {productos.map((producto) => (
                        <tr key={producto.id}>
                            <td>
                                <span className="codigo-badge">{producto.codigo}</span>
                            </td>
                            <td>
                                <div className="producto-info">
                                    <strong className="producto-nombre">{producto.nombre}</strong>
                                    {producto.descripcion && (
                                        <span className="producto-desc">{producto.descripcion}</span>
                                    )}
                                </div>
                            </td>
                            <td className="text-secondary">{producto.unidadMedida}</td>
                            <td className="text-right precio-cell">
                                {producto.costoUnitario.toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </td>
                            <td className="text-right precio-cell">
                                {producto.precioMinorista.toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </td>
                            <td className="text-right precio-cell">
                                {producto.precioMayorista.toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </td>
                            <td>
                                <span className="moneda-badge">
                                    {getMonedaLabel(producto.monedaDeEntrada)}
                                </span>
                            </td>
                            <td>
                                <div className="action-buttons">
                                    <button
                                        className="btn-icon btn-edit"
                                        onClick={() => onEditar(producto)}
                                        title="Editar"
                                    >
                                        ✏️
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}