import React, { useState, useEffect } from "react";
import { getProductosVendidos } from "../api/venta.api.js";
import { getProductos } from "../../producto/api/producto.api.js";
import ProductoVendidoCard from "./ProductoVendidoCard.jsx";
import "./ProductosVendidos.css";

export default function ProductosVendidosPage() {
    const [productosVendidos, setProductosVendidos] = useState([]);
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filtros
    const [fechaInicio, setFechaInicio] = useState(new Date().toISOString().split('T')[0]);
    const [fechaFin, setFechaFin] = useState(new Date().toISOString().split('T')[0]);
    const [productoId, setProductoId] = useState("");
    const [productoExpandido, setProductoExpandido] = useState(null);

    useEffect(() => {
        fetchProductos();
    }, []);

    useEffect(() => {
        fetchProductosVendidos();
    }, [fechaInicio, fechaFin, productoId]);

    const fetchProductos = async () => {
        try {
            const data = await getProductos();
            setProductos(data || []);
        } catch (err) {
            console.error("Error cargando productos:", err);
        }
    };

    const fetchProductosVendidos = async () => {
        try {
            setLoading(true);
            setError("");

            const filters = {};
            if (fechaInicio) filters.fechaInicio = fechaInicio;
            if (fechaFin) filters.fechaFin = fechaFin;
            if (productoId) filters.productoId = productoId;

            const data = await getProductosVendidos(filters);
            setProductosVendidos(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar productos vendidos");
        } finally {
            setLoading(false);
        }
    };

    const limpiarFiltros = () => {
        const hoy = new Date().toISOString().split('T')[0];
        setFechaInicio(hoy);
        setFechaFin(hoy);
        setProductoId("");
    };

    const hayFiltrosActivos = () => {
        const hoy = new Date().toISOString().split('T')[0];
        return fechaInicio !== hoy || fechaFin !== hoy || productoId !== "";
    };

    const calcularTotales = () => {
        return {
            cantidadTotal: productosVendidos.reduce((sum, p) => sum + p.cantidadTotalVendida, 0),
            ventasTotal: productosVendidos.reduce((sum, p) => sum + p.cantidadVentas, 0),
            ingresosTotal: productosVendidos.reduce((sum, p) => sum + p.totalPagado, 0)
        };
    };

    const totales = calcularTotales();

    if (loading) {
        return <div className="loading-state"><p>Cargando productos vendidos...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    return (
        <div className="productos-vendidos-page">
            <div className="page-header">
                <h2>📊 Productos Vendidos</h2>
            </div>

            {/* Panel de Filtros */}
            <div className="filtros-panel">
                <h3 className="filtros-titulo">🔍 Filtros</h3>

                <div className="filtros-grid">
                    <div className="filtro-item">
                        <label htmlFor="fechaInicio">Desde:</label>
                        <input
                            type="date"
                            id="fechaInicio"
                            value={fechaInicio}
                            onChange={(e) => setFechaInicio(e.target.value)}
                            className="filtro-input"
                        />
                    </div>

                    <div className="filtro-item">
                        <label htmlFor="fechaFin">Hasta:</label>
                        <input
                            type="date"
                            id="fechaFin"
                            value={fechaFin}
                            onChange={(e) => setFechaFin(e.target.value)}
                            className="filtro-input"
                        />
                    </div>

                    <div className="filtro-item">
                        <label htmlFor="productoId">Producto:</label>
                        <select
                            id="productoId"
                            value={productoId}
                            onChange={(e) => setProductoId(e.target.value)}
                            className="filtro-select"
                        >
                            <option value="">Todos los productos</option>
                            {productos.map(prod => (
                                <option key={prod.id} value={prod.id}>
                                    {prod.codigo} - {prod.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {hayFiltrosActivos() && (
                        <div className="filtro-item filtro-acciones">
                            <button
                                className="btn-limpiar-filtros"
                                onClick={limpiarFiltros}
                            >
                                ✕ Limpiar Filtros
                            </button>
                        </div>
                    )}
                </div>

                <div className="filtros-info">
                    Mostrando {productosVendidos.length} productos
                </div>
            </div>

            {/* Resumen General */}
            <div className="resumen-cards">
                <div className="resumen-card">
                    <div className="resumen-icon">📦</div>
                    <div className="resumen-content">
                        <p className="resumen-label">Unidades Vendidas</p>
                        <p className="resumen-valor">{totales.cantidadTotal.toLocaleString('es-ES', { maximumFractionDigits: 0 })}</p>
                    </div>
                </div>

                <div className="resumen-card">
                    <div className="resumen-icon">🛒</div>
                    <div className="resumen-content">
                        <p className="resumen-label">Cantidad de Ventas</p>
                        <p className="resumen-valor">{totales.ventasTotal}</p>
                    </div>
                </div>

                <div className="resumen-card">
                    <div className="resumen-icon">💰</div>
                    <div className="resumen-content">
                        <p className="resumen-label">Ingresos Totales</p>
                        <p className="resumen-valor">
                            ${totales.ingresosTotal.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Lista de Productos */}
            {productosVendidos.length === 0 ? (
                <div className="empty-state">
                    <p>No se encontraron productos vendidos con los filtros aplicados</p>
                </div>
            ) : (
                <div className="productos-grid">
                    {productosVendidos.map(producto => (
                        <ProductoVendidoCard
                            key={producto.productoId}
                            producto={producto}
                            expandido={productoExpandido === producto.productoId}
                            onToggleExpandir={() => setProductoExpandido(
                                productoExpandido === producto.productoId ? null : producto.productoId
                            )}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}