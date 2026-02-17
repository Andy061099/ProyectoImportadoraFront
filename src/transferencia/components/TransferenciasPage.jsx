import React, { useState } from "react";
import TransferenciasList from "./TransferenciasList.jsx";
import TransferenciasFiltros from "./TransferenciasFiltros.jsx";

export default function TransferenciasPage({ onVolver }) {
    const [filtros, setFiltros] = useState({
        fechaInicio: "",
        fechaFin: "",
        usuarioNombre: "",
        tipoOperacion: ""
    });

    const [aplicarFiltros, setAplicarFiltros] = useState(0);

    const handleFiltrosChange = (nuevosFiltros) => {
        setFiltros(nuevosFiltros);
        setAplicarFiltros(prev => prev + 1);
    };

    const handleLimpiarFiltros = () => {
        setFiltros({
            fechaInicio: "",
            fechaFin: "",
            usuarioNombre: "",
            tipoOperacion: ""
        });
        setAplicarFiltros(prev => prev + 1);
    };

    return (
        <>
            <div className="page-header-with-back">
                <button className="btn-back" onClick={onVolver}>
                    ← Volver
                </button>
                <h2>💳 Transferencias Registradas</h2>
            </div>

            <TransferenciasFiltros
                filtros={filtros}
                onFiltrosChange={handleFiltrosChange}
                onLimpiar={handleLimpiarFiltros}
            />

            <TransferenciasList
                filtros={filtros}
                aplicarFiltros={aplicarFiltros}
            />
        </>
    );
}