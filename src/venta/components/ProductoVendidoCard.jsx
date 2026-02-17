import React from "react";
import "./ProductosVendidos.css";

export default function ProductoVendidoCard({ producto, expandido, onToggleExpandir }) {
    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getTipoVentaLabel = (tipo) => {
        return tipo === 1 ? "Unidad" : "Bulto";
    };

    return (
        <div className="producto-vendido-card">
            <div className="card-header" onClick={onToggleExpandir}>
                <div className="card-header-left">
                    <h3 className="producto-nombre">{producto.productoNombre}</h3>
                    <span className="producto-codigo">{producto.codigoProducto}</span>
                </div>
                <button className="btn-expandir">
                    {expandido ? "▼" : "▶"}
                </button>
            </div>

            <div className="card-stats">
                <div className="stat-item">
                    <span className="stat-label">Unidades Vendidas:</span>
                    <span className="stat-value">{producto.cantidadTotalVendida.toLocaleString('es-ES', { maximumFractionDigits: 0 })}</span>
                </div>

                <div className="stat-item">
                    <span className="stat-label">Cantidad de Ventas:</span>
                    <span className="stat-value">{producto.cantidadVentas}</span>
                </div>

                <div className="stat-item">
                    <span className="stat-label">Total Vendido:</span>
                    <span className="stat-value precio-total">
                        ${producto.totalVendido.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>

                <div className="stat-item">
                    <span className="stat-label">Total Pagado:</span>
                    <span className="stat-value precio-pagado">
                        ${producto.totalPagado.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>

                <div className="stat-item">
                    <span className="stat-label">Precio Promedio:</span>
                    <span className="stat-value">
                        ${producto.precioPromedio.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                </div>
            </div>

            {expandido && (
                <div className="card-detalles">
                    <h4 className="detalles-titulo">📋 Detalles de Ventas</h4>
                    <div className="tabla-detalles-scroll">
                        <table className="tabla-detalles">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Cliente</th>
                                    <th>Cantidad</th>
                                    <th>Tipo</th>
                                    <th>Precio Unit.</th>
                                    <th>Subtotal</th>
                                    <th>Impuestos</th>
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {producto.ventas.map((venta, idx) => (
                                    <tr key={idx}>
                                        <td>{formatFecha(venta.fecha)}</td>
                                        <td>{venta.cliente || "Sin cliente"}</td>
                                        <td>
                                            {venta.cantidad} ({venta.cantidadEnUnidades.toLocaleString('es-ES', { maximumFractionDigits: 0 })} unidades)
                                        </td>
                                        <td>
                                            <span className={`badge-tipo ${venta.tipoVenta === 2 ? 'bulto' : 'unidad'}`}>
                                                {getTipoVentaLabel(venta.tipoVenta)}
                                            </span>
                                        </td>
                                        <td className="precio-cell">
                                            ${venta.precioUnitario.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="precio-cell">
                                            ${venta.subtotal.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="precio-cell">
                                            ${venta.impuestos.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="precio-cell total-cell">
                                            ${venta.totalDetalle.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}