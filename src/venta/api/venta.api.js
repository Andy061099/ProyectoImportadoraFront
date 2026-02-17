// src/ventas/api/venta.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene todas las ventas
 * @returns {Promise<Array>} Lista de ventas
 */
export const getVentas = async () => {
    return await api.get("/Venta");
};

/**
 * Obtiene una venta por ID
 * @param {number} id - ID de la venta
 * @returns {Promise<Object>} Datos de la venta
 */
export const getVentaById = async (id) => {
    return await api.get(`/Venta/${id}`);
};

/**
 * Crea una nueva venta
 * @param {Object} data - Datos de la venta
 * @returns {Promise<Object>} Datos de la venta creada
 */
export const createVenta = async (data) => {
    return await api.post("/Venta", data);
};

/**
 * Obtiene productos vendidos con filtros
 * @param {Object} filters - Filtros { fechaInicio, fechaFin, productoId }
 * @returns {Promise<Array>} Lista de productos vendidos
 */
export const getProductosVendidos = async (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.fechaInicio) {
        params.append('fechaInicio', filters.fechaInicio);
    }
    if (filters.fechaFin) {
        params.append('fechaFin', filters.fechaFin);
    }
    if (filters.productoId) {
        params.append('productoId', filters.productoId);
    }

    const queryString = params.toString();
    const endpoint = queryString ? `/Venta/productos-vendidos?${queryString}` : '/Venta/productos-vendidos';

    return await api.get(endpoint);
};