import React, { useState, useEffect } from "react";
import { createRegistroFinanciero } from "../api/registroFinanciero.api.js";
import "./RegistroFinancieroModal.css";

export default function RegistroFinancieroModal({ onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        fecha: new Date().toISOString().slice(0, 16),
        tipo: 1, // 1: Ingreso, 2: Gasto
        transferencia: false,
        almacenId: "",
        monto: "",
        referenciaTipo: "",
        monedaDeclarada: 2, // 2: USD
        referenciaId: "",
        observaciones: "",
        usuarioId: ""
    });

    const [almacenes, setAlmacenes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        // Obtener usuario del localStorage
        const userData = localStorage.getItem("user");
        if (userData) {
            const user = JSON.parse(userData);
            setFormData(prev => ({ ...prev, usuarioId: user.id }));
        }

        // Cargar almacenes
        fetchAlmacenes();
    }, []);

    const fetchAlmacenes = async () => {
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/Almacen`, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setAlmacenes(result.data || []);
            }
        } catch (err) {
            console.error("Error al cargar almacenes:", err);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // Validaciones
            if (!formData.monto || parseFloat(formData.monto) <= 0) {
                throw new Error("El monto debe ser mayor a 0");
            }

            if (!formData.referenciaTipo.trim()) {
                throw new Error("El tipo de referencia es obligatorio");
            }

            if (!formData.usuarioId) {
                throw new Error("Usuario no identificado. Por favor, inicie sesión nuevamente");
            }

            // Preparar datos para enviar
            const dataToSend = {
                fecha: new Date(formData.fecha).toISOString(),
                tipo: parseInt(formData.tipo),
                transferencia: formData.transferencia,
                almacenId: formData.almacenId || null,
                monto: parseFloat(formData.monto),
                referenciaTipo: formData.referenciaTipo.trim(),
                monedaDeclarada: parseInt(formData.monedaDeclarada),
                referenciaId: formData.referenciaId || null,
                observaciones: formData.observaciones.trim() || null,
                usuarioId: formData.usuarioId
            };

            await createRegistroFinanciero(dataToSend);
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            setError(err.message || "Error al crear el registro financiero");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Nuevo Registro Financiero</h2>
                    <button className="close-button" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="fecha">Fecha y Hora *</label>
                            <input
                                type="datetime-local"
                                id="fecha"
                                name="fecha"
                                value={formData.fecha}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="tipo">Tipo *</label>
                            <select
                                id="tipo"
                                name="tipo"
                                value={formData.tipo}
                                onChange={handleChange}
                                required
                            >
                                <option value={1}>Ingreso</option>
                                <option value={2}>Gasto</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="monto">Monto *</label>
                            <input
                                type="number"
                                id="monto"
                                name="monto"
                                value={formData.monto}
                                onChange={handleChange}
                                step="0.01"
                                min="0.01"
                                placeholder="0.00"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="monedaDeclarada">Moneda *</label>
                            <select
                                id="monedaDeclarada"
                                name="monedaDeclarada"
                                value={formData.monedaDeclarada}
                                onChange={handleChange}
                                required
                            >
                                <option value={1}>CUP</option>
                                <option value={2}>USD</option>
                                <option value={3}>MLC</option>
                                <option value={4}>EUR</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="referenciaTipo">Tipo de Referencia *</label>
                            <input
                                type="text"
                                id="referenciaTipo"
                                name="referenciaTipo"
                                value={formData.referenciaTipo}
                                onChange={handleChange}
                                placeholder="Ej: Pago de servicios, Ingreso por venta, etc."
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="almacenId">Almacén (Opcional)</label>
                            <select
                                id="almacenId"
                                name="almacenId"
                                value={formData.almacenId}
                                onChange={handleChange}
                            >
                                <option value="">-- Sin almacén --</option>
                                {almacenes.map(almacen => (
                                    <option key={almacen.id} value={almacen.id}>
                                        {almacen.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group checkbox-group">
                        <label>
                            <input
                                type="checkbox"
                                name="transferencia"
                                checked={formData.transferencia}
                                onChange={handleChange}
                            />
                            <span>Marcar como transferencia</span>
                        </label>
                    </div>

                    <div className="form-group">
                        <label htmlFor="observaciones">Observaciones</label>
                        <textarea
                            id="observaciones"
                            name="observaciones"
                            value={formData.observaciones}
                            onChange={handleChange}
                            rows={3}
                            maxLength={500}
                            placeholder="Detalles adicionales del registro..."
                        />
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn-cancel"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="btn-submit"
                            disabled={loading}
                        >
                            {loading ? "Guardando..." : "Guardar Registro"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}