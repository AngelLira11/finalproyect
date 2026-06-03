import axios from 'axios';

// Instancia global de Axios apuntando al puerto de tu backend
const API = axios.create({
    baseURL: 'http://localhost:5000/api'
});

// INTERCEPTOR: Inserta el token en las cabeceras automáticamente si existe
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// INTERCEPTOR: Si el servidor responde 401 (Token inválido/expirado), limpia la sesión y manda al login
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default API;