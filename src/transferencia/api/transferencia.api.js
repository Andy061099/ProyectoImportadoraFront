// src/transferencia/api/transferencia.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene transferencias con filtros opcionales
 * @param {Object} filtros - Objeto con filtros opcionales
 * @param {string} filtros.fechaInicio - Fecha de inicio
 * @param {string} filtros.fechaFin - Fecha de fin
 * @param {string} filtros.usuarioNombre - Nombre del usuario
 * @param {string} filtros.tipoOperacion - Tipo de operación
 * @returns {Promise<Array>} Lista de transferencias
 */
export const getTransferencias = async (filtros = {}) => {
    const params = new URLSearchParams();

    if (filtros.fechaInicio) {
        params.append('fechaInicio', filtros.fechaInicio);
    }

    if (filtros.fechaFin) {
        params.append('fechaFin', filtros.fechaFin);
    }

    if (filtros.usuarioNombre) {
        params.append('usuarioNombre', filtros.usuarioNombre);
    }

    if (filtros.tipoOperacion) {
        params.append('tipoOperacion', filtros.tipoOperacion);
    }

    const queryString = params.toString();
    const endpoint = `/Transferencia${queryString ? '?' + queryString : ''}`;

    return await api.get(endpoint);
};

/**
 * Obtiene resumen de transferencias con filtros opcionales
 * @param {Object} filtros - Objeto con filtros opcionales
 * @param {string} filtros.fechaInicio - Fecha de inicio
 * @param {string} filtros.fechaFin - Fecha de fin
 * @returns {Promise<Object>} Resumen de transferencias
 */
export const getResumenTransferencias = async (filtros = {}) => {
    const params = new URLSearchParams();

    if (filtros.fechaInicio) {
        params.append('fechaInicio', filtros.fechaInicio);
    }

    if (filtros.fechaFin) {
        params.append('fechaFin', filtros.fechaFin);
    }

    const queryString = params.toString();
    const endpoint = `/Transferencia/resumen${queryString ? '?' + queryString : ''}`;

    return await api.get(endpoint);
};