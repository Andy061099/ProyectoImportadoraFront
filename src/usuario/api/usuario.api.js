// src/usuarios/api/usuario.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene todos los usuarios
 * @returns {Promise<Array>} Lista de usuarios
 */
export const getUsuarios = async () => {
    return await api.get("/Usuario");
};

/**
 * Obtiene un usuario por ID
 * @param {number} id - ID del usuario
 * @returns {Promise<Object>} Datos del usuario
 */
export const getUsuarioById = async (id) => {
    return await api.get(`/Usuario/${id}`);
};

/**
 * Crea un nuevo usuario
 * @param {Object} usuarioData - Datos del usuario
 * @returns {Promise<Object>} Datos del usuario creado
 */
export const createUsuario = async (usuarioData) => {
    return await api.post("/Usuario", usuarioData);
};

/**
 * Actualiza un usuario existente
 * @param {number} id - ID del usuario
 * @param {Object} usuarioData - Datos a actualizar
 * @returns {Promise<Object>} Datos del usuario actualizado
 */
export const updateUsuario = async (id, usuarioData) => {
    return await api.put(`/Usuario/${id}`, usuarioData);
};

/**
 * Desactiva/elimina un usuario
 * @param {number} id - ID del usuario
 * @returns {Promise<Object>} Confirmación de desactivación
 */
export const deleteUsuario = async (id) => {
    return await api.delete(`/Usuario/${id}`);
};