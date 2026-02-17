import React, { useState, useEffect } from "react";
import { createVenta } from "../api/venta.api.js";
import { getAlmacenes } from "../../almacen/api/getalalmacenes.api.js";
import { getInventarioByAlmacen } from "../../inventario/api/inventario.api.js";
import "./VentaModal.css";

export default function VentaAddModal({ onClose, onSuccess, user }) {
    const [almacenes, setAlmacenes] = useState([]);
    const [inventario, setInventario] = useState([]);
    const [formData, setFormData] = useState({
        tipoVenta: 1, // 1 = Minorista, 2 = Mayorista
        almacenId: "",
        cliente: "",
        monedaDeclarada: 1, // 1 = CUP, 2 = USD, 3 = MLC
        totalPagado: 0,
        detalles: []
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [loadingInventario, setLoadingInventario] = useState(false);

    useEffect(() => {
        fetchAlmacenes();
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

    const fetchInventario = async (almacenId) => {
        try {
            setLoadingInventario(true);
            setError(""); // Limpiar errores previos
            const data = await getInventarioByAlmacen(almacenId);

            // 👇 Debug: ver qué datos llegan
            console.log("Inventario recibido:", data);

            // Filtrar solo productos con stock y que tengan la estructura correcta
            const inventarioFiltrado = (data || []).filter(item => {
                const tieneStock = item.stockActual > 0;
                const tieneProducto = item.producto && item.producto.nombre;

                if (!tieneProducto) {
                    console.warn("Item sin producto:", item);
                }

                return tieneStock && tieneProducto;
            });

            console.log("Inventario filtrado:", inventarioFiltrado);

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
        setError(""); // Limpiar errores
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
                    cantidad: 0,
                    precioUnitario: 0,
                    impuestos: 0,
                    pagos: [{ tipoMoneda: 1, cantidad: 0 }]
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

    const handleDetalleChange = (index, field, value) => {
        setFormData(prev => {
            const newDetalles = [...prev.detalles];
            newDetalles[index] = {
                ...newDetalles[index],
                [field]: value
            };

            // Si cambia el producto, actualizar el precio
            if (field === "inventarioProductoId") {
                const producto = inventario.find(p => p.id === value);

                // 👇 Verificación más segura
                if (producto && producto.producto) {
                    const precio = prev.tipoVenta === 1
                        ? producto.producto.precioMinorista
                        : producto.producto.precioMayorista;
                    newDetalles[index].precioUnitario = precio || 0;
                } else {
                    console.warn("Producto no encontrado o sin datos de precio");
                    newDetalles[index].precioUnitario = 0;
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
            newDetalles[detalleIndex].pagos.push({ tipoMoneda: 1, cantidad: 0 });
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
            newDetalles[detalleIndex].pagos[pagoIndex][field] = value;
            return {
                ...prev,
                detalles: newDetalles
            };
        });
    };

    const calcularTotal = () => {
        return formData.detalles.reduce((total, detalle) => {
            const subtotal = detalle.cantidad * detalle.precioUnitario;
            return total + subtotal + (detalle.impuestos || 0);
        }, 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.almacenId) {
            setError("Debe seleccionar un almacén");
            return;
        }

        if (formData.detalles.length === 0) {
            setError("Debe agregar al menos un producto");
            return;
        }

        // Validar detalles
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

            // Validar pagos
            for (let j = 0; j < detalle.pagos.length; j++) {
                if (detalle.pagos[j].cantidad <= 0) {
                    setError(`Detalle ${i + 1}, Pago ${j + 1}: La cantidad debe ser mayor a 0`);
                    return;
                }
            }
        }

        try {
            setLoading(true);
            setError("");

            const dataToSend = {
                tipoVenta: parseInt(formData.tipoVenta),
                almacenId: formData.almacenId,
                cliente: formData.cliente.trim() || null,
                usuarioId: user.id,
                totalPagado: parseFloat(formData.totalPagado),
                monedaDeclarada: parseInt(formData.monedaDeclarada),
                detalles: formData.detalles.map(d => ({
                    inventarioProductoId: d.inventarioProductoId,
                    cantidad: parseFloat(d.cantidad),
                    precioUnitario: parseFloat(d.precioUnitario),
                    impuestos: parseFloat(d.impuestos) || 0,
                    pagos: d.pagos.map(p => ({
                        tipoMoneda: parseInt(p.tipoMoneda),
                        cantidad: parseFloat(p.cantidad)
                    }))
                }))
            };

            console.log("Datos a enviar:", dataToSend);

            await createVenta(dataToSend);
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al crear la venta");
        } finally {
            setLoading(false);
        }
    };

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC" };
        return monedas[moneda] || "";
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-extra-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">Nueva Venta</h2>
                    <button className="modal-close-btn" onClick={onClose}>✖</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {error && (
                            <div className="error-alert">
                                <p>{error}</p>
                            </div>
                        )}

                        {/* Datos generales */}
                        <div className="form-section">
                            <h3 className="section-title">Datos Generales</h3>

                            <div className="form-row">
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
                                        <option value="1">Minorista</option>
                                        <option value="2">Mayorista</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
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

                                <div className="form-group">
                                    <label className="form-label">Moneda Declarada</label>
                                    <select
                                        name="monedaDeclarada"
                                        value={formData.monedaDeclarada}
                                        onChange={handleChange}
                                        className="form-input"
                                    >
                                        <option value="1">CUP</option>
                                        <option value="2">USD</option>
                                        <option value="3">MLC</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Total Pagado</label>
                                    <input
                                        type="number"
                                        name="totalPagado"
                                        value={formData.totalPagado}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        className="form-input"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Productos */}
                        {formData.almacenId && (
                            <div className="form-section">
                                <div className="section-header">
                                    <h3 className="section-title">Productos</h3>
                                    <button
                                        type="button"
                                        className="btn-add-small"
                                        onClick={handleAgregarDetalle}
                                        disabled={loadingInventario || inventario.length === 0}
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
                                    const subtotal = detalle.cantidad * detalle.precioUnitario;
                                    const totalDetalle = subtotal + (detalle.impuestos || 0);

                                    return (
                                        <div key={detalleIndex} className="detalle-card">
                                            <div className="detalle-header">
                                                <h4>Producto {detalleIndex + 1}</h4>
                                                <button
                                                    type="button"
                                                    className="btn-remove"
                                                    onClick={() => handleEliminarDetalle(detalleIndex)}
                                                >
                                                    ✖
                                                </button>
                                            </div>

                                            <div className="form-row">
                                                <div className="form-group flex-2">
                                                    <label className="form-label">Producto *</label>
                                                    <select
                                                        value={detalle.inventarioProductoId}
                                                        onChange={(e) => handleDetalleChange(detalleIndex, "inventarioProductoId", e.target.value)}
                                                        required
                                                        className="form-input"
                                                    >
                                                        <option value="">Seleccione un producto</option>
                                                        {inventario && inventario.length > 0 ? (
                                                            inventario.map(item => (
                                                                <option key={item.id} value={item.id}>
                                                                    {item.producto?.nombre || 'Sin nombre'} (Stock: {item.stockActual || 0})
                                                                </option>
                                                            ))
                                                        ) : (
                                                            <option disabled>No hay productos disponibles</option>
                                                        )}
                                                    </select>
                                                </div>

                                                <div className="form-group">
                                                    <label className="form-label">Cantidad *</label>
                                                    <input
                                                        type="number"
                                                        value={detalle.cantidad}
                                                        onChange={(e) => handleDetalleChange(detalleIndex, "cantidad", e.target.value)}
                                                        step="0.01"
                                                        min="0.01"
                                                        max={producto?.stockActual || 999999}
                                                        required
                                                        className="form-input"
                                                    />
                                                </div>

                                                <div className="form-group">
                                                    <label className="form-label">Precio Unit. *</label>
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
                                                    <label className="form-label">Impuestos</label>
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
                                                <span>Subtotal: {subtotal.toFixed(2)}</span>
                                                <span>Total: {totalDetalle.toFixed(2)}</span>
                                            </div>

                                            {/* Pagos */}
                                            <div className="pagos-section">
                                                <div className="pagos-header">
                                                    <label className="form-label">Pagos *</label>
                                                    <button
                                                        type="button"
                                                        className="btn-add-mini"
                                                        onClick={() => handleAgregarPago(detalleIndex)}
                                                    >
                                                        + Pago
                                                    </button>
                                                </div>

                                                {detalle.pagos.map((pago, pagoIndex) => (
                                                    <div key={pagoIndex} className="pago-row">
                                                        <select
                                                            value={pago.tipoMoneda}
                                                            onChange={(e) => handlePagoChange(detalleIndex, pagoIndex, "tipoMoneda", e.target.value)}
                                                            className="form-input form-input-small"
                                                        >
                                                            <option value="1">CUP</option>
                                                            <option value="2">USD</option>
                                                            <option value="3">MLC</option>
                                                        </select>

                                                        <input
                                                            type="number"
                                                            value={pago.cantidad}
                                                            onChange={(e) => handlePagoChange(detalleIndex, pagoIndex, "cantidad", e.target.value)}
                                                            step="0.01"
                                                            min="0"
                                                            required
                                                            className="form-input form-input-small"
                                                            placeholder="Cantidad"
                                                        />

                                                        <span className="moneda-label">{getMonedaLabel(parseInt(pago.tipoMoneda))}</span>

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
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Total general */}
                        {formData.detalles.length > 0 && (
                            <div className="total-general">
                                <h3>Total de la Venta: {calcularTotal().toFixed(2)} {getMonedaLabel(parseInt(formData.monedaDeclarada))}</h3>
                            </div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading || formData.detalles.length === 0}
                        >
                            {loading ? "Guardando..." : "Registrar Venta"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}