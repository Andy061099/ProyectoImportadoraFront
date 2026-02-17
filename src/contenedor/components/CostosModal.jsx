import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import { getCostosByContenedor, createCosto, deleteCosto } from "../api/costos.api.js";
import { getTasaHoy } from "../../tasaCambiaria/api/tasacambiaria.api.js";
import "./CostosModal.css";

export default function CostosModal({ contenedor, onClose, onCostosActualizados }) {
    const { user } = useContext(AuthContext);
    const [costos, setCostos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [tasaCambiaria, setTasaCambiaria] = useState(null);

    const [formData, setFormData] = useState({
        moneda: 1,
        monto: "",
        observaciones: "",
        transferencia: false // 👈 NUEVO
    });

    const fetchTasaCambiaria = async () => {
        try {
            const tasa = await getTasaHoy();
            setTasaCambiaria(tasa);
        } catch (err) {
            console.error("Error al cargar tasa cambiaria:", err);
            setError("No se pudo cargar la tasa de cambio del día. Por favor, registre una tasa cambiaria.");
        }
    };

    const fetchCostos = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getCostosByContenedor(contenedor.id);
            setCostos(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar costos");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (contenedor?.id) {
            fetchTasaCambiaria();
            fetchCostos();
        }
    }, [contenedor]);

    const getTasaConversion = (moneda) => {
        if (!tasaCambiaria) return 0;

        switch (moneda) {
            case 1: return tasaCambiaria.cup;
            case 2: return tasaCambiaria.usd;
            case 3: return tasaCambiaria.mlc;
            case 4: return tasaCambiaria.euro;
            default: return 0;
        }
    };

    const convertirAUSD = (monto, moneda) => {
        if (!tasaCambiaria) return 0;
        const tasa = getTasaConversion(moneda);
        return tasa > 0 ? monto / tasa : 0;
    };

    const calcularTotalUSD = () => {
        if (!tasaCambiaria) return 0;

        return costos.reduce((total, costo) => {
            return total + convertirAUSD(costo.monto, costo.moneda);
        }, 0);
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value // 👈 NUEVO: manejar checkbox
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!tasaCambiaria) {
            setError("No hay tasa de cambio registrada para hoy. Por favor, registre una tasa cambiaria.");
            return;
        }

        try {
            setError("");

            await createCosto({
                contenedorId: contenedor.id,
                moneda: parseInt(formData.moneda),
                monto: parseFloat(formData.monto),
                observaciones: formData.observaciones || "",
                transferencia: formData.transferencia // 👈 NUEVO
            });

            setFormData({ moneda: 1, monto: "", observaciones: "", transferencia: false });
            setShowForm(false);
            await fetchCostos();

            if (onCostosActualizados) {
                onCostosActualizados();
            }
        } catch (err) {
            console.error("Error completo:", err);
            setError(err.message || "Error al crear costo");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("¿Está seguro de eliminar este costo?")) return;

        try {
            setError("");
            await deleteCosto(id);
            await fetchCostos();

            if (onCostosActualizados) {
                onCostosActualizados();
            }
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al eliminar costo");
        }
    };

    const getMonedaLabel = (moneda) => {
        const monedas = { 1: "CUP", 2: "USD", 3: "MLC", 4: "EUR" };
        return monedas[moneda] || "N/A";
    };

    const totalUSD = calcularTotalUSD();

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-extra-large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h2 className="modal-title">Costos del Contenedor</h2>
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

                    {!loading && costos.length > 0 && tasaCambiaria && (
                        <div className="total-usd-banner">
                            <span className="total-label">Total de Gastos (USD)</span>
                            <span className="total-valor">
                                ${totalUSD.toLocaleString('es-ES', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </span>
                        </div>
                    )}

                    {user?.rol?.toLowerCase() === "admin" && (
                        <div className="costos-header">
                            <button
                                className="btn-primary"
                                onClick={() => setShowForm(!showForm)}
                            >
                                {showForm ? "Cancelar" : "+ Agregar Costo"}
                            </button>
                        </div>
                    )}

                    {showForm && (
                        <form onSubmit={handleSubmit} className="costos-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Moneda</label>
                                    <select
                                        name="moneda"
                                        value={formData.moneda}
                                        onChange={handleChange}
                                        className="form-input"
                                        required
                                    >
                                        <option value="1">CUP</option>
                                        <option value="2">USD</option>
                                        <option value="3">MLC</option>
                                        <option value="4">EUR</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Monto</label>
                                    <input
                                        type="number"
                                        name="monto"
                                        value={formData.monto}
                                        onChange={handleChange}
                                        className="form-input"
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0.01"
                                        required
                                    />
                                </div>

                                <div className="form-group flex-2">
                                    <label className="form-label">Observaciones</label>
                                    <input
                                        type="text"
                                        name="observaciones"
                                        value={formData.observaciones}
                                        onChange={handleChange}
                                        className="form-input"
                                        placeholder="Descripción del costo..."
                                    />
                                </div>

                                {/* 👇 NUEVO: Campo Transferencia */}
                                <div className="form-group checkbox-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            name="transferencia"
                                            checked={formData.transferencia}
                                            onChange={handleChange}
                                            className="checkbox-input"
                                        />
                                        <span>Transferencia</span>
                                    </label>
                                </div>

                                <button type="submit" className="btn-submit">
                                    Guardar
                                </button>
                            </div>
                        </form>
                    )}

                    {loading ? (
                        <div className="loading-state">
                            <p>Cargando costos...</p>
                        </div>
                    ) : costos.length === 0 ? (
                        <div className="empty-state">
                            <p>No hay costos registrados</p>
                        </div>
                    ) : (
                        <div className="table-wrapper">
                            <div className="table-scroll">
                                <table className="costos-table">
                                    <thead>
                                        <tr>
                                            <th>Moneda</th>
                                            <th>Monto</th>
                                            <th>Tasa</th>
                                            <th>Conversión USD</th>
                                            <th>Tipo</th> {/* 👈 NUEVO */}
                                            <th>Observaciones</th>
                                            {user?.rol?.toLowerCase() === "admin" && <th>Acciones</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {costos.map((costo) => {
                                            const tasa = getTasaConversion(costo.moneda);
                                            const montoUSD = convertirAUSD(costo.monto, costo.moneda);
                                            const esUSD = costo.moneda === 2;

                                            return (
                                                <tr key={costo.id}>
                                                    <td>
                                                        <span className="moneda-badge">
                                                            {getMonedaLabel(costo.moneda)}
                                                        </span>
                                                    </td>
                                                    <td className="monto-cell">
                                                        {costo.monto.toLocaleString('es-ES', {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2
                                                        })}
                                                    </td>
                                                    <td className="tasa-cell">
                                                        {tasaCambiaria ? (
                                                            esUSD ? (
                                                                <span className="tasa-text">1.00</span>
                                                            ) : (
                                                                <span className="tasa-text">
                                                                    {tasa.toLocaleString('es-ES', {
                                                                        minimumFractionDigits: 2,
                                                                        maximumFractionDigits: 2
                                                                    })}
                                                                </span>
                                                            )
                                                        ) : (
                                                            <span className="text-muted">-</span>
                                                        )}
                                                    </td>
                                                    <td className="conversion-cell">
                                                        {tasaCambiaria ? (
                                                            <span className="conversion-badge">
                                                                ${montoUSD.toLocaleString('es-ES', {
                                                                    minimumFractionDigits: 2,
                                                                    maximumFractionDigits: 2
                                                                })}
                                                            </span>
                                                        ) : (
                                                            <span className="text-muted">-</span>
                                                        )}
                                                    </td>
                                                    {/* 👇 NUEVO: Mostrar tipo de pago */}
                                                    <td>
                                                        <span className={`badge-tipo-pago ${costo.transferencia ? "transferencia" : "efectivo"}`}>
                                                            {costo.transferencia ? "Transferencia" : "Efectivo"}
                                                        </span>
                                                    </td>
                                                    <td className="observaciones-cell">
                                                        {costo.observaciones || "-"}
                                                    </td>
                                                    {user?.rol?.toLowerCase() === "admin" && (
                                                        <td className="acciones-cell">
                                                            <button
                                                                className="btn-delete"
                                                                onClick={() => handleDelete(costo.id)}
                                                                title="Eliminar"
                                                            >
                                                                🗑️
                                                            </button>
                                                        </td>
                                                    )}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {tasaCambiaria && (
                        <div className="tasa-info">
                            <p className="tasa-info-text">
                                <strong>Tasas del día:</strong> 1 USD = {tasaCambiaria.cup.toFixed(2)} CUP |
                                1 USD = {tasaCambiaria.mlc.toFixed(2)} MLC |
                                1 USD = {tasaCambiaria.euro.toFixed(2)} EUR
                            </p>
                        </div>
                    )}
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