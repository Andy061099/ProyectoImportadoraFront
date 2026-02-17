import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import { getContenedores, updateContenedor } from "../api/contenedor.api.js";
import { getCostosByContenedor } from "../api/costos.api.js";
import { getTasaHoy } from "../../tasaCambiaria/api/tasacambiaria.api.js";
import "./ContenedorList.css";

export default function ContenedorList({ onEditar, onVerCostos, onVerDetalles, onCalcularGanancias }) {
    const { user } = useContext(AuthContext);
    const [contenedores, setContenedores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [costosTotales, setCostosTotales] = useState({});

    const getTasaConversion = (moneda, tasaCambiaria) => {
        if (!tasaCambiaria) return 0;
        switch (moneda) {
            case 1: return tasaCambiaria.cup;
            case 2: return tasaCambiaria.usd;
            case 3: return tasaCambiaria.mlc;
            case 4: return tasaCambiaria.euro;
            default: return 0;
        }
    };

    const convertirAUSD = (monto, moneda, tasaCambiaria) => {
        if (!tasaCambiaria) return 0;
        const tasa = getTasaConversion(moneda, tasaCambiaria);
        return tasa > 0 ? monto / tasa : 0;
    };

    const calcularCostoTotal = async (contenedorId) => {
        try {
            const [costos, tasa] = await Promise.all([
                getCostosByContenedor(contenedorId),
                getTasaHoy()
            ]);

            const total = (costos || []).reduce((sum, costo) => {
                return sum + convertirAUSD(costo.monto, costo.moneda, tasa);
            }, 0);

            return total;
        } catch (err) {
            console.error("Error calculando costo total:", err);
            return 0;
        }
    };

    const fetchContenedores = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getContenedores();
            setContenedores(data || []);

            // Calcular costos totales para cada contenedor
            const costosPromises = (data || []).map(async (cont) => {
                const total = await calcularCostoTotal(cont.id);
                return { id: cont.id, total };
            });

            const costosCalculados = await Promise.all(costosPromises);
            const costosMap = {};
            costosCalculados.forEach(({ id, total }) => {
                costosMap[id] = total;
            });
            setCostosTotales(costosMap);

        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar contenedores");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContenedores();
    }, []);

    const handleGananciasCalculadas = async (contenedorId, datosGanancias) => {
        try {
            await updateContenedor(contenedorId, {
                costoTotal: datosGanancias.costoTotal,
                ganancias: datosGanancias.ganancias,
                diferencia: datosGanancias.diferencia
            });

            fetchContenedores();
        } catch (err) {
            console.error("Error al actualizar ganancias:", err);
            setError(err.message || "Error al guardar ganancias");
        }
    };

    const getEstadoBadge = (estado) => {
        const estados = {
            1: { label: "En Proceso", class: "badge-proceso" },
            2: { label: "Almacenando", class: "badge-almacenando" },
            3: { label: "Almacenando", class: "badge-almacenando" }
        };
        return estados[estado] || { label: "Desconocido", class: "badge-default" };
    };

    const formatFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    };

    const formatMoneda = (valor) => {
        if (!valor && valor !== 0) return "-";
        return `$${valor.toLocaleString('es-ES', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    if (loading) {
        return <div className="loading-state"><p>Cargando contenedores...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    if (!contenedores || contenedores.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay contenedores disponibles.</p>
            </div>
        );
    }

    return (
        <div className="table-container">
            <div className="table-scroll">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Nombre</th>
                            <th>Propietario</th> {/* 👈 NUEVA COLUMNA */}
                            <th>Fecha Arribo</th>
                            <th>Estado</th>
                            <th>Costo Total</th>
                            <th>Ganancias</th>
                            <th>Diferencia</th>
                            <th className="text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {contenedores.map((contenedor) => {
                            const estadoBadge = getEstadoBadge(contenedor.estado);
                            const costoTotalCalculado = costosTotales[contenedor.id] || contenedor.costoTotal || 0;
                            const ganancias = contenedor.ganancias || 0;
                            const diferencia = ganancias - costoTotalCalculado;
                            const tieneGanancias = ganancias > 0;

                            return (
                                <tr key={contenedor.id}>
                                    <td>
                                        <span className="codigo-badge">{contenedor.codigo}</span>
                                    </td>
                                    <td>
                                        <strong className="contenedor-nombre">{contenedor.nombreContenedor}</strong>
                                    </td>
                                    {/* 👇 NUEVA CELDA */}
                                    <td className="text-secondary">
                                        {contenedor.propietario}
                                    </td>
                                    <td className="text-secondary">
                                        {formatFecha(contenedor.fechaArribo)}
                                    </td>
                                    <td>
                                        <span className={`badge-estado ${estadoBadge.class}`}>
                                            {estadoBadge.label}
                                        </span>
                                    </td>
                                    <td className="moneda-cell costo-cell">
                                        {formatMoneda(costoTotalCalculado)}
                                    </td>
                                    <td className="moneda-cell ganancia-cell">
                                        {formatMoneda(ganancias)}
                                    </td>
                                    <td className="moneda-cell">
                                        {tieneGanancias ? (
                                            <span className={`diferencia-badge ${diferencia >= 0 ? 'positiva' : 'negativa'}`}>
                                                {diferencia >= 0 ? '📈' : '📉'} {formatMoneda(diferencia)}
                                            </span>
                                        ) : (
                                            <span className="text-muted">-</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn-icon"
                                                onClick={() => onVerDetalles(contenedor)}
                                                title="Ver detalles"
                                            >
                                                📦
                                            </button>

                                            <button
                                                className="btn-icon"
                                                onClick={() => onVerCostos(contenedor)}
                                                title="Ver costos"
                                            >
                                                💰
                                            </button>

                                            {user?.rol?.toLowerCase() === "admin" && (
                                                <>
                                                    <button
                                                        className="btn-icon btn-calculator"
                                                        onClick={() => onCalcularGanancias(
                                                            contenedor,
                                                            (datos) => handleGananciasCalculadas(contenedor.id, datos)
                                                        )}
                                                        title="Calcular ganancias"
                                                    >
                                                        🧮
                                                    </button>

                                                    <button
                                                        className="btn-icon btn-edit"
                                                        onClick={() => onEditar(contenedor)}
                                                        title="Editar"
                                                    >
                                                        ✏️
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}