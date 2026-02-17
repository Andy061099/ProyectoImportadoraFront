// src/cierreDiario/components/CierreDiarioPage.jsx
import React, { useState } from "react";
import CierreDiarioList from "./CierreDiarioList.jsx";
import CierreDiarioFiltros from "./CierreDiarioFiltros.jsx";
import CierreDiarioModal from "./CierreDiarioModal.jsx";
import CierreDiarioDetalleModal from "./CierreDiarioDetalleModal.jsx";
import "./CierreDiarioPage.css";

export default function CierreDiarioPage() {
    const [filtros, setFiltros] = useState({
        fechaInicio: "",
        fechaFin: "",
        usuarioNombre: "",
        almacenId: ""
    });

    const [aplicarFiltros, setAplicarFiltros] = useState(0);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [cierreDetalle, setCierreDetalle] = useState(null);

    const handleFiltrosChange = (nuevosFiltros) => {
        setFiltros(nuevosFiltros);
        setAplicarFiltros(prev => prev + 1);
    };

    const handleLimpiarFiltros = () => {
        setFiltros({
            fechaInicio: "",
            fechaFin: "",
            usuarioNombre: "",
            almacenId: ""
        });
        setAplicarFiltros(prev => prev + 1);
    };

    const handleCrearCierre = () => {
        setMostrarModal(true);
    };

    const handleCerrarModal = () => {
        setMostrarModal(false);
    };

    const handleCierreCreado = () => {
        setAplicarFiltros(prev => prev + 1);
    };

    const handleVerDetalle = (cierre) => {
        setCierreDetalle(cierre);
    };

    const handleCerrarDetalle = () => {
        setCierreDetalle(null);
    };

    return (
        <>
            <div className="page-header">
                <h2>Cierres Diarios</h2>
                <button
                    className="btn-primary"
                    onClick={handleCrearCierre}
                >
                    📊 Realizar Cierre
                </button>
            </div>

            <CierreDiarioFiltros
                filtros={filtros}
                onFiltrosChange={handleFiltrosChange}
                onLimpiar={handleLimpiarFiltros}
            />

            <CierreDiarioList
                filtros={filtros}
                aplicarFiltros={aplicarFiltros}
                onVerDetalle={handleVerDetalle}
            />

            {mostrarModal && (
                <CierreDiarioModal
                    onClose={handleCerrarModal}
                    onSuccess={handleCierreCreado}
                />
            )}

            {cierreDetalle && (
                <CierreDiarioDetalleModal
                    cierreId={cierreDetalle.id}
                    onClose={handleCerrarDetalle}
                />
            )}
        </>
    );
}