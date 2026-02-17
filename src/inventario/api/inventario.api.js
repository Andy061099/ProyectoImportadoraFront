// src/inventario/api/inventario.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene el inventario de un almacén
 * @param {string} almacenId - ID del almacén
 * @returns {Promise<Array>} Lista de inventario
 */
export const getInventarioByAlmacen = async (almacenId) => {
    return await api.get(`/InventarioProducto/almacen/${almacenId}`);
};

/**
 * Actualiza la configuración de bultos de un producto de inventario
 * @param {string} inventarioProductoId - ID del producto en inventario
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Producto actualizado
 */
export const updateInventarioProducto = async (inventarioProductoId, data) => {
    return await api.put(`/InventarioProducto/${inventarioProductoId}`, data);
};