// src/consignacion/api/consignacion.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene la consignación asociada a una venta
 * @param {number} ventaId - ID de la venta
 * @returns {Promise<Object>} Datos de la consignación
 */
export const getConsignacionByVenta = async (ventaId) => {
    return await api.get(`/Consignacion/venta/${ventaId}`);
};

/**
 * Crea un nuevo movimiento de consignación
 * @param {Object} data - Datos del movimiento de consignación
 * @returns {Promise<Object>} Datos del movimiento creado
 */
export const createConsignacionMovimiento = async (data) => {
    return await api.post('/ConsignacionMovimiento', data);
};

/**
 * Obtiene todas las consignaciones (ejemplo adicional)
 * @returns {Promise<Array>} Lista de consignaciones
 */
export const getAllConsignaciones = async () => {
    return await api.get('/Consignacion');
};

/**
 * Obtiene una consignación por ID (ejemplo adicional)
 * @param {number} id - ID de la consignación
 * @returns {Promise<Object>} Datos de la consignación
 */
export const getConsignacionById = async (id) => {
    return await api.get(`/Consignacion/${id}`);
};

/**
 * Actualiza una consignación (ejemplo adicional)
 * @param {number} id - ID de la consignación
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Datos de la consignación actualizada
 */
export const updateConsignacion = async (id, data) => {
    return await api.put(`/Consignacion/${id}`, data);
};

/**
 * Elimina una consignación (ejemplo adicional)
 * @param {number} id - ID de la consignación
 * @returns {Promise<Object>} Confirmación de eliminación
 */
export const deleteConsignacion = async (id) => {
    return await api.delete(`/Consignacion/${id}`);
};

/**
 * Obtiene movimientos de una consignación (ejemplo adicional)
 * @param {number} consignacionId - ID de la consignación
 * @returns {Promise<Array>} Lista de movimientos
 */
export const getMovimientosByConsignacion = async (consignacionId) => {
    return await api.get(`/ConsignacionMovimiento/consignacion/${consignacionId}`);
};