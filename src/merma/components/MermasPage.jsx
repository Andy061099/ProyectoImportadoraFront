import React, { useState, useEffect } from "react";
import { getMermas } from "../api/merma.api.js";
import MermasList from "./MermasList.jsx";
import MermaModal from "./MermaModal.jsx";
import "./MermasPage.css";

export default function MermasPage({ almacen, onVolver }) {
    const [mermas, setMermas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [mostrarModal, setMostrarModal] = useState(false);

    useEffect(() => {
        fetchMermas();
    }, [almacen.id]);

    const fetchMermas = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getMermas();

            // Filtrar mermas por almacén
            const mermasDelAlmacen = data.filter(m => m.almacen === almacen.nombre);
            setMermas(mermasDelAlmacen);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar las mermas");
        } finally {
            setLoading(false);
        }
    };

    const handleAgregarMerma = () => {
        setMostrarModal(true);
    };

    const handleCerrarModal = () => {
        setMostrarModal(false);
    };

    const handleMermaCreada = () => {
        fetchMermas();
    };

    return (
        <div className="mermas-page">
            <div className="page-header">
                <div className="header-left">
                    <button className="btn-back" onClick={onVolver}>
                        ← Volver
                    </button>
                    <h2>Mermas - {almacen.nombre}</h2>
                </div>
                <button
                    className="btn-primary btn-danger"
                    onClick={handleAgregarMerma}
                >
                    ⚠️ Registrar Merma
                </button>
            </div>

            <div className="mermas-stats">
                <div className="stat-card">
                    <div className="stat-label">Total de Mermas</div>
                    <div className="stat-value">{mermas.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Ubicación</div>
                    <div className="stat-value-small">{almacen.ubicacion || "N/A"}</div>
                </div>
            </div>

            <MermasList
                mermas={mermas}
                loading={loading}
                error={error}
            />

            {mostrarModal && (
                <MermaModal
                    almacen={almacen}
                    onClose={handleCerrarModal}
                    onSuccess={handleMermaCreada}
                />
            )}
        </div>
    );
}