// src/almacen/api/almacenUpdate.api.js (o el nombre que tenía)
import { api } from '../../config/apiConfig';

/**
 * Actualiza un almacén existente
 * @param {number} id - ID del almacén
 * @param {Object} almacenData - Datos a actualizar
 * @returns {Promise<Object>} Datos del almacén actualizado
 */
export const updateAlmacen = async (id, almacenData) => {
    return await api.put(`/Almacen/${id}`, almacenData);
};