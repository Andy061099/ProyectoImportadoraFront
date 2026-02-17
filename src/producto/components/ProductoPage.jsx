import React, { useState } from "react";
import ProductoList from "./ProductoList.jsx";
import ProductoAddModal from "./ProductoAddModal.jsx";
import ProductoEditModal from "./ProductoEditModal.jsx";

export default function ProductoPage() {
    const [agregandoProducto, setAgregandoProducto] = useState(false);
    const [editandoProducto, setEditandoProducto] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const handleAgregar = () => setAgregandoProducto(true);
    const handleCerrarAgregar = () => setAgregandoProducto(false);

    const handleEditar = (producto) => setEditandoProducto(producto);
    const handleCerrarEditar = () => setEditandoProducto(null);

    const handleSuccessAgregar = () => {
        handleCerrarAgregar();
        setRefreshKey(prev => prev + 1);
    };

    const handleSuccessEditar = () => {
        handleCerrarEditar();
        setRefreshKey(prev => prev + 1);
    };

    return (
        <>
            <div className="page-header">
                <h2>Productos</h2>
                <button className="btn-primary" onClick={handleAgregar}>
                    + Agregar Producto
                </button>
            </div>

            <ProductoList
                onEditar={handleEditar}
                refreshKey={refreshKey}
            />

            {agregandoProducto && (
                <ProductoAddModal
                    onClose={handleCerrarAgregar}
                    onSuccess={handleSuccessAgregar}
                />
            )}

            {editandoProducto && (
                <ProductoEditModal
                    producto={editandoProducto}
                    onClose={handleCerrarEditar}
                    onSuccess={handleSuccessEditar}
                />
            )}
        </>
    );
}