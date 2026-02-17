// src/tasaCambiaria/api/tasaCambiaria.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene la tasa de cambio del día actual
 * @returns {Promise<Object>} Tasa de cambio de hoy
 */
export const getTasaHoy = async () => {
    return await api.get("/TasaCambiaria/hoy");
};

/**
 * Obtiene todas las tasas de cambio
 * @returns {Promise<Array>} Lista de tasas de cambio
 */
export const getTasas = async () => {
    return await api.get("/TasaCambiaria");
};

/**
 * Crea o actualiza una tasa de cambio
 * @param {Object} data - Datos de la tasa
 * @param {number} usuarioId - ID del usuario
 * @returns {Promise<Object>} Datos de la tasa guardada
 */
export const createOrUpdateTasa = async (data, usuarioId) => {
    return await api.post(`/TasaCambiaria?usuarioId=${usuarioId}`, data);
};