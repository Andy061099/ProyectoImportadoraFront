// src/inventario/api/inventario.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene el inventario de un almacén
 * @param {number} almacenId - ID del almacén
 * @returns {Promise<Array>} Lista de inventario
 */
export const getInventarioByAlmacen = async (almacenId) => {
    return await api.get(`/InventarioProducto/almacen/${almacenId}`);
};