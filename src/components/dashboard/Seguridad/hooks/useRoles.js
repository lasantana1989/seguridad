// src/components/dashboard/Seguridad/hooks/useRoles.js
import { useState, useEffect } from 'react';
import { rolesService } from '../../../../services/seguridad/rolesService';

export const useRoles = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const obtenerRoles = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('🔄 Obteniendo roles desde API...');
      const response = await rolesService.obtenerRoles();
      
      // La respuesta viene en response.data.data según tu estructura de API
      const rolesData = response.data || [];
      console.log('✅ Roles obtenidos:', rolesData.length, 'roles');
      
      setRoles(rolesData);
      return { success: true, data: rolesData };
    } catch (error) {
      console.error('❌ Error obteniendo roles:', error);
      setError(error.message);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const crearRol = async (rolData) => {
    setLoading(true);
    setError(null);
    try {
      await rolesService.crearRol(rolData);
      await obtenerRoles(); // Recargar la lista
      return { success: true };
    } catch (error) {
      console.error('❌ Error creando rol:', error);
      setError(error.message);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const actualizarRol = async (id, rolData) => {
    setLoading(true);
    setError(null);
    try {
      await rolesService.actualizarRol(id, rolData);
      await obtenerRoles(); // Recargar la lista
      return { success: true };
    } catch (error) {
      console.error('❌ Error actualizando rol:', error);
      setError(error.message);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const eliminarRol = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await rolesService.eliminarRol(id);
      await obtenerRoles(); // Recargar la lista
      return { success: true };
    } catch (error) {
      console.error('❌ Error eliminando rol:', error);
      setError(error.message);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  const obtenerRolesEliminados = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await rolesService.obtenerRolesEliminados();
      return { success: true, data: response.data || [] };
    } catch (error) {
      console.error('❌ Error obteniendo roles eliminados:', error);
      setError(error.message);
      return { success: false, message: error.message };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    obtenerRoles();
  }, []);

  return {
    roles,
    loading,
    error,
    obtenerRoles,
    crearRol,
    actualizarRol,
    eliminarRol,
    obtenerRolesEliminados
  };
};