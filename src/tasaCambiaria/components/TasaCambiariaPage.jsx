// src/tasaCambiaria/components/TasaCambiariaPage.jsx
import React, { useState, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import TasaCambiariaList from "./TasaCambiariaList.jsx";
import TasaCambiariaAddModal from "./TasaCambiariaAddModal.jsx";

export default function TasaCambiariaPage() {
    const { user } = useContext(AuthContext);
    const [refreshKey, setRefreshKey] = useState(0);
    const [mostrarModal, setMostrarModal] = useState(false);

    const handleAgregarTasa = () => {
        setMostrarModal(true);
    };

    const handleCerrarModal = () => {
        setMostrarModal(false);
    };

    const handleSuccessAgregar = () => {
        setRefreshKey(prev => prev + 1);
        setMostrarModal(false);
    };

    return (
        <>
            <div className="page-header">
                <h2>Tasas Cambiarias</h2>
                {user?.rol?.toLowerCase() === "admin" && (
                    <button className="btn-primary" onClick={handleAgregarTasa}>
                        + Registrar Tasa del Día
                    </button>
                )}
            </div>

            <TasaCambiariaList refreshKey={refreshKey} />

            {mostrarModal && (
                <TasaCambiariaAddModal
                    user={user}
                    onClose={handleCerrarModal}
                    onSuccess={handleSuccessAgregar}
                />
            )}
        </>
    );
}