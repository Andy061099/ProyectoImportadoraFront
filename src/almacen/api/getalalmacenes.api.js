// src/almacen/api/almacen.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene todos los almacenes
 * @returns {Promise<Array>} Lista de almacenes
 */
export const getAlmacenes = async () => {
    const data = await api.get("/Almacen");
    console.log("Backend response:", data);
    return data || [];
};

/**
 * Crea un nuevo almacén
 * @param {Object} almacenData - Datos del almacén
 * @returns {Promise<Object>} Datos del almacén creado
 */
export const createAlmacen = async (almacenData) => {
    return await api.post("/Almacen", almacenData);
};