// src/config/apiConfig.js

const API_CONFIG = {
    baseURL: import.meta.env.VITE_API_URL,
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000,
};

export const getAuthToken = () => {
    return localStorage.getItem("token");
};

export const getDefaultHeaders = (additionalHeaders = {}) => {
    const token = getAuthToken();

    return {
        "Content-Type": "application/json",
        ...(token && { "Authorization": `Bearer ${token}` }),
        ...additionalHeaders
    };
};

export const apiRequest = async (endpoint, options = {}) => {
    const url = `${API_CONFIG.baseURL}${endpoint}`;

    const config = {
        ...options,
        headers: getDefaultHeaders(options.headers || {})
    };

    try {
        const response = await fetch(url, config);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || `Error ${response.status}: ${response.statusText}`);
        }

        if (!result.success) {
            throw new Error(result.message || "Error en la respuesta de la API");
        }

        return result.data;
    } catch (error) {
        console.error(`API Request Error [${endpoint}]:`, error);
        throw error;
    }
};

export const api = {
    get: (endpoint, options = {}) =>
        apiRequest(endpoint, { ...options, method: "GET" }),

    post: (endpoint, data, options = {}) =>
        apiRequest(endpoint, {
            ...options,
            method: "POST",
            body: JSON.stringify(data)
        }),

    put: (endpoint, data, options = {}) =>
        apiRequest(endpoint, {
            ...options,
            method: "PUT",
            body: JSON.stringify(data)
        }),

    delete: (endpoint, options = {}) =>
        apiRequest(endpoint, { ...options, method: "DELETE" }),

    patch: (endpoint, data, options = {}) =>
        apiRequest(endpoint, {
            ...options,
            method: "PATCH",
            body: JSON.stringify(data)
        })
};

export default API_CONFIG;