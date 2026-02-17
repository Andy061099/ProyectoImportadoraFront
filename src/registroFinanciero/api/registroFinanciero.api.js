// src/financiero/api/registroFinanciero.api.js
import { api } from '../../config/apiConfig';

/**
 * Obtiene registros financieros con filtros opcionales
 * @param {Object} filtros - Objeto con filtros opcionales
 * @param {string} filtros.fechaInicio - Fecha de inicio
 * @param {string} filtros.fechaFin - Fecha de fin
 * @param {string} filtros.usuarioNombre - Nombre del usuario
 * @param {number} filtros.tipo - Tipo de registro
 * @returns {Promise<Array>} Lista de registros financieros
 */
export const getRegistrosFinancieros = async (filtros = {}) => {
    // Construir query params
    const params = new URLSearchParams();

    if (filtros.fechaInicio) {
        params.append('fechaInicio', filtros.fechaInicio);
    }

    if (filtros.fechaFin) {
        params.append('fechaFin', filtros.fechaFin);
    }

    if (filtros.usuarioNombre) {
        params.append('usuarioNombre', filtros.usuarioNombre);
    }

    if (filtros.tipo !== null && filtros.tipo !== undefined && filtros.tipo !== '') {
        params.append('tipo', filtros.tipo);
    }

    const queryString = params.toString();
    const endpoint = `/RegistroFinanciero${queryString ? '?' + queryString : ''}`;

    return await api.get(endpoint);
};

/**
 * Obtiene un registro financiero por ID
 * @param {string} id - ID del registro financiero
 * @returns {Promise<Object>} Datos del registro financiero
 */
export const getRegistroFinancieroById = async (id) => {
    return await api.get(`/RegistroFinanciero/${id}`);
};

/**
 * Crea un nuevo registro financiero
 * @param {Object} data - Datos del registro financiero
 * @param {Date} data.fecha - Fecha del registro
 * @param {number} data.tipo - Tipo de registro (1: Ingreso, 2: Gasto)
 * @param {boolean} data.transferencia - Si es transferencia
 * @param {string} data.almacenId - ID del almacén (opcional)
 * @param {number} data.monto - Monto del registro
 * @param {string} data.referenciaTipo - Tipo de referencia
 * @param {number} data.monedaDeclarada - Moneda (1: CUP, 2: USD, 3: MLC, 4: EUR)
 * @param {string} data.referenciaId - ID de referencia (opcional)
 * @param {string} data.observaciones - Observaciones (opcional)
 * @param {string} data.usuarioId - ID del usuario
 * @returns {Promise<Object>} Registro financiero creado
 */
export const createRegistroFinanciero = async (data) => {
    return await api.post('/RegistroFinanciero', data);
};