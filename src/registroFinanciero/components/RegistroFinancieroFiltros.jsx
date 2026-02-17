import React from "react";
import "./RegistroFinancieroFiltros.css";

export default function RegistroFinancieroFiltros({ filtros, onFiltrosChange, onLimpiar }) {
    const handleChange = (e) => {
        const { name, value } = e.target;
        onFiltrosChange({
            ...filtros,
            [name]: value
        });
    };

    return (
        <div className="filtros-container">
            <div className="filtros-row">
                <div className="filtro-group">
                    <label className="filtro-label">Fecha Inicio</label>
                    <input
                        type="date"
                        name="fechaInicio"
                        value={filtros.fechaInicio}
                        onChange={handleChange}
                        className="filtro-input"
                    />
                </div>

                <div className="filtro-group">
                    <label className="filtro-label">Fecha Fin</label>
                    <input
                        type="date"
                        name="fechaFin"
                        value={filtros.fechaFin}
                        onChange={handleChange}
                        className="filtro-input"
                    />
                </div>

                <div className="filtro-group">
                    <label className="filtro-label">Usuario</label>
                    <input
                        type="text"
                        name="usuarioNombre"
                        value={filtros.usuarioNombre}
                        onChange={handleChange}
                        placeholder="Nombre de usuario"
                        className="filtro-input"
                    />
                </div>

                <div className="filtro-group">
                    <label className="filtro-label">Tipo</label>
                    <select
                        name="tipo"
                        value={filtros.tipo}
                        onChange={handleChange}
                        className="filtro-input"
                    >
                        <option value="">Todos</option>
                        <option value="1">Ingreso</option>
                        <option value="2">Gasto</option>
                    </select>
                </div>

                <div className="filtro-group filtro-actions">
                    <button
                        className="btn-limpiar"
                        onClick={onLimpiar}
                        type="button"
                    >
                        Limpiar Filtros
                    </button>
                </div>
            </div>
        </div>
    );
}