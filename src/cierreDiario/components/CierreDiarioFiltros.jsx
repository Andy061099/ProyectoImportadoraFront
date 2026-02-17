import React, { useState, useEffect } from "react";
import { getAlmacenes } from "../../almacen/api/getalalmacenes.api.js";
import "./CierreDiarioFiltros.css";

export default function CierreDiarioFiltros({ filtros, onFiltrosChange, onLimpiar }) {
    const [almacenes, setAlmacenes] = useState([]);
    const [filtrosLocales, setFiltrosLocales] = useState(filtros);

    // ✅ useEffect con fetchAlmacenes correctamente declarado
    useEffect(() => {
        const fetchAlmacenes = async () => {
            try {
                const data = await getAlmacenes();
                setAlmacenes(data || []);
            } catch (err) {
                console.error("Error al cargar almacenes:", err);
            }
        };

        fetchAlmacenes();
    }, []); // ✅ Array vacío para ejecutar solo una vez al montar

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFiltrosLocales(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAplicar = () => {
        onFiltrosChange(filtrosLocales);
    };

    const handleLimpiar = () => {
        setFiltrosLocales({
            fechaInicio: "",
            fechaFin: "",
            usuarioNombre: "",
            almacenId: ""
        });
        onLimpiar();
    };

    return (
        <div className="filtros-container">
            <div className="filtros-grid">
                <div className="form-group">
                    <label>Fecha Inicio</label>
                    <input
                        type="date"
                        name="fechaInicio"
                        value={filtrosLocales.fechaInicio}
                        onChange={handleChange}
                        className="form-input"
                    />
                </div>

                <div className="form-group">
                    <label>Fecha Fin</label>
                    <input
                        type="date"
                        name="fechaFin"
                        value={filtrosLocales.fechaFin}
                        onChange={handleChange}
                        className="form-input"
                    />
                </div>

                <div className="form-group">
                    <label>Usuario</label>
                    <input
                        type="text"
                        name="usuarioNombre"
                        value={filtrosLocales.usuarioNombre}
                        onChange={handleChange}
                        placeholder="Nombre del usuario"
                        className="form-input"
                    />
                </div>

                <div className="form-group">
                    <label>Almacén</label>
                    <select
                        name="almacenId"
                        value={filtrosLocales.almacenId}
                        onChange={handleChange}
                        className="form-input"
                    >
                        <option value="">Todos los almacenes</option>
                        {almacenes.map(almacen => (
                            <option key={almacen.id} value={almacen.id}>
                                {almacen.nombre}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="filtros-actions">
                <button onClick={handleAplicar} className="btn-primary">
                    Aplicar Filtros
                </button>
                <button onClick={handleLimpiar} className="btn-secondary">
                    Limpiar
                </button>
            </div>
        </div>
    );
}