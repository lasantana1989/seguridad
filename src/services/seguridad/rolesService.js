// src/services/seguridad/rolesService.js
import api from '../api';

export const rolesService = {
  // Obtener todos los roles activos
  async obtenerRoles() {
    try {
      console.log('🔄 Obteniendo roles desde la API...');
      const response = await api.get('/Seguridad/Rol');
      console.log('✅ Roles obtenidos:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al obtener roles:', error);
      throw new Error(error.response?.data?.msj || 'Error al obtener roles');
    }
  },

  // Obtener roles eliminados
  async obtenerRolesEliminados() {
    try {
      const response = await api.get('/Seguridad/Rol/Eliminados');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener roles eliminados');
    }
  },

  // Obtener un rol por ID
  async obtenerRol(id) {
    try {
      const response = await api.get(`/Seguridad/Rol/Show/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener el rol');
    }
  },

  // Crear un nuevo rol
  async crearRol(rolData) {
    try {
      console.log('🔄 Creando nuevo rol:', rolData);
      const response = await api.post('/Seguridad/Rol', rolData);
      console.log('✅ Rol creado correctamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al crear rol:', error);
      throw new Error(error.response?.data?.msj || 'Error al crear el rol');
    }
  },

  // Actualizar un rol
  async actualizarRol(id, rolData) {
    try {
      console.log('🔄 Actualizando rol ID:', id);
      console.log('📤 Datos recibidos para actualizar:', rolData);
      
      const response = await api.put(`/Seguridad/Rol/${id}`, rolData);
      
      console.log('✅ Respuesta de actualización completa:', response);
      
      if (response.data?.code !== 200) {
        const errorMessage = response.data?.msj || 'Error en el servidor al actualizar el rol';
        throw new Error(JSON.stringify(errorMessage));
      }
      
      console.log('✅ Rol actualizado correctamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al actualizar rol:', error);
      const errorMessage = error.response?.data?.msj || error.message;
      throw new Error(typeof errorMessage === 'object' ? JSON.stringify(errorMessage) : errorMessage);
    }
  },

  // Eliminar rol (borrado lógico)
  async eliminarRol(id) {
    try {
      const response = await api.get(`/Seguridad/Rol/Borrar/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al eliminar el rol');
    }
  },

  // Reingresar rol eliminado
  async reingresarRol(id) {
    try {
      const response = await api.get(`/Seguridad/Rol/Reingresar/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al reingresar el rol');
    }
  },

  // Eliminar permanentemente
  async eliminarPermanentemente(id) {
    try {
      const response = await api.delete(`/Seguridad/Rol/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al eliminar permanentemente el rol');
    }
  },

  // Obtener permisos del rol
  async obtenerPermisosRol(id) {
    try {
      const response = await api.get(`/Seguridad/Rol/Permisos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener permisos del rol');
    }
  },

  // Obtener usuarios del rol
  async obtenerUsuariosRol(id) {
    try {
      const response = await api.get(`/Seguridad/Rol/Usuario/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener usuarios del rol');
    }
  },

  // Obtener todos los permisos disponibles
  async obtenerPermisos() {
    try {
      const response = await api.get('/Seguridad/Permiso');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener permisos');
    }
  },

  // Asignar permiso a rol
  async asignarPermisoRol(permisoData) {
    try {
      const response = await api.post('/Seguridad/PermisoRol', permisoData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al asignar permiso al rol');
    }
  },

  // Eliminar permiso de rol
  async eliminarPermisoRol(id) {
    try {
      const response = await api.delete(`/Seguridad/PermisoRol/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al eliminar permiso del rol');
    }
  },

  // 🔥 NUEVOS MÉTODOS PARA GESTIÓN DE USUARIOS

  // Desasignar usuario del rol
  async desasignarUsuarioRol(id_relacion) {
    try {
      const response = await api.delete(`/Seguridad/RolUsuario/${id_relacion}`);
      return response.data;
    } catch (error) {
      console.error('Error al desasignar usuario del rol:', error);
      throw new Error(error.response?.data?.msj || 'Error al desasignar usuario del rol');
    }
  },

  // Obtener relaciones rol-usuario para poder eliminar
  async obtenerRelacionesRolUsuario(id_rol) {
    try {
      const response = await api.get('/Seguridad/RolUsuario');
      console.log('🔍 Respuesta completa de relaciones:', response.data);
      
      if (response.data && response.data.data) {
        const relacionesFiltradas = response.data.data.filter(rel => 
          parseInt(rel.id_rol) === parseInt(id_rol)
        );
        console.log('📋 Relaciones filtradas para el rol:', relacionesFiltradas);
        return relacionesFiltradas;
      }
      return [];
    } catch (error) {
      console.error('Error al obtener relaciones:', error);
      // Si falla, devolver array vacío para no bloquear la UI
      return [];
    }
  },

  // 🔥 MÉTODO PARA OBTENER RELACIONES PERMISO-ROL (para futura implementación)
  async obtenerRelacionesPermisoRol(id_rol) {
    try {
      const response = await api.get('/Seguridad/PermisoRol');
      if (response.data && response.data.data) {
        return response.data.data.filter(rel => 
          parseInt(rel.id_rol) === parseInt(id_rol)
        );
      }
      return [];
    } catch (error) {
      console.error('Error al obtener relaciones permiso-rol:', error);
      return [];
    }
  }
};