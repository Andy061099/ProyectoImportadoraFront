import React from "react";
import "./VentaDetallesModal.css";

export default function VentaDetallesModal({ venta, onClose }) {
    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC", 4: "EUR" };
        return monedas[moneda] || "N/A";
    };

    const getTipoVentaLabel = (tipo) => {
        return tipo === 2 ? "Minorista" : "Mayorista";
    };

    const getEstadoLabel = (estado) => {
        return estado === 1 ? "Pagada" : "Abierta";
    };

    const getTipoVentaDetalleLabel = (tipo) => {
        return tipo === 2 ? "Bulto" : "Unidad";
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

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>📋 Detalles de Venta</h3>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>

                <div className="modal-body">
                    <div className="info-section">
                        <h4>Información General</h4>
                        <div className="info-grid">
                            <div className="info-item">
                                <label>Fecha:</label>
                                <span>{formatFecha(venta.fecha)}</span>
                            </div>
                            <div className="info-item">
                                <label>Cliente:</label>
                                <span>{venta.cliente || "Sin cliente"}</span>
                            </div>
                            <div className="info-item">
                                <label>Usuario:</label>
                                <span>{venta.usuarioNombre || "N/A"}</span>
                            </div>
                            <div className="info-item">
                                <label>Tipo de Venta:</label>
                                <span className={`badge-tipo-venta ${venta.tipoVenta === 2 ? "minorista" : "mayorista"}`}>
                                    {getTipoVentaLabel(venta.tipoVenta)}
                                </span>
                            </div>
                            <div className="info-item">
                                <label>Estado:</label>
                                <span className={`badge-estado ${venta.estado === 1 ? "pagada" : "abierta"}`}>
                                    {getEstadoLabel(venta.estado)}
                                </span>
                            </div>
                            <div className="info-item">
                                <label>Moneda:</label>
                                <span>{getMonedaLabel(venta.monedaDeclarada)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="resumen-financiero">
                        <div className="resumen-item">
                            <label>Total:</label>
                            <span className="monto">${venta.total.toFixed(2)}</span>
                        </div>
                        <div className="resumen-item">
                            <label>Total Pagado:</label>
                            <span className="monto pagado">${venta.totalPagado.toFixed(2)}</span>
                        </div>
                        {venta.estado === 0 && (
                            <div className="resumen-item">
                                <label>Pendiente:</label>
                                <span className="monto pendiente">
                                    ${(venta.total - venta.totalPagado).toFixed(2)}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="productos-section">
                        <h4>Productos</h4>
                        {venta.detalles && venta.detalles.length > 0 ? (
                            venta.detalles.map((detalle, index) => (
                                <div key={detalle.id} className="detalle-producto-card">
                                    <div className="detalle-header">
                                        <div>
                                            <h5>Producto {index + 1}: {detalle.nombreProducto || 'N/A'}</h5>
                                            {/* ✅ Badge tipo de venta del detalle */}
                                            <div style={{ display: 'flex', gap: '10px', marginTop: '8px', alignItems: 'center' }}>
                                                <span className={`badge-tipo-venta-detalle ${detalle.tipoVentaDetalle === 2 ? 'bulto' : 'unidad'}`}>
                                                    {detalle.tipoVentaDetalle === 2 ? '📦 Bulto' : '🔢 Unidad'}
                                                </span>
                                                {detalle.esBulto && (
                                                    <span className="badge-info-bulto">
                                                        📦 {detalle.cantProductosPorBulto} unidades/bulto
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detalle-info-grid">
                                        <div className="detalle-info-item">
                                            <label>Cantidad:</label>
                                            <span>
                                                {detalle.cantidad} {getTipoVentaDetalleLabel(detalle.tipoVentaDetalle)}
                                                {detalle.tipoVentaDetalle === 2 ? '(s)' : '(es)'}
                                                {/* ✅ Mostrar equivalencia en unidades si es bulto */}
                                                {detalle.tipoVentaDetalle === 2 && detalle.esBulto && detalle.cantProductosPorBulto > 0 && (
                                                    <small className="equivalencia" style={{ display: 'block', color: '#6c757d', fontSize: '0.85rem', marginTop: '4px' }}>
                                                        ({(detalle.cantidad * detalle.cantProductosPorBulto).toFixed(2)} unidades)
                                                    </small>
                                                )}
                                            </span>
                                        </div>
                                        <div className="detalle-info-item">
                                            <label>Precio Unitario:</label>
                                            <span>${detalle.precioUnitario.toFixed(2)}</span>
                                        </div>
                                        <div className="detalle-info-item">
                                            <label>Subtotal:</label>
                                            <span>${detalle.subtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="detalle-info-item">
                                            <label>Impuestos:</label>
                                            <span>${detalle.impuestos.toFixed(2)}</span>
                                        </div>
                                        <div className="detalle-info-item total-detalle">
                                            <label>Total:</label>
                                            <span>${(detalle.subtotal + detalle.impuestos).toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {detalle.pagos && detalle.pagos.length > 0 && (
                                        <div className="pagos-detalle">
                                            <h6>Pagos:</h6>
                                            <table className="pagos-table">
                                                <thead>
                                                    <tr>
                                                        <th>Moneda</th>
                                                        <th>Cantidad</th>
                                                        <th>Tasa</th>
                                                        <th>En USD</th>
                                                        <th>Tipo</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {detalle.pagos.map((pago, pIndex) => (
                                                        <tr key={pIndex}>
                                                            <td>
                                                                <span className="moneda-badge">
                                                                    {getMonedaLabel(pago.tipoMoneda)}
                                                                </span>
                                                            </td>
                                                            <td>{pago.cantidad.toFixed(2)}</td>
                                                            <td>{pago.tasaCambio.toFixed(2)}</td>
                                                            <td className="monto-usd">
                                                                ${pago.cantidadEnUsd.toFixed(2)}
                                                            </td>
                                                            <td>
                                                                <span className={`badge-tipo-pago ${pago.transferencia ? "transferencia" : "efectivo"}`}>
                                                                    {pago.transferencia ? "Transferencia" : "Efectivo"}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p className="no-detalles">No hay detalles disponibles</p>
                        )}
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn-secondary" onClick={onClose}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}