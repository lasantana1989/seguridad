// src/services/seguridad/permisosService.js
import api from '../api';

export const permisosService = {
  // Obtener todos los permisos activos
  async obtenerPermisos() {
    try {
      console.log('🔄 Obteniendo permisos desde la API...');
      const response = await api.get('/Seguridad/Permiso');
      console.log('✅ Permisos obtenidos:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al obtener permisos:', error);
      throw new Error(error.response?.data?.msj || 'Error al obtener permisos');
    }
  },

  // Obtener permisos eliminados
  async obtenerPermisosEliminados() {
    try {
      const response = await api.get('/Seguridad/Permiso/Eliminados');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener permisos eliminados');
    }
  },

  // Obtener un permiso por ID
  async obtenerPermiso(id) {
    try {
      const response = await api.get(`/Seguridad/Permiso/Show/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener el permiso');
    }
  },

  // Crear un nuevo permiso
  async crearPermiso(permisoData) {
    try {
      console.log('🔄 Creando nuevo permiso:', permisoData);
      const response = await api.post('/Seguridad/Permiso', permisoData);
      console.log('✅ Permiso creado correctamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al crear permiso:', error);
      throw new Error(error.response?.data?.msj || 'Error al crear el permiso');
    }
  },

  // Actualizar un permiso
  async actualizarPermiso(id, permisoData) {
    try {
      console.log('🔄 Actualizando permiso ID:', id);
      console.log('📤 Datos recibidos para actualizar:', permisoData);
      
      const response = await api.put(`/Seguridad/Permiso/${id}`, permisoData);
      
      console.log('✅ Respuesta de actualización completa:', response);
      
      if (response.data?.code !== 200) {
        const errorMessage = response.data?.msj || 'Error en el servidor al actualizar el permiso';
        throw new Error(JSON.stringify(errorMessage));
      }
      
      console.log('✅ Permiso actualizado correctamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al actualizar permiso:', error);
      const errorMessage = error.response?.data?.msj || error.message;
      throw new Error(typeof errorMessage === 'object' ? JSON.stringify(errorMessage) : errorMessage);
    }
  },

  // Eliminar permiso (borrado lógico)
  async eliminarPermiso(id) {
    try {
      const response = await api.get(`/Seguridad/Permiso/Borrar/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al eliminar el permiso');
    }
  },

  // Reingresar permiso eliminado
  async reingresarPermiso(id) {
    try {
      const response = await api.get(`/Seguridad/Permiso/Reingresar/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al reingresar el permiso');
    }
  },

  // Eliminar permanentemente
  async eliminarPermanentemente(id) {
    try {
      const response = await api.delete(`/Seguridad/Permiso/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al eliminar permanentemente el permiso');
    }
  },

  // Obtener roles del permiso
  async obtenerRolesPermiso(id) {
    try {
      const response = await api.get(`/Seguridad/Permiso/Rol/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al obtener roles del permiso');
    }
  },

  // Obtener relaciones permiso-rol para poder eliminar
  async obtenerRelacionesPermisoRol(id_permiso) {
    try {
      const response = await api.get('/Seguridad/PermisoRol');
      console.log('🔍 Respuesta completa de relaciones permiso-rol:', response.data);
      
      if (response.data && response.data.data) {
        const relacionesFiltradas = response.data.data.filter(rel => 
          parseInt(rel.id_permiso) === parseInt(id_permiso)
        );
        console.log('📋 Relaciones filtradas para el permiso:', relacionesFiltradas);
        return relacionesFiltradas;
      }
      return [];
    } catch (error) {
      console.error('Error al obtener relaciones permiso-rol:', error);
      return [];
    }
  },

  // 🔥 NUEVOS MÉTODOS PARA PERMISODETALLE

  // Obtener todos los roles disponibles
  async obtenerRoles() {
    try {
      console.log('🔄 Obteniendo roles disponibles desde la API...');
      const response = await api.get('/Seguridad/Rol');
      console.log('✅ Roles obtenidos:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al obtener roles:', error);
      throw new Error(error.response?.data?.msj || 'Error al obtener roles');
    }
  },

  // Obtener usuarios de un rol específico
  async obtenerUsuariosRol(idRol) {
    try {
      console.log(`🔄 Obteniendo usuarios del rol ID: ${idRol}`);
      const response = await api.get(`/Seguridad/Rol/Usuario/${idRol}`);
      console.log(`✅ Usuarios del rol ${idRol}:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`❌ Error al obtener usuarios del rol ${idRol}:`, error);
      throw new Error(error.response?.data?.msj || 'Error al obtener usuarios del rol');
    }
  },

  // Asignar rol a permiso
  async asignarRolPermiso(data) {
    try {
      console.log('🔄 Asignando rol a permiso:', data);
      const response = await api.post('/Seguridad/PermisoRol', data);
      console.log('✅ Rol asignado al permiso correctamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al asignar rol al permiso:', error);
      throw new Error(error.response?.data?.msj || 'Error al asignar rol al permiso');
    }
  },

  // Desasignar rol de permiso
  async desasignarRolPermiso(idRelacion) {
    try {
      console.log(`🔄 Desasignando relación permiso-rol ID: ${idRelacion}`);
      const response = await api.delete(`/Seguridad/PermisoRol/${idRelacion}`);
      console.log('✅ Rol desasignado del permiso correctamente:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al desasignar rol del permiso:', error);
      throw new Error(error.response?.data?.msj || 'Error al desasignar rol del permiso');
    }
  },

  // Obtener todas las relaciones permiso-rol (alternativa más específica)
  async obtenerTodasRelacionesPermisoRol() {
    try {
      console.log('🔄 Obteniendo todas las relaciones permiso-rol...');
      const response = await api.get('/Seguridad/PermisoRol');
      console.log('✅ Todas las relaciones permiso-rol:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Error al obtener relaciones permiso-rol:', error);
      throw new Error(error.response?.data?.msj || 'Error al obtener relaciones permiso-rol');
    }
  },

  // 🔥 MÉTODOS ADICIONALES PARA MEJOR FUNCIONALIDAD

  // Buscar permisos por término
  async buscarPermisos(termino) {
    try {
      const response = await api.get(`/Seguridad/Permiso/Buscar/${termino}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msj || 'Error al buscar permisos');
    }
  },

  // Obtener estadísticas de permisos
  async obtenerEstadisticasPermisos() {
    try {
      const permisos = await this.obtenerPermisos();
      const eliminados = await this.obtenerPermisosEliminados();
      
      return {
        totalActivos: permisos.data?.length || 0,
        totalEliminados: eliminados.data?.length || 0,
        totalGeneral: (permisos.data?.length || 0) + (eliminados.data?.length || 0)
      };
    } catch (error) {
      console.error('Error al obtener estadísticas:', error);
      return {
        totalActivos: 0,
        totalEliminados: 0,
        totalGeneral: 0
      };
    }
  },

  // Validar nombre de permiso único
  async validarNombrePermiso(nombrePermiso, idExcluir = null) {
    try {
      const response = await this.obtenerPermisos();
      const permisos = response.data || [];
      
      const permisoExistente = permisos.find(permiso => 
        permiso.nombre_permiso.toLowerCase() === nombrePermiso.toLowerCase() &&
        permiso.id_permiso !== idExcluir
      );
      
      return !permisoExistente; // true si es único, false si ya existe
    } catch (error) {
      console.error('Error al validar nombre de permiso:', error);
      return false;
    }
  },

  // Obtener permisos por estado
  async obtenerPermisosPorEstado(estado) {
    try {
      const response = await this.obtenerPermisos();
      const permisos = response.data || [];
      
      if (estado === 'Todos') return permisos;
      
      return permisos.filter(permiso => permiso.estado === estado);
    } catch (error) {
      console.error('Error al obtener permisos por estado:', error);
      return [];
    }
  },

  // 🔥 MÉTODOS PARA CACHE Y OPTIMIZACIÓN

  // Cache simple en memoria (opcional)
  _cache: {
    permisos: null,
    roles: null,
    relaciones: null,
    timestamp: null
  },

  // Obtener permisos con cache (1 minuto)
  async obtenerPermisosConCache() {
    const now = Date.now();
    const CACHE_DURATION = 60000; // 1 minuto
    
    if (this._cache.permisos && this._cache.timestamp && 
        (now - this._cache.timestamp) < CACHE_DURATION) {
      console.log('📦 Devolviendo permisos desde cache');
      return this._cache.permisos;
    }
    
    console.log('🔄 Actualizando cache de permisos');
    const permisos = await this.obtenerPermisos();
    this._cache.permisos = permisos;
    this._cache.timestamp = now;
    
    return permisos;
  },

  // Limpiar cache
  limpiarCache() {
    this._cache = {
      permisos: null,
      roles: null,
      relaciones: null,
      timestamp: null
    };
    console.log('🗑️ Cache limpiado');
  },

  // 🔥 MÉTODOS DE UTILIDAD

  // Formatear datos para enviar al backend
  formatearDatosPermiso(datos) {
    return {
      nombre_permiso: datos.nombre_permiso?.trim(),
      descripcion: datos.descripcion?.trim(),
      estado: datos.estado || 'Activo'
    };
  },

  // Validar datos antes de enviar
  validarDatosPermiso(datos) {
    const errores = [];
    
    if (!datos.nombre_permiso || datos.nombre_permiso.trim().length < 3) {
      errores.push('El nombre del permiso debe tener al menos 3 caracteres');
    }
    
    if (!datos.descripcion || datos.descripcion.trim().length < 10) {
      errores.push('La descripción debe tener al menos 10 caracteres');
    }
    
    if (!['Activo', 'Inactivo'].includes(datos.estado)) {
      errores.push('El estado debe ser "Activo" o "Inactivo"');
    }
    
    return errores;
  },

  // Procesar error del servidor
  procesarError(error) {
    console.error('🔧 Procesando error:', error);
    
    if (error.response) {
      // Error del servidor
      const mensaje = error.response.data?.msj || error.response.data?.message || 'Error del servidor';
      const codigo = error.response.status;
      
      return {
        mensaje: typeof mensaje === 'object' ? JSON.stringify(mensaje) : mensaje,
        codigo,
        detalles: error.response.data
      };
    } else if (error.request) {
      // Error de red
      return {
        mensaje: 'Error de conexión. Verifique su conexión a internet.',
        codigo: 0,
        detalles: error.request
      };
    } else {
      // Error del cliente
      return {
        mensaje: error.message,
        codigo: -1,
        detalles: error
      };
    }
  }
};