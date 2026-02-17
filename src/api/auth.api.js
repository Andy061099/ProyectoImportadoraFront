// src/api/auth.api.js
import { apiRequest } from '../config/apiConfig';

/**
 * Inicia sesión de usuario
 * @param {string} email - Email del usuario
 * @param {string} password - Contraseña del usuario
 * @returns {Promise<Object>} Datos de autenticación (accessToken, refreshToken, user)
 */
export const loginApi = async (email, password) => {
    return await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });
};