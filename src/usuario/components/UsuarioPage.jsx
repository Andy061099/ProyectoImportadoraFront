import React, { useContext, useState } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import UsuarioList from "./UsuarioList.jsx";
import UsuarioAddModal from "./UsuarioAddModal.jsx";
import UsuarioEditModal from "./UsuarioEditModal.jsx";
import UsuarioRegistrosFinancierosModal from "./UsuarioRegistrosFinancierosModal.jsx";
import UsuarioVentasModal from "./UsuarioVentasModal.jsx";

export default function UsuarioPage() {
    const { user } = useContext(AuthContext);
    const [agregandoUsuario, setAgregandoUsuario] = useState(false);
    const [editandoUsuario, setEditandoUsuario] = useState(null);
    const [viendoRegistrosFinancieros, setViendoRegistrosFinancieros] = useState(null);
    const [viendoVentas, setViendoVentas] = useState(null);
    const [refreshUsuarios, setRefreshUsuarios] = useState(0);

    const handleAgregarUsuario = () => {
        setAgregandoUsuario(true);
    };

    const handleCerrarAgregar = () => {
        setAgregandoUsuario(false);
    };

    const handleSuccessAgregar = () => {
        setRefreshUsuarios(prev => prev + 1);
        handleCerrarAgregar();
    };

    const handleEditarUsuario = (usuario) => {
        setEditandoUsuario(usuario);
    };

    const handleCerrarEditar = () => {
        setEditandoUsuario(null);
    };

    const handleSuccessEditar = () => {
        setRefreshUsuarios(prev => prev + 1);
        handleCerrarEditar();
    };

    const handleVerRegistrosFinancieros = (usuario) => {
        setViendoRegistrosFinancieros(usuario);
    };

    const handleCerrarRegistrosFinancieros = () => {
        setViendoRegistrosFinancieros(null);
    };

    const handleVerVentas = (usuario) => {
        setViendoVentas(usuario);
    };

    const handleCerrarVentas = () => {
        setViendoVentas(null);
    };

    return (
        <>
            <div className="page-header">
                <h2>Usuarios</h2>
                {user?.rol?.toLowerCase() === "admin" && (
                    <button className="btn-primary" onClick={handleAgregarUsuario}>
                        + Agregar Usuario
                    </button>
                )}
            </div>

            <UsuarioList
                key={refreshUsuarios}
                onEditar={handleEditarUsuario}
                onVerRegistrosFinancieros={handleVerRegistrosFinancieros}
                onVerVentas={handleVerVentas}
            />

            {agregandoUsuario && (
                <UsuarioAddModal
                    onClose={handleCerrarAgregar}
                    onSuccess={handleSuccessAgregar}
                />
            )}

            {editandoUsuario && (
                <UsuarioEditModal
                    usuario={editandoUsuario}
                    onClose={handleCerrarEditar}
                    onSuccess={handleSuccessEditar}
                />
            )}

            {viendoRegistrosFinancieros && (
                <UsuarioRegistrosFinancierosModal
                    usuario={viendoRegistrosFinancieros}
                    onClose={handleCerrarRegistrosFinancieros}
                />
            )}

            {viendoVentas && (
                <UsuarioVentasModal
                    usuario={viendoVentas}
                    onClose={handleCerrarVentas}
                />
            )}
        </>
    );
}