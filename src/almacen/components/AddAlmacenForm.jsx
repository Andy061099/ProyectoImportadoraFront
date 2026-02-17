// src/almacen/components/AlmacenList.jsx
import React, { useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";

export default function AlmacenList({ almacenes, onVerInfo, onVerInventario, onVerMovimientos, onEditar }) {
    const { user } = useContext(AuthContext);

    if (!almacenes || almacenes.length === 0) {
        return <p>No hay almacenes disponibles.</p>;
    }

    return (
        <div>
            {almacenes.map((almacen) => (
                <div
                    key={almacen.id}
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "10px",
                        borderBottom: "1px solid #ccc",
                        marginBottom: "5px",
                    }}
                >
                    <span>
                        <strong>{almacen.nombre}</strong> - {almacen.ubicacion || "Sin ubicación"}
                    </span>
                    <div>
                        {/* Botón ver info */}
                        <button
                            onClick={() => onVerInfo(almacen)}
                            title="Ver información"
                            style={{ marginRight: "5px" }}
                        >
                            ❗
                        </button>

                        {/* Botón inventario */}
                        <button
                            onClick={() => onVerInventario(almacen)}
                            title="Inventario"
                            style={{ marginRight: "5px" }}
                        >
                            📦
                        </button>

                        {/* Botón movimientos */}
                        <button
                            onClick={() => onVerMovimientos(almacen)}
                            title="Movimientos"
                            style={{ marginRight: "5px" }}
                        >
                            🔄
                        </button>

                        {/* Botón editar, solo admin */}
                        {user?.rol === "admin" && (
                            <button
                                onClick={() => onEditar(almacen)}
                                title="Editar"
                                style={{ marginRight: "5px" }}
                            >
                                ✏️
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
