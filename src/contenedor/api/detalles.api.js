// src/contenedor/api/detalles.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene los detalles de un contenedor
 * @param {number} contenedorId - ID del contenedor
 * @returns {Promise<Array>} Lista de detalles
 */
export const getDetallesByContenedor = async (contenedorId) => {
    return await api.get(`/ContenedorDetalles/contenedor/${contenedorId}`);
};

/**
 * Actualiza un detalle
 * @param {number} id - ID del detalle
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Datos del detalle actualizado
 */
export const updateDetalle = async (id, data) => {
    return await api.put(`/ContenedorDetalles/${id}`, data);
};

/**
 * Crea un nuevo detalle
 * @param {Object} data - Datos del detalle
 * @returns {Promise<Object>} Datos del detalle creado
 */
export const createDetalle = async (data) => {
    return await api.post("/ContenedorDetalles", data);
};