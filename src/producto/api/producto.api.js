// src/productos/api/producto.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene todos los productos
 * @returns {Promise<Array>} Lista de productos
 */
export const getProductos = async () => {
    return await api.get("/Producto");
};

/**
 * Crea un nuevo producto
 * @param {Object} data - Datos del producto
 * @returns {Promise<Object>} Datos del producto creado
 */
export const createProducto = async (data) => {
    return await api.post("/Producto", data);
};

/**
 * Actualiza un producto existente
 * @param {number} id - ID del producto
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<Object>} Datos del producto actualizado
 */
export const updateProducto = async (id, data) => {
    return await api.put(`/Producto/${id}`, data);
};