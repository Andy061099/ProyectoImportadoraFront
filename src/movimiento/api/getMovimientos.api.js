// src/inventario/api/movimientos.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene los movimientos de un almacén específico
 * @param {number} almacenId - ID del almacén
 * @returns {Promise<Array>} Lista de movimientos del almacén
 */
export const getMovimientosByAlmacen = async (almacenId) => {
    return await api.get(`/MovimientoInventario/almacen/${almacenId}`);
};

/**
 * Obtiene TODOS los movimientos de inventario
 * @returns {Promise<Array>} Lista completa de movimientos
 */
export const getAllMovimientos = async () => {
    return await api.get("/MovimientoInventario");
};