import axios from 'axios';

// Configuración base de Axios - ¿POR QUÉ?
// Para no tener que escribir "http://localhost/Materno/" en cada petición
const api = axios.create({
  baseURL: 'http://localhost/Materno/', // Tu URL base
  timeout: 10000, // 10 segundos máximo de espera
});

// Interceptor para requests - ¿POR QUÉ?
// Para ver en consola qué peticiones se están haciendo (debugging)
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 Haciendo petición a: ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para responses - ¿POR QUÉ?
// Para manejar errores globalmente y ver respuestas
api.interceptors.response.use(
  (response) => {
    console.log('✅ Respuesta exitosa:', response.data);
    return response;
  },
  (error) => {
    console.log('❌ Error en petición:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;