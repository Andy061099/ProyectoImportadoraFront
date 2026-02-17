// src/contenedor/api/costos.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene los costos de un contenedor
 * @param {number} contenedorId - ID del contenedor
 * @returns {Promise<Array>} Lista de costos
 */
export const getCostosByContenedor = async (contenedorId) => {
    return await api.get(`/CostosContenedor/contenedor/${contenedorId}`);
};

/**
 * Crea un nuevo costo
 * @param {Object} data - Datos del costo
 * @returns {Promise<Object>} Datos del costo creado
 */
export const createCosto = async (data) => {
    return await api.post("/CostosContenedor", data);
};

/**
 * Elimina un costo
 * @param {number} id - ID del costo
 * @returns {Promise<Object>} Confirmación de eliminación
 */
export const deleteCosto = async (id) => {
    return await api.delete(`/CostosContenedor/${id}`);
};