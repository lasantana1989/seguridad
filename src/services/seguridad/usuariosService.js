import api from '../api';
import bcrypt from 'bcryptjs';

export const usuariosService = {
  // Obtener todos los usuarios activos
  async obtenerUsuarios() {
    try {
      console.log('🔄 Obteniendo usuarios desde la API...');
      const response = await api.get('/Seguridad/Usuario');
      console.log('✅ Usuarios obtenidos:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al obtener usuarios:', error);
      throw new Error(error.response?.data?.msj || 'Error al obtener usuarios');
    }
  },

  // Obtener usuarios eliminados
  async obtenerUsuariosEliminados() {
    try {
      const response = await api.get('/Seguridad/Usuario/Eliminados');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener usuarios eliminados');
    }
  },

  // Obtener un usuario por ID
  async obtenerUsuario(id) {
    try {
      const response = await api.get(`/Seguridad/Usuario/Show/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener el usuario');
    }
  },

  // Crear un nuevo usuario
  async crearUsuario(usuarioData) {
    try {
      // 🔥 HASHEAR PASSWORD antes de enviar
      const datosConHash = {
        ...usuarioData,
        password: await this.hashPassword(usuarioData.password)
      };
      
      console.log('🔐 Password hasheado para creación');
      const response = await api.post('/Seguridad/Usuario', datosConHash);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al crear el usuario');
    }
  },

  // Actualizar un usuario
  async actualizarUsuario(id, usuarioData) {
    try {
      console.log('🔄 Actualizando usuario ID:', id);
      console.log('📤 Datos recibidos para actualizar:', usuarioData);
      
      // 🔥 HASHEAR PASSWORD si está presente
      const datosConHash = { ...usuarioData };
      if (usuarioData.password) {
        datosConHash.password = await this.hashPassword(usuarioData.password);
        console.log('🔐 Password hasheado para actualización');
      }
      
      const response = await api.put(`/Seguridad/Usuario/${id}`, datosConHash);
      
      console.log('✅ Respuesta de actualización completa:', response);
      
      if (response.data?.code !== 200) {
        const errorMessage = response.data?.msj || 'Error en el servidor al actualizar el usuario';
        throw new Error(JSON.stringify(errorMessage));
      }
      
      console.log('✅ Usuario actualizado correctamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al actualizar usuario:', error);
      const errorMessage = error.response?.data?.msj || error.message;
      throw new Error(typeof errorMessage === 'object' ? JSON.stringify(errorMessage) : errorMessage);
    }
  },

  // 🔥 FUNCIÓN PARA HASHEAR PASSWORD (igual que el backend PHP)
  async hashPassword(password) {
    // Usar bcryptjs para replicar password_hash de PHP
    // El salt se genera automáticamente con 10 rounds (por defecto)
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  },

  // Eliminar usuario (borrado lógico)
  async eliminarUsuario(id) {
    try {
      const response = await api.get(`/Seguridad/Usuario/Borrar/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al eliminar el usuario');
    }
  },

  // Reingresar usuario eliminado
  async reingresarUsuario(id) {
    try {
      const response = await api.get(`/Seguridad/Usuario/Reingresar/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al reingresar el usuario');
    }
  },

  async eliminarPermanentemente(id) {
    try {
      const response = await api.delete(`/Seguridad/Usuario/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al eliminar permanentemente el usuario');
    }
  },

  // Obtener roles del usuario
  async obtenerRolesUsuario(id) {
    try {
      const response = await api.get(`/Seguridad/Usuario/Rol/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener roles del usuario');
    }
  },

  // 🔥 NUEVOS MÉTODOS PARA GESTIÓN DE ROLES

  // Obtener roles disponibles del sistema
  async obtenerRolesDisponibles() {
    try {
      const response = await api.get('/Seguridad/Rol');
      return response.data;
    } catch (error) {
      console.error('Error al obtener roles disponibles:', error);
      throw new Error(error.response?.data?.msj || 'Error al obtener roles disponibles');
    }
  },

  // Asignar rol a usuario
  async asignarRolUsuario(id_usuario, id_rol) {
    try {
      const response = await api.post('/Seguridad/RolUsuario', {
        id_usuario: parseInt(id_usuario),
        id_rol: parseInt(id_rol)
      });
      return response.data;
    } catch (error) {
      console.error('Error al asignar rol:', error);
      throw new Error(error.response?.data?.msj || 'Error al asignar rol al usuario');
    }
  },

  // Desasignar rol de usuario
  async desasignarRolUsuario(id_relacion) {
    try {
      const response = await api.delete(`/Seguridad/RolUsuario/${id_relacion}`);
      return response.data;
    } catch (error) {
      console.error('Error al desasignar rol:', error);
      throw new Error(error.response?.data?.msj || 'Error al desasignar rol del usuario');
    }
  },

  // Obtener relaciones rol-usuario para poder eliminar
  // Obtener relaciones rol-usuario para poder eliminar
  async obtenerRelacionesRolUsuario(id_usuario) {
    try {
      const response = await api.get('/Seguridad/RolUsuario');
      console.log('🔍 Respuesta completa de relaciones:', response.data);
      
      if (response.data && response.data.data) {
        const relacionesFiltradas = response.data.data.filter(rel => 
          parseInt(rel.id_usuario) === parseInt(id_usuario)
        );
        console.log('📋 Relaciones filtradas para el usuario:', relacionesFiltradas);
        return relacionesFiltradas;
      }
      return [];
    } catch (error) {
      console.error('Error al obtener relaciones:', error);
      // Si falla, devolver array vacío para no bloquear la UI
      return [];
    }
  },

  // Obtener permisos de un rol (corregido)
  async obtenerPermisosRol(id_rol) {
    try {
      const response = await api.get(`/Seguridad/Rol/Permisos/${id_rol}`);
      console.log(`🔐 Permisos del rol ${id_rol}:`, response.data);
      return response.data;
    } catch (error) {
      console.error('Error al obtener permisos del rol:', error);
      // Devolver objeto con data vacío para mantener consistencia
      return { data: [] };
    }
  },

  // 🔥 MÉTODO PARA VERIFICAR SI EL USUARIO TIENE UN ROL ESPECÍFICO
  async usuarioTieneRol(id_usuario, id_rol) {
    try {
      const roles = await this.obtenerRolesUsuario(id_usuario);
      return roles.data?.some(rol => rol.id_rol === parseInt(id_rol)) || false;
    } catch (error) {
      console.error('Error al verificar rol del usuario:', error);
      return false;
    }
  },

  // 🔥 MÉTODO PARA OBTENER TODOS LOS PERMISOS DEL USUARIO (de todos sus roles)
  async obtenerTodosPermisosUsuario(id_usuario) {
    try {
      const roles = await this.obtenerRolesUsuario(id_usuario);
      const todosPermisos = [];
      
      for (const rol of roles.data || []) {
        try {
          const permisosRol = await this.obtenerPermisosRol(rol.id_rol);
          if (permisosRol.data) {
            todosPermisos.push(...permisosRol.data);
          }
        } catch (error) {
          console.warn(`No se pudieron obtener permisos del rol ${rol.id_rol}:`, error);
        }
      }
      
      // Eliminar duplicados
      return [...new Map(todosPermisos.map(permiso => [permiso.id_permiso, permiso])).values()];
    } catch (error) {
      console.error('Error al obtener todos los permisos del usuario:', error);
      return [];
    }
  }
};