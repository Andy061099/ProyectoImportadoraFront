// src/contenedor/api/distribucion.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene las distribuciones de un detalle
 * @param {number} detalleId - ID del detalle (OrigenId)
 * @returns {Promise<Array>} Lista de distribuciones filtradas
 */
export const getDistribucionesByDetalle = async (detalleId) => {
    const data = await api.get("/DistribucionProducto");

    // Filtrar por detalleId (OrigenId)
    return data.filter(d => d.origenId === detalleId);
};

/**
 * Crea una nueva distribución
 * @param {Object} data - Datos de la distribución
 * @returns {Promise<Object>} Datos de la distribución creada
 */
export const createDistribucion = async (data) => {
    return await api.post("/DistribucionProducto", data);
};