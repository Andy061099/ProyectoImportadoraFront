import React, { useState, useEffect } from "react";
import { getUsuarios } from "../api/usuario.api.js";
import "./UsuarioList.css";

export default function UsuarioList({ onEditar, onVerRegistrosFinancieros, onVerVentas }) {
    const [usuarios, setUsuarios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchUsuarios = async () => {
        try {
            setLoading(true);
            setError("");
            const data = await getUsuarios();
            setUsuarios(data || []);
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al cargar usuarios");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsuarios();
    }, []);

    const getRolBadgeClass = (rol) => {
        const rolLower = rol?.toLowerCase() || "";
        if (rolLower === "admin") return "badge-rol admin";
        if (rolLower === "contable") return "badge-rol contable";
        return "badge-rol usuario";
    };

    if (loading) {
        return <div className="loading-state"><p>Cargando usuarios...</p></div>;
    }

    if (error) {
        return <div className="error-state"><p className="error-text">{error}</p></div>;
    }

    if (!usuarios || usuarios.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay usuarios disponibles.</p>
            </div>
        );
    }

    return (
        <div className="table-container">
            <table className="usuarios-table">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th className="text-center">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {usuarios.map((usuario) => (
                        <tr key={usuario.id}>
                            <td>
                                <span className="usuario-nombre">
                                    {usuario.nombre}
                                </span>
                            </td>
                            <td>
                                <span className="usuario-email">
                                    {usuario.email}
                                </span>
                            </td>
                            <td>
                                <span className={getRolBadgeClass(usuario.rol)}>
                                    {usuario.rol}
                                </span>
                            </td>
                            <td>
                                <div className="acciones-container">
                                    <button
                                        className="action-btn view-btn"
                                        title="Ver Registros Financieros"
                                        onClick={() => onVerRegistrosFinancieros(usuario)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <line x1="12" y1="1" x2="12" y2="23"></line>
                                            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                                        </svg>
                                    </button>

                                    <button
                                        className="action-btn sales-btn"
                                        title="Ver Ventas"
                                        onClick={() => onVerVentas(usuario)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="9" cy="21" r="1"></circle>
                                            <circle cx="20" cy="21" r="1"></circle>
                                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                                        </svg>
                                    </button>

                                    <button
                                        className="action-btn move-btn"
                                        title="Ver Movimientos"
                                        onClick={() => console.log("Ver movimientos", usuario.id)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="17 1 21 5 17 9"></polyline>
                                            <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
                                            <polyline points="7 23 3 19 7 15"></polyline>
                                            <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
                                        </svg>
                                    </button>

                                    <button
                                        className="action-btn merma-btn"
                                        title="Ver Mermas"
                                        onClick={() => console.log("Ver mermas", usuario.id)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                                            <line x1="12" y1="9" x2="12" y2="13"></line>
                                            <line x1="12" y1="17" x2="12.01" y2="17"></line>
                                        </svg>
                                    </button>

                                    <button
                                        className="action-btn edit-btn"
                                        title="Editar Usuario"
                                        onClick={() => onEditar(usuario)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                        </svg>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}