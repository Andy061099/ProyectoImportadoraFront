// src/contenedor/api/contenedor.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene todos los contenedores
 * @returns {Promise<Array>} Lista de contenedores
 */
export const getContenedores = async () => {
    return await api.get("/Contenedor");
};

/**
 * Crea un nuevo contenedor
 * @param {Object} data - Datos del contenedor
 * @returns {Promise<Object>} Datos del contenedor creado
 */
export const createContenedor = async (data) => {
    return await api.post("/Contenedor", data);
};

/**
 * Actualiza un contenedor existente
 * @param {number} id - ID del contenedor
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Datos del contenedor actualizado
 */
export const updateContenedor = async (id, data) => {
    return await api.put(`/Contenedor/${id}`, data);
};