// src/merma/api/merma.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene todas las mermas
 * @returns {Promise<Array>} Lista de mermas
 */
export const getMermas = async () => {
    return await api.get('/Merma');
};

/**
 * Obtiene mermas filtradas por almacén
 * @param {string} almacenId - ID del almacén
 * @returns {Promise<Array>} Lista de mermas del almacén
 */
export const getMermasByAlmacen = async (almacenId) => {
    const mermas = await api.get('/Merma');
    return mermas.filter(m => m.almacenId === almacenId);
};

/**
 * Obtiene una merma por ID
 * @param {string} id - ID de la merma
 * @returns {Promise<Object>} Datos de la merma
 */
export const getMermaById = async (id) => {
    return await api.get(`/Merma/${id}`);
};

/**
 * Crea una nueva merma
 * @param {Object} data - Datos de la merma
 * @param {string} data.almacenId - ID del almacén
 * @param {string} data.productoId - ID del producto
 * @param {number} data.cantidad - Cantidad de merma
 * @param {string} data.motivo - Motivo de la merma
 * @param {string} data.usuarioId - ID del usuario
 * @returns {Promise<Object>} Merma creada
 */
export const createMerma = async (data) => {
    return await api.post('/Merma', data);
};