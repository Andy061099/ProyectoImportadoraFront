// src/almacen/components/AlmacenInfoModal.jsx
import React from "react";
import "./AlmacenInfoModal.css";

export default function AlmacenInfoModal({ almacen, onClose }) {
    if (!almacen) return null;

    console.log("Almacén seleccionado:", almacen);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                {/* Header del modal */}
                <div className="modal-header">
                    <h2 className="modal-title">Información del Almacén</h2>
                    <button className="modal-close-btn" onClick={onClose}>
                        ✖
                    </button>
                </div>

                {/* Body del modal */}
                <div className="modal-body">
                    <div className="info-card">
                        <div className="info-header">
                            <h3 className="almacen-title">{almacen.nombre}</h3>
                            <span className="badge-purple">📦 Almacén</span>
                        </div>

                        <div className="info-grid">
                            <div className="info-item">
                                <span className="info-label">Ubicación</span>
                                <span className="info-value">
                                    {almacen.ubicacion || "No definida"}
                                </span>
                            </div>

                            <div className="info-item">
                                <span className="info-label">Encargado</span>
                                <span className="info-value">
                                    {almacen.nombreEncargado || "Sin asignar"}
                                </span>
                            </div>

                            <div className="info-item full-width">
                                <span className="info-label">Descripción</span>
                                <span className="info-value">
                                    {almacen.descripcion || "No disponible"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer del modal */}
                <div className="modal-footer">
                    <button className="btn-secondary" onClick={onClose}>
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}