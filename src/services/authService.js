import api from './api';

// ¿POR QUÉ separar esto en un servicio?
// Para que todos los componentes usen las mismas funciones
// y si cambia la API, solo cambiamos aquí

export const authService = {
  // Función para login
  async login(usuario, password) {
    // ¿POR QUÉ usamos try/catch?
    // Para manejar errores de conexión o respuestas fallidas
    try {
      const response = await api.post('/Login', {
        usuario: usuario,
        password: password
      });
      
      // ¿POR QUÉ retornamos response.data?
      // Porque axios devuelve mucho metadata, nosotros solo queremos los datos
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error de conexión');
    }
  },

  // Función para logout
  async logout() {
    try {
      const response = await api.get('/Logout');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error de conexión');
    }
  },

  // Función para verificar si el usuario está logueado
  // (La crearemos después, cuando tengamos el dashboard)
  async checkAuth() {
    // Esto lo implementaremos más adelante
    return null;
  }
};