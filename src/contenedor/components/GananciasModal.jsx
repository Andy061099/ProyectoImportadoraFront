import React, { useState, useEffect } from "react";
import { getDetallesByContenedor } from "../api/detalles.api.js";
import { getCostosByContenedor } from "../api/costos.api.js";
import { getTasaHoy } from "../../tasaCambiaria/api/tasacambiaria.api.js";
import "./GananciasModal.css";

export default function GananciasModal({ contenedor, onClose, onGananciasCalculadas }) {
    const [detalles, setDetalles] = useState([]);
    const [costos, setCostos] = useState([]);
    const [tasaCambiaria, setTasaCambiaria] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [ventas, setVentas] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");

                const [detallesData, costosData, tasa] = await Promise.all([
                    getDetallesByContenedor(contenedor.id),
                    getCostosByContenedor(contenedor.id),
                    getTasaHoy()
                ]);

                console.log("📦 Detalles recibidos:", detallesData);
                console.log("💰 Costos recibidos:", costosData);
                console.log("💱 Tasa cambiaria:", tasa);

                setDetalles(detallesData || []);
                setCostos(costosData || []);
                setTasaCambiaria(tasa);

                const ventasIniciales = {};
                (detallesData || []).forEach(detalle => {
                    ventasIniciales[detalle.id] = {
                        precioVenta: "",
                        moneda: 2
                    };
                });
                setVentas(ventasIniciales);

            } catch (err) {
                console.error("❌ Error al cargar datos:", err);
                setError(err.message || "Error al cargar datos");
            } finally {
                setLoading(false);
            }
        };

        if (contenedor?.id) {
            fetchData();
        }
    }, [contenedor]);

    const getTasaConversion = (moneda) => {
        if (!tasaCambiaria) return 0;

        switch (moneda) {
            case 1: return tasaCambiaria.cup || 0;
            case 2: return tasaCambiaria.usd || 1;
            case 3: return tasaCambiaria.mlc || 0;
            case 4: return tasaCambiaria.euro || 0;
            default: return 0;
        }
    };

    const convertirAUSD = (monto, moneda) => {
        if (!monto || monto === 0) return 0;
        if (!tasaCambiaria) return 0;

        const tasa = getTasaConversion(moneda);

        // Si es USD (moneda === 2), la tasa es 1, así que retornar el monto directamente
        if (moneda === 2) return monto;

        return tasa > 0 ? monto / tasa : 0;
    };

    const handleVentaChange = (detalleId, field, value) => {
        setVentas(prev => ({
            ...prev,
            [detalleId]: {
                ...prev[detalleId],
                [field]: value
            }
        }));
    };

    const calcularTotalCostos = () => {
        const total = costos.reduce((sum, costo) => {
            const montoUSD = convertirAUSD(costo.monto, costo.moneda);
            console.log(`Costo: ${costo.monto} (moneda ${costo.moneda}) = ${montoUSD} USD`);
            return sum + montoUSD;
        }, 0);
        console.log("💸 Total costos en USD:", total);
        return total;
    };

    const calcularTotalVentas = () => {
        const total = detalles.reduce((sum, detalle) => {
            const venta = ventas[detalle.id];
            if (!venta || !venta.precioVenta) return sum;

            const precioVenta = parseFloat(venta.precioVenta);
            if (isNaN(precioVenta) || precioVenta <= 0) return sum;

            const precioVentaUSD = convertirAUSD(precioVenta, parseInt(venta.moneda));

            // Buscar la cantidad correcta
            const cantidad = detalle.cantidadRecibida || detalle.cantidadActual || detalle.cantidad || 0;

            console.log(`Producto: ${detalle.nombreProducto}, Cantidad: ${cantidad}, Precio: ${precioVenta}, Precio USD: ${precioVentaUSD}`);

            const totalProducto = precioVentaUSD * cantidad;
            return sum + totalProducto;
        }, 0);

        console.log("💵 Total ventas en USD:", total);
        return total;
    };

    const calcularGanancia = () => {
        const totalVentas = calcularTotalVentas();
        const totalCostos = calcularTotalCostos();
        return totalVentas - totalCostos;
    };

    const handleConfirmar = () => {
        const tienePrecios = detalles.some(detalle => {
            const venta = ventas[detalle.id];
            return venta && venta.precioVenta && parseFloat(venta.precioVenta) > 0;
        });

        if (!tienePrecios) {
            setError("Debe ingresar al menos un precio de venta");
            return;
        }

        const totalCostos = calcularTotalCostos();
        const totalVentas = calcularTotalVentas();
        const ganancia = calcularGanancia();

        console.log("✅ Confirmando datos:", {
            costoTotal: totalCostos,
            ganancias: totalVentas,
            diferencia: ganancia
        });

        if (onGananciasCalculadas) {
            onGananciasCalculadas({
                costoTotal: totalCostos,
                ganancias: totalVentas,
                diferencia: ganancia
            });
        }

        onClose();
    };

    const totalCostos = calcularTotalCostos();
    const totalVentas = calcularTotalVentas();
    const ganancia = calcularGanancia();

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-extra-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h2 className="modal-title">🧮 Calcular Ganancias</h2>
                        <p className="modal-subtitle">{contenedor.codigo} - {contenedor.nombreContenedor}</p>
                    </div>
                    <button className="modal-close-btn" onClick={onClose}>
                        ✖
                    </button>
                </div>

                <div className="modal-body">
                    {error && (
                        <div className="error-alert">
                            <p>{error}</p>
                        </div>
                    )}

                    <div className="resumen-financiero">
                        <div className="resumen-card costos-card">
                            <span className="resumen-label">Costos Totales</span>
                            <span className="resumen-valor">
                                ${(totalCostos || 0).toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </span>
                        </div>

                        <div className="resumen-card ventas-card">
                            <span className="resumen-label">Ingresos por Ventas</span>
                            <span className="resumen-valor">
                                ${(totalVentas || 0).toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </span>
                        </div>

                        <div className={`resumen-card ganancia-card ${ganancia >= 0 ? 'positiva' : 'negativa'}`}>
                            <span className="resumen-label">
                                {ganancia >= 0 ? '📈 Ganancia Neta' : '📉 Pérdida Neta'}
                            </span>
                            <span className="resumen-valor">
                                ${(ganancia || 0).toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </span>
                        </div>
                    </div>

                    {loading ? (
                        <div className="loading-state">
                            <p>Cargando productos...</p>
                        </div>
                    ) : detalles.length === 0 ? (
                        <div className="empty-state">
                            <p>No hay productos en este contenedor</p>
                        </div>
                    ) : (
                        <>
                            <div className="instrucciones">
                                <p>Ingrese el precio de venta unitario para cada producto:</p>
                            </div>

                            <div className="table-wrapper">
                                <div className="table-scroll">
                                    <table className="ganancias-table">
                                        <thead>
                                            <tr>
                                                <th>Producto</th>
                                                <th>Cantidad</th>
                                                <th>Precio Venta</th>
                                                <th>Moneda</th>
                                                <th>Precio USD</th>
                                                <th>Total USD</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {detalles.map((detalle) => {
                                                const venta = ventas[detalle.id] || { precioVenta: "", moneda: 2 };
                                                const precioVenta = parseFloat(venta.precioVenta) || 0;
                                                const precioVentaUSD = convertirAUSD(precioVenta, parseInt(venta.moneda));

                                                // Buscar el nombre del producto
                                                const nombreProducto = detalle.nombreProducto ||
                                                    detalle.producto?.nombre ||
                                                    "Producto sin nombre";

                                                // Buscar la cantidad
                                                const cantidad = detalle.cantidadRecibida ||
                                                    detalle.cantidadActual ||
                                                    detalle.cantidad ||
                                                    0;

                                                const totalProductoUSD = precioVentaUSD * cantidad;

                                                return (
                                                    <tr key={detalle.id}>
                                                        <td>
                                                            <strong>{nombreProducto}</strong>
                                                            {cantidad === 0 && (
                                                                <span style={{ color: 'red', fontSize: '11px', display: 'block' }}>
                                                                    ⚠️ Sin cantidad
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="cantidad-cell">
                                                            {cantidad.toLocaleString('es-ES', {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2
                                                            })}
                                                        </td>
                                                        <td>
                                                            <input
                                                                type="number"
                                                                className="input-precio"
                                                                placeholder="0.00"
                                                                step="0.01"
                                                                min="0"
                                                                value={venta.precioVenta}
                                                                onChange={(e) => handleVentaChange(
                                                                    detalle.id,
                                                                    'precioVenta',
                                                                    e.target.value
                                                                )}
                                                            />
                                                        </td>
                                                        <td>
                                                            <select
                                                                className="select-moneda"
                                                                value={venta.moneda}
                                                                onChange={(e) => handleVentaChange(
                                                                    detalle.id,
                                                                    'moneda',
                                                                    e.target.value
                                                                )}
                                                            >
                                                                <option value="1">CUP</option>
                                                                <option value="2">USD</option>
                                                                <option value="3">MLC</option>
                                                                <option value="4">EUR</option>
                                                            </select>
                                                        </td>
                                                        <td className="precio-usd-cell">
                                                            {precioVenta > 0 ? (
                                                                <span className="conversion-badge">
                                                                    ${(precioVentaUSD || 0).toLocaleString('es-ES', {
                                                                        minimumFractionDigits: 2,
                                                                        maximumFractionDigits: 2
                                                                    })}
                                                                </span>
                                                            ) : (
                                                                <span className="text-muted">-</span>
                                                            )}
                                                        </td>
                                                        <td className="total-cell">
                                                            {precioVenta > 0 ? (
                                                                <strong>
                                                                    ${(totalProductoUSD || 0).toLocaleString('es-ES', {
                                                                        minimumFractionDigits: 2,
                                                                        maximumFractionDigits: 2
                                                                    })}
                                                                </strong>
                                                            ) : (
                                                                <span className="text-muted">-</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                    {tasaCambiaria && (
                        <div className="tasa-info">
                            <p className="tasa-info-text">
                                <strong>Tasas del día:</strong> 1 USD = {tasaCambiaria.cup?.toFixed(2) || 'N/A'} CUP |
                                1 USD = {tasaCambiaria.mlc?.toFixed(2) || 'N/A'} MLC |
                                1 USD = {tasaCambiaria.euro?.toFixed(2) || 'N/A'} EUR
                            </p>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <button className="btn-secondary" onClick={onClose}>
                        Cancelar
                    </button>
                    <button className="btn-primary" onClick={handleConfirmar}>
                        Confirmar y Guardar
                    </button>
                </div>
            </div>
        </div>
    );
}