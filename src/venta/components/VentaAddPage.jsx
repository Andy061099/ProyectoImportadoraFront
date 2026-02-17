import React, { useState, useEffect } from "react";
import { createVenta } from "../api/venta.api.js";
import { getAlmacenes } from "../../almacen/api/getalalmacenes.api.js";
import { getInventarioByAlmacen } from "../../inventario/api/inventario.api.js";
import { getTasaHoy } from "../../tasaCambiaria/api/tasacambiaria.api.js";
import "./VentaAddPage.css";

export default function VentaAddPage({ onVolver, onSuccess, user }) {
    const [almacenes, setAlmacenes] = useState([]);
    const [inventario, setInventario] = useState([]);
    const [tasaCambio, setTasaCambio] = useState(null);
    const [formData, setFormData] = useState({
        tipoVenta: 2, // 2 = Minorista
        almacenId: "",
        cliente: "",
        detalles: []
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [loadingInventario, setLoadingInventario] = useState(false);
    const [loadingTasa, setLoadingTasa] = useState(false);

    useEffect(() => {
        fetchAlmacenes();
        fetchTasaDelDia();
    }, []);

    const fetchAlmacenes = async () => {
        try {
            const data = await getAlmacenes();
            setAlmacenes(data || []);
        } catch (err) {
            console.error(err);
            setError("Error al cargar almacenes");
        }
    };

    const fetchTasaDelDia = async () => {
        try {
            setLoadingTasa(true);
            const tasa = await getTasaHoy();
            setTasaCambio(tasa);
        } catch (err) {
            console.error(err);
            setError("⚠️ No hay tasa de cambio registrada para hoy. Por favor, contacte al administrador.");
        } finally {
            setLoadingTasa(false);
        }
    };

    const fetchInventario = async (almacenId) => {
        try {
            setLoadingInventario(true);
            setError("");
            const data = await getInventarioByAlmacen(almacenId);

            const inventarioFiltrado = (data || []).filter(item => {
                const tieneStock = item.stockActual > 0;
                const tieneProducto = item.producto && item.producto.nombre;
                return tieneStock && tieneProducto;
            });

            setInventario(inventarioFiltrado);

            if (inventarioFiltrado.length === 0) {
                setError("No hay productos disponibles con stock en este almacén");
            }
        } catch (err) {
            console.error("Error en fetchInventario:", err);
            setError("Error al cargar inventario");
            setInventario([]);
        } finally {
            setLoadingInventario(false);
        }
    };

    const handleAlmacenChange = (e) => {
        const almacenId = e.target.value;
        setFormData(prev => ({
            ...prev,
            almacenId,
            detalles: []
        }));
        setInventario([]);
        setError("");
        if (almacenId) {
            fetchInventario(almacenId);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAgregarDetalle = () => {
        setFormData(prev => ({
            ...prev,
            detalles: [
                ...prev.detalles,
                {
                    inventarioProductoId: "",
                    tipoVentaDetalle: 1, // 1 = Unidad por defecto
                    cantidad: 1,
                    precioUnitario: 0,
                    impuestos: 0,
                    esBulto: false,
                    cantProductosPorBulto: 0,
                    pagos: [{ tipoMoneda: 2, cantidad: 0, transferencia: false }]
                }
            ]
        }));
    };

    const handleEliminarDetalle = (index) => {
        setFormData(prev => ({
            ...prev,
            detalles: prev.detalles.filter((_, i) => i !== index)
        }));
    };

    // ✅ FUNCIÓN CORREGIDA: Calcula el subtotal considerando si es bulto o unidad
    const calcularSubtotalDetalle = (detalle) => {
        if (parseInt(detalle.tipoVentaDetalle) === 2) {
            // Si vende por bultos: cantidad_bultos * productos_por_bulto * precio_unitario
            return (detalle.cantidad || 0) * (detalle.cantProductosPorBulto || 0) * (detalle.precioUnitario || 0);
        } else {
            // Si vende por unidades: cantidad * precio_unitario
            return (detalle.cantidad || 0) * (detalle.precioUnitario || 0);
        }
    };

    const handleDetalleChange = (index, field, value) => {
        setFormData(prev => {
            const newDetalles = [...prev.detalles];
            newDetalles[index] = {
                ...newDetalles[index],
                [field]: value
            };

            if (field === "inventarioProductoId") {
                const producto = inventario.find(p => p.id === value);

                if (producto && producto.producto) {
                    const precio = parseInt(prev.tipoVenta) === 2
                        ? producto.producto.precioMinorista
                        : producto.producto.precioMayorista;

                    newDetalles[index].precioUnitario = precio || 0;
                    newDetalles[index].esBulto = producto.esBulto || false;
                    newDetalles[index].cantProductosPorBulto = producto.cantProductosPorBulto || 0;

                    // Si el producto es bulto, por defecto vender por unidad
                    newDetalles[index].tipoVentaDetalle = 1;
                    newDetalles[index].cantidad = 1;

                    // ✅ Calcular total usando la función corregida
                    const subtotal = calcularSubtotalDetalle(newDetalles[index]);
                    const totalDetalle = subtotal + (newDetalles[index].impuestos || 0);

                    if (newDetalles[index].pagos.length === 1) {
                        newDetalles[index].pagos[0].cantidad = totalDetalle;
                    }
                }
            }

            // Cuando cambia tipo de venta (Unidad/Bulto), resetear cantidad
            if (field === "tipoVentaDetalle") {
                newDetalles[index].cantidad = 1;

                // ✅ Recalcular el pago automático usando la función corregida
                const subtotal = calcularSubtotalDetalle(newDetalles[index]);
                const totalDetalle = subtotal + (newDetalles[index].impuestos || 0);

                if (newDetalles[index].pagos.length === 1) {
                    newDetalles[index].pagos[0].cantidad = totalDetalle;
                }
            }

            // Auto-ajustar pagos cuando cambia cantidad, precio o impuestos
            if (field === "cantidad" || field === "impuestos" || field === "precioUnitario") {
                // ✅ Usar la función corregida para calcular el subtotal
                const subtotal = calcularSubtotalDetalle(newDetalles[index]);
                const totalDetalle = subtotal + (newDetalles[index].impuestos || 0);

                if (newDetalles[index].pagos.length === 1) {
                    newDetalles[index].pagos[0].cantidad = totalDetalle;
                }
            }

            return {
                ...prev,
                detalles: newDetalles
            };
        });
    };

    const handleAgregarPago = (detalleIndex) => {
        setFormData(prev => {
            const newDetalles = [...prev.detalles];
            newDetalles[detalleIndex].pagos.push({ tipoMoneda: 2, cantidad: 0, transferencia: false });
            return {
                ...prev,
                detalles: newDetalles
            };
        });
    };

    const handleEliminarPago = (detalleIndex, pagoIndex) => {
        setFormData(prev => {
            const newDetalles = [...prev.detalles];
            newDetalles[detalleIndex].pagos = newDetalles[detalleIndex].pagos.filter((_, i) => i !== pagoIndex);
            return {
                ...prev,
                detalles: newDetalles
            };
        });
    };

    const handlePagoChange = (detalleIndex, pagoIndex, field, value) => {
        setFormData(prev => {
            const newDetalles = [...prev.detalles];
            newDetalles[detalleIndex].pagos[pagoIndex][field] = field === "transferencia" ? value === "true" : value;
            return {
                ...prev,
                detalles: newDetalles
            };
        });
    };

    const convertirAUsd = (cantidad, tipoMoneda) => {
        if (!tasaCambio) return 0;

        switch (parseInt(tipoMoneda)) {
            case 1: return cantidad / tasaCambio.cup;
            case 2: return cantidad;
            case 3: return cantidad / tasaCambio.mlc;
            case 4: return cantidad / tasaCambio.euro;
            default: return cantidad;
        }
    };

    // ✅ FUNCIÓN CORREGIDA: Usar calcularSubtotalDetalle
    const calcularTotalEnUsd = () => {
        return formData.detalles.reduce((total, detalle) => {
            const subtotal = calcularSubtotalDetalle(detalle);
            return total + subtotal + (detalle.impuestos || 0);
        }, 0);
    };

    const calcularPagosEnUsd = (detalle) => {
        return detalle.pagos.reduce((sum, pago) => {
            return sum + convertirAUsd(parseFloat(pago.cantidad) || 0, pago.tipoMoneda);
        }, 0);
    };

    const validarPagosDetalle = (detalle) => {
        const subtotal = calcularSubtotalDetalle(detalle);
        const totalDetalle = subtotal + (detalle.impuestos || 0);
        const totalPagosUsd = calcularPagosEnUsd(detalle);

        return totalPagosUsd <= totalDetalle + 0.01;
    };

    const calcularResumenPagos = () => {
        const resumen = {};

        formData.detalles.forEach(detalle => {
            detalle.pagos.forEach(pago => {
                const moneda = getMonedaLabel(parseInt(pago.tipoMoneda));
                if (!resumen[moneda]) {
                    resumen[moneda] = 0;
                }
                resumen[moneda] += parseFloat(pago.cantidad) || 0;
            });
        });

        return resumen;
    };

    const calcularTotalPagadoEnUsd = () => {
        return formData.detalles.reduce((total, detalle) => {
            return total + calcularPagosEnUsd(detalle);
        }, 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!tasaCambio) {
            setError("No hay tasa de cambio registrada para hoy. No se puede procesar la venta.");
            return;
        }

        if (!formData.almacenId) {
            setError("Debe seleccionar un almacén");
            return;
        }

        if (formData.detalles.length === 0) {
            setError("Debe agregar al menos un producto");
            return;
        }

        for (let i = 0; i < formData.detalles.length; i++) {
            const detalle = formData.detalles[i];

            if (!detalle.inventarioProductoId) {
                setError(`Detalle ${i + 1}: Debe seleccionar un producto`);
                return;
            }

            if (detalle.cantidad <= 0) {
                setError(`Detalle ${i + 1}: La cantidad debe ser mayor a 0`);
                return;
            }

            if (detalle.precioUnitario <= 0) {
                setError(`Detalle ${i + 1}: El precio debe ser mayor a 0`);
                return;
            }

            if (detalle.pagos.length === 0) {
                setError(`Detalle ${i + 1}: Debe agregar al menos un pago`);
                return;
            }

            if (!validarPagosDetalle(detalle)) {
                const subtotal = calcularSubtotalDetalle(detalle);
                const totalDetalle = subtotal + (detalle.impuestos || 0);
                const totalPagosUsd = calcularPagosEnUsd(detalle);

                setError(`Detalle ${i + 1}: El total de pagos (${totalPagosUsd.toFixed(2)} USD) excede el total del producto (${totalDetalle.toFixed(2)} USD)`);
                return;
            }

            for (let j = 0; j < detalle.pagos.length; j++) {
                if (detalle.pagos[j].cantidad < 0) {
                    setError(`Detalle ${i + 1}, Pago ${j + 1}: La cantidad no puede ser negativa`);
                    return;
                }
            }
        }

        try {
            setLoading(true);
            setError("");

            const totalPagadoEnUsd = calcularTotalPagadoEnUsd();
            const totalVentaEnUsd = calcularTotalEnUsd();

            const dataToSend = {
                tipoVenta: parseInt(formData.tipoVenta),
                almacenId: formData.almacenId,
                cliente: formData.cliente.trim() || null,
                usuarioId: user.id,
                totalPagado: totalPagadoEnUsd,
                monedaDeclarada: 2, // Siempre USD
                detalles: formData.detalles.map(d => ({
                    inventarioProductoId: d.inventarioProductoId,
                    tipoVentaDetalle: parseInt(d.tipoVentaDetalle),
                    cantidad: parseFloat(d.cantidad),
                    precioUnitario: parseFloat(d.precioUnitario),
                    impuestos: parseFloat(d.impuestos) || 0,
                    pagos: d.pagos.map(p => ({
                        transferencia: p.transferencia,
                        tipoMoneda: parseInt(p.tipoMoneda),
                        cantidad: parseFloat(p.cantidad)
                    }))
                }))
            };

            console.log("Datos a enviar:", dataToSend);

            await createVenta(dataToSend);

            if (totalPagadoEnUsd < totalVentaEnUsd) {
                alert(`Venta registrada con consignación. Monto pendiente: $${(totalVentaEnUsd - totalPagadoEnUsd).toFixed(2)} USD`);
            }

            onSuccess();
            onVolver();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al crear la venta");
        } finally {
            setLoading(false);
        }
    };

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC", 4: "EUR" };
        return monedas[moneda] || "";
    };

    const getEstadoPago = () => {
        const total = calcularTotalEnUsd();
        const pagado = calcularTotalPagadoEnUsd();

        if (pagado >= total) return { tipo: 'completo', texto: 'Pago Completo ✓' };
        if (pagado > 0) return { tipo: 'parcial', texto: 'Pago Parcial (se creará consignación)' };
        return { tipo: 'sin-pago', texto: 'Sin Pago' };
    };

    return (
        <div className="venta-add-page">
            <div className="page-header-with-back">
                <button className="btn-back" onClick={onVolver}>
                    ← Volver a Ventas
                </button>
                <h2>Nueva Venta</h2>
            </div>

            {loadingTasa ? (
                <div className="tasa-indicator loading">Cargando tasa de cambio...</div>
            ) : tasaCambio ? (
                <div className="tasa-indicator success">
                    <h4>📊 Tasa de Cambio del Día:</h4>
                    <div className="tasa-values">
                        <span>1 USD = {tasaCambio.cup} CUP</span>
                        <span>1 USD = {tasaCambio.mlc} MLC</span>
                        {tasaCambio.euro > 0 && <span>1 USD = {tasaCambio.euro} EUR</span>}
                    </div>
                </div>
            ) : (
                <div className="tasa-indicator error">
                    ⚠️ No hay tasa de cambio registrada para hoy
                </div>
            )}

            <form onSubmit={handleSubmit} className="venta-form">
                {error && (
                    <div className="error-alert">
                        <p>{error}</p>
                    </div>
                )}

                <div className="form-section">
                    <h3 className="section-title">Datos Generales</h3>

                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label">
                                Almacén <span className="required">*</span>
                            </label>
                            <select
                                name="almacenId"
                                value={formData.almacenId}
                                onChange={handleAlmacenChange}
                                required
                                className="form-input"
                            >
                                <option value="">Seleccione un almacén</option>
                                {almacenes.map(almacen => (
                                    <option key={almacen.id} value={almacen.id}>
                                        {almacen.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Tipo de Venta</label>
                            <select
                                name="tipoVenta"
                                value={formData.tipoVenta}
                                onChange={handleChange}
                                className="form-input"
                            >
                                <option value="2">Minorista</option>
                                <option value="1">Mayorista</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Cliente</label>
                            <input
                                type="text"
                                name="cliente"
                                value={formData.cliente}
                                onChange={handleChange}
                                className="form-input"
                                placeholder="Nombre del cliente (opcional)"
                            />
                        </div>
                    </div>
                </div>

                {formData.almacenId && (
                    <div className="form-section">
                        <div className="section-header">
                            <h3 className="section-title">Productos</h3>
                            <button
                                type="button"
                                className="btn-add"
                                onClick={handleAgregarDetalle}
                                disabled={loadingInventario || inventario.length === 0 || !tasaCambio}
                            >
                                + Agregar Producto
                            </button>
                        </div>

                        {loadingInventario && <p>Cargando inventario...</p>}

                        {!loadingInventario && inventario.length === 0 && (
                            <p className="text-muted">No hay productos en stock en este almacén</p>
                        )}

                        {formData.detalles.map((detalle, detalleIndex) => {
                            const producto = inventario.find(p => p.id === detalle.inventarioProductoId);

                            // ✅ Usar la función corregida para calcular subtotal
                            const subtotal = calcularSubtotalDetalle(detalle);
                            const totalDetalle = subtotal + (detalle.impuestos || 0);
                            const totalPagosUsd = calcularPagosEnUsd(detalle);
                            const pagosCubrenTotal = Math.abs(totalPagosUsd - totalDetalle) <= 0.01;
                            const pagosNoExceden = validarPagosDetalle(detalle);

                            // ✅ Calcular stock máximo según tipo de venta
                            let stockMaximo = 999999;
                            if (producto) {
                                if (parseInt(detalle.tipoVentaDetalle) === 2 && producto.esBulto && producto.cantProductosPorBulto > 0) {
                                    // Si vende por bultos, el máximo es stock / unidades por bulto
                                    stockMaximo = Math.floor(producto.stockActual / producto.cantProductosPorBulto);
                                } else {
                                    // Si vende por unidades, el máximo es el stock actual
                                    stockMaximo = producto.stockActual;
                                }
                            }

                            return (
                                <div key={detalleIndex} className="detalle-card">
                                    <div className="detalle-header">
                                        <h4>Producto {detalleIndex + 1}</h4>
                                        <button
                                            type="button"
                                            className="btn-remove"
                                            onClick={() => handleEliminarDetalle(detalleIndex)}
                                        >
                                            ✖ Eliminar
                                        </button>
                                    </div>

                                    <div className="form-grid">
                                        <div className="form-group span-2">
                                            <label className="form-label">Producto *</label>
                                            <select
                                                value={detalle.inventarioProductoId}
                                                onChange={(e) => handleDetalleChange(detalleIndex, "inventarioProductoId", e.target.value)}
                                                required
                                                className="form-input"
                                            >
                                                <option value="">Seleccione un producto</option>
                                                {inventario.map(item => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.producto?.nombre || 'Sin nombre'}
                                                        {item.esBulto && ` (${item.cantProductosPorBulto} unidades/bulto)`}
                                                        {` - Stock: ${item.stockActual || 0} unidades`}
                                                        {item.esBulto && item.cantProductosPorBulto > 0 &&
                                                            ` (${Math.floor(item.stockActual / item.cantProductosPorBulto)} bultos completos)`
                                                        }
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* ✅ Selector tipo de venta (Unidad/Bulto) */}
                                        {detalle.esBulto && detalle.cantProductosPorBulto > 0 && (
                                            <div className="form-group">
                                                <label className="form-label">Vender por:</label>
                                                <select
                                                    value={detalle.tipoVentaDetalle || 1}
                                                    onChange={(e) => handleDetalleChange(detalleIndex, "tipoVentaDetalle", e.target.value)}
                                                    className="form-input"
                                                >
                                                    <option value="1">🔢 Unidades</option>
                                                    <option value="2">📦 Bultos</option>
                                                </select>
                                            </div>
                                        )}

                                        <div className="form-group">
                                            <label className="form-label">
                                                Cantidad *
                                                {parseInt(detalle.tipoVentaDetalle) === 2 ? " (en bultos)" : " (en unidades)"}
                                            </label>
                                            <input
                                                type="number"
                                                value={detalle.cantidad}
                                                onChange={(e) => handleDetalleChange(detalleIndex, "cantidad", e.target.value)}
                                                step="0.01"
                                                min="0.01"
                                                max={stockMaximo}
                                                required
                                                className="form-input"
                                            />
                                            {/* ✅ Mostrar equivalencia en unidades si vende por bultos */}
                                            {parseInt(detalle.tipoVentaDetalle) === 2 && detalle.esBulto && detalle.cantProductosPorBulto > 0 && (
                                                <small className="form-hint">
                                                    = {(parseFloat(detalle.cantidad) * detalle.cantProductosPorBulto).toFixed(2)} unidades
                                                </small>
                                            )}
                                            {producto && (
                                                <small className="form-hint">
                                                    Stock disponible: {stockMaximo} {parseInt(detalle.tipoVentaDetalle) === 2 ? 'bultos' : 'unidades'}
                                                </small>
                                            )}
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Precio Unit. (USD) *</label>
                                            <input
                                                type="number"
                                                value={detalle.precioUnitario}
                                                onChange={(e) => handleDetalleChange(detalleIndex, "precioUnitario", e.target.value)}
                                                step="0.01"
                                                min="0"
                                                required
                                                className="form-input"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Impuestos (USD)</label>
                                            <input
                                                type="number"
                                                value={detalle.impuestos}
                                                onChange={(e) => handleDetalleChange(detalleIndex, "impuestos", e.target.value)}
                                                step="0.01"
                                                min="0"
                                                className="form-input"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    </div>

                                    <div className="detalle-total">
                                        <span>Subtotal: ${subtotal.toFixed(2)}</span>
                                        <span>Total: ${totalDetalle.toFixed(2)}</span>
                                        <span style={{
                                            color: pagosCubrenTotal ? '#28a745' : totalPagosUsd > 0 ? '#ffc107' : '#dc3545',
                                            fontWeight: 'bold'
                                        }}>
                                            Pagado (USD): ${totalPagosUsd.toFixed(2)}
                                            {pagosCubrenTotal ? ' ✓' : totalPagosUsd > 0 ? ' ⚠️' : ' ✗'}
                                            {!pagosNoExceden && ' (EXCEDE)'}
                                        </span>
                                    </div>

                                    <div className="pagos-section">
                                        <div className="pagos-header">
                                            <label className="form-label">
                                                Pagos *
                                                <span className="hint-text"> (El pago puede ser parcial o total, pero no debe exceder el total del producto)</span>
                                            </label>
                                            <button
                                                type="button"
                                                className="btn-add-mini"
                                                onClick={() => handleAgregarPago(detalleIndex)}
                                            >
                                                + Pago
                                            </button>
                                        </div>

                                        {detalle.pagos.map((pago, pagoIndex) => {
                                            const cantidadEnUsd = convertirAUsd(parseFloat(pago.cantidad) || 0, pago.tipoMoneda);

                                            return (
                                                <div key={pagoIndex} className="pago-row">
                                                    <select
                                                        value={pago.tipoMoneda}
                                                        onChange={(e) => handlePagoChange(detalleIndex, pagoIndex, "tipoMoneda", e.target.value)}
                                                        className="form-input form-input-small"
                                                    >
                                                        <option value="1">CUP</option>
                                                        <option value="2">USD</option>
                                                        <option value="3">MLC</option>
                                                        <option value="4">EUR</option>
                                                    </select>

                                                    <input
                                                        type="number"
                                                        value={pago.cantidad}
                                                        onChange={(e) => handlePagoChange(detalleIndex, pagoIndex, "cantidad", e.target.value)}
                                                        step="0.01"
                                                        min="0"
                                                        className="form-input form-input-small"
                                                        placeholder="Cantidad"
                                                    />

                                                    <span className="moneda-label">
                                                        {getMonedaLabel(parseInt(pago.tipoMoneda))}
                                                    </span>

                                                    <span className="conversion-label">
                                                        ≈ ${cantidadEnUsd.toFixed(2)} USD
                                                    </span>

                                                    <select
                                                        value={pago.transferencia}
                                                        onChange={(e) => handlePagoChange(detalleIndex, pagoIndex, "transferencia", e.target.value)}
                                                        className="form-input form-input-small"
                                                    >
                                                        <option value="false">Efectivo</option>
                                                        <option value="true">Transferencia</option>
                                                    </select>

                                                    {detalle.pagos.length > 1 && (
                                                        <button
                                                            type="button"
                                                            className="btn-remove-mini"
                                                            onClick={() => handleEliminarPago(detalleIndex, pagoIndex)}
                                                        >
                                                            ✖
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {formData.detalles.length > 0 && (
                    <>
                        <div className="total-general">
                            <h3>Total de la Venta: ${calcularTotalEnUsd().toFixed(2)} USD</h3>
                            <p className="total-pagado">Total Pagado: ${calcularTotalPagadoEnUsd().toFixed(2)} USD</p>
                            <p className={`estado-pago estado-${getEstadoPago().tipo}`}>
                                {getEstadoPago().texto}
                            </p>
                            {calcularTotalPagadoEnUsd() < calcularTotalEnUsd() && (
                                <p className="monto-pendiente">
                                    Monto Pendiente (Consignación): ${(calcularTotalEnUsd() - calcularTotalPagadoEnUsd()).toFixed(2)} USD
                                </p>
                            )}
                        </div>

                        <div className="resumen-pagos">
                            <h4>📊 Resumen de Pagos Recibidos por Moneda:</h4>
                            <div className="resumen-items">
                                {Object.entries(calcularResumenPagos()).map(([moneda, total]) => {
                                    const totalEnUsd = convertirAUsd(total,
                                        moneda === "CUP" ? 1 : moneda === "USD" ? 2 : moneda === "MLC" ? 3 : 4
                                    );

                                    return (
                                        <div key={moneda} className="resumen-item">
                                            <span className="resumen-moneda">{moneda}:</span>
                                            <span className="resumen-monto">{total.toFixed(2)}</span>
                                            <span className="resumen-conversion">≈ ${totalEnUsd.toFixed(2)} USD</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}

                <div className="form-actions">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={onVolver}
                        disabled={loading}
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={loading || formData.detalles.length === 0 || !tasaCambio}
                    >
                        {loading ? "Guardando..." : "Registrar Venta"}
                    </button>
                </div>
            </form>
        </div>
    );
}