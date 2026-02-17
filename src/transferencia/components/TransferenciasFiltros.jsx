import React, { useState } from "react";
import { getTransferencias } from "../api/transferencia.api.js";
import "./Transferencias.css";

export default function TransferenciasFiltros({ filtros, onFiltrosChange, onLimpiar }) {
    const [usuariosUnicos, setUsuariosUnicos] = useState([]);
    const [cargandoUsuarios, setCargandoUsuarios] = useState(false);

    // 👇 Cargar usuarios solo cuando se hace clic en el select
    const handleUsuarioFocus = async () => {
        if (usuariosUnicos.length > 0 || cargandoUsuarios) return;

        try {
            setCargandoUsuarios(true);
            const data = await getTransferencias({});
            const usuarios = [...new Set(data.transferencias.map(t => t.usuarioNombre))].filter(Boolean);
            setUsuariosUnicos(usuarios.sort());
        } catch (err) {
            console.error(err);
        } finally {
            setCargandoUsuarios(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        onFiltrosChange({
            ...filtros,
            [name]: value
        });
    };

    const hayFiltrosActivos = () => {
        return filtros.fechaInicio || filtros.fechaFin || filtros.usuarioNombre || filtros.tipoOperacion;
    };

    return (
        <div className="filtros-panel">
            <h3 className="filtros-titulo">🔍 Filtros</h3>

            <div className="filtros-grid">
                {/* Filtro por Fecha Inicio */}
                <div className="filtro-item">
                    <label htmlFor="fechaInicio">Desde:</label>
                    <input
                        type="date"
                        id="fechaInicio"
                        name="fechaInicio"
                        value={filtros.fechaInicio}
                        onChange={handleChange}
                        className="filtro-input"
                    />
                </div>

                {/* Filtro por Fecha Fin */}
                <div className="filtro-item">
                    <label htmlFor="fechaFin">Hasta:</label>
                    <input
                        type="date"
                        id="fechaFin"
                        name="fechaFin"
                        value={filtros.fechaFin}
                        onChange={handleChange}
                        className="filtro-input"
                    />
                </div>

                {/* Filtro por Tipo de Operación */}
                <div className="filtro-item">
                    <label htmlFor="tipoOperacion">Tipo de Operación:</label>
                    <select
                        id="tipoOperacion"
                        name="tipoOperacion"
                        value={filtros.tipoOperacion}
                        onChange={handleChange}
                        className="filtro-select"
                    >
                        <option value="">Todos</option>
                        <option value="Venta">Venta</option>
                        <option value="Consignacion">Consignación</option>
                        <option value="RegistroFinanciero">Registro Financiero</option>
                        <option value="CostoContenedor">Costo Contenedor</option>
                    </select>
                </div>

                {/* Filtro por Usuario */}
                <div className="filtro-item">
                    <label htmlFor="usuarioNombre">Usuario:</label>
                    <select
                        id="usuarioNombre"
                        name="usuarioNombre"
                        value={filtros.usuarioNombre}
                        onChange={handleChange}
                        onFocus={handleUsuarioFocus} // 👈 Cargar usuarios cuando se hace foco
                        className="filtro-select"
                    >
                        <option value="">Todos</option>
                        {cargandoUsuarios ? (
                            <option disabled>Cargando...</option>
                        ) : (
                            usuariosUnicos.map(usuario => (
                                <option key={usuario} value={usuario}>
                                    {usuario}
                                </option>
                            ))
                        )}
                    </select>
                </div>

                {/* Botón Limpiar Filtros */}
                {hayFiltrosActivos() && (
                    <div className="filtro-item filtro-acciones">
                        <button
                            className="btn-limpiar-filtros"
                            onClick={onLimpiar}
                        >
                            ✕ Limpiar Filtros
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}