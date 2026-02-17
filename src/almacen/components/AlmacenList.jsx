// src/almacen/components/AlmacenList.jsx
import React, { useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import "./AlmacenList.css";

export default function AlmacenList({
    almacenes,
    onEditar,
    onVerInventario,
    onVerMovimientos,
    onVerInfo,
    onVerMermas  // ← NUEVO
}) {
    const { user } = useContext(AuthContext);

    if (!almacenes || almacenes.length === 0) {
        return (
            <div className="empty-state">
                <p>No hay almacenes disponibles.</p>
            </div>
        );
    }

    return (
        <div className="table-wrapper">
            <div className="table-container">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Ubicación</th>
                            <th>Tipo</th>
                            <th className="text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {almacenes.map((almacen) => (
                            <tr key={almacen.id}>
                                <td>
                                    <strong className="almacen-nombre">{almacen.nombre}</strong>
                                </td>
                                <td className="text-secondary">
                                    {almacen.ubicacion || "Sin ubicación"}
                                </td>
                                <td>
                                    <span className="badge-purple">
                                        📦 Almacén
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="btn-icon"
                                            onClick={() => onVerInfo(almacen)}
                                            title="Ver información"
                                        >
                                            ℹ️
                                        </button>

                                        <button
                                            className="btn-icon"
                                            onClick={() => onVerInventario(almacen)}
                                            title="Ver inventario"
                                        >
                                            📦
                                        </button>

                                        <button
                                            className="btn-icon"
                                            onClick={() => onVerMovimientos(almacen)}
                                            title="Ver movimientos"
                                        >
                                            📜
                                        </button>

                                        {/* ← NUEVO BOTÓN */}
                                        <button
                                            className="btn-icon btn-merma"
                                            onClick={() => onVerMermas(almacen)}
                                            title="Ver mermas"
                                        >
                                            ⚠️
                                        </button>

                                        {user?.rol?.toLowerCase() === "admin" && (
                                            <button
                                                className="btn-icon btn-edit"
                                                onClick={() => onEditar(almacen)}
                                                title="Editar"
                                            >
                                                ✏️
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}