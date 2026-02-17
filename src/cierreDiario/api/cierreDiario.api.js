// src/cierreDiario/api/cierreDiario.api.js
import { api } from '../../config/apiConfig';

/**
 * Crear o actualizar cierre diario
 */
export const crearOActualizarCierre = async (data) => {
    try {
        const response = await api.post('/CierreDiario', data);
        console.log("Respuesta API crearOActualizarCierre:", response); // ✅ Debug
        return response; // ✅ Asegúrate de retornar la respuesta
    } catch (error) {
        console.error("Error en crearOActualizarCierre:", error);
        throw error;
    }
};

/**
 * Obtener cierres diarios con filtros
 */
export const getCierresDiarios = async (filtros = {}) => {
    const params = new URLSearchParams();

    if (filtros.fechaInicio) params.append('fechaInicio', filtros.fechaInicio);
    if (filtros.fechaFin) params.append('fechaFin', filtros.fechaFin);
    if (filtros.usuarioNombre) params.append('usuarioNombre', filtros.usuarioNombre);
    if (filtros.almacenId) params.append('almacenId', filtros.almacenId);

    const queryString = params.toString();
    return await api.get(`/CierreDiario${queryString ? '?' + queryString : ''}`);
};

/**
 * Obtener detalle de un cierre
 */
export const getCierreDiarioById = async (id) => {
    return await api.get(`/CierreDiario/${id}`);
};