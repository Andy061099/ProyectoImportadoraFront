import React, { useState } from "react";
import RegistroFinancieroList from "./RegistroFinancieroList.jsx";
import RegistroFinancieroFiltros from "./RegistroFinancieroFiltros.jsx";
import RegistroFinancieroModal from "./RegistroFinancieroModal.jsx";
import TransferenciasPage from "../../transferencia/components/TransferenciasPage.jsx";
import "./RegistroFinancieroPage.css";

export default function RegistroFinancieroPage() {
    const [filtros, setFiltros] = useState({
        fechaInicio: "",
        fechaFin: "",
        usuarioNombre: "",
        tipo: ""
    });

    const [aplicarFiltros, setAplicarFiltros] = useState(0);
    const [viendoTransferencias, setViendoTransferencias] = useState(false);
    const [mostrarModal, setMostrarModal] = useState(false);

    const handleFiltrosChange = (nuevosFiltros) => {
        setFiltros(nuevosFiltros);
        setAplicarFiltros(prev => prev + 1);
    };

    const handleLimpiarFiltros = () => {
        setFiltros({
            fechaInicio: "",
            fechaFin: "",
            usuarioNombre: "",
            tipo: ""
        });
        setAplicarFiltros(prev => prev + 1);
    };

    const handleCrearRegistro = () => {
        setMostrarModal(true);
    };

    const handleCerrarModal = () => {
        setMostrarModal(false);
    };

    const handleRegistroCreado = () => {
        // Refrescar la lista
        setAplicarFiltros(prev => prev + 1);
    };

    if (viendoTransferencias) {
        return (
            <TransferenciasPage
                onVolver={() => setViendoTransferencias(false)}
            />
        );
    }

    return (
        <>
            <div className="page-header">
                <h2>Registros Financieros</h2>
                <div className="header-actions">
                    <button
                        className="btn-primary"
                        onClick={handleCrearRegistro}
                    >
                        ➕ Nuevo Registro
                    </button>
                    <button
                        className="btn-secondary"
                        onClick={() => setViendoTransferencias(true)}
                    >
                        💳 Ver Transferencias
                    </button>
                </div>
            </div>

            <RegistroFinancieroFiltros
                filtros={filtros}
                onFiltrosChange={handleFiltrosChange}
                onLimpiar={handleLimpiarFiltros}
            />

            <RegistroFinancieroList
                filtros={filtros}
                aplicarFiltros={aplicarFiltros}
            />

            {mostrarModal && (
                <RegistroFinancieroModal
                    onClose={handleCerrarModal}
                    onSuccess={handleRegistroCreado}
                />
            )}
        </>
    );
}