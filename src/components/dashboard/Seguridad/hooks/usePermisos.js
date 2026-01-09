// src/components/dashboard/Seguridad/hooks/usePermisos.js
import { useState, useEffect } from 'react';
import { permisosService } from '../../../../services/seguridad/permisosService';

export const usePermisos = () => {
  const [permisos, setPermisos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargarPermisos = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await permisosService.obtenerPermisos();
      setPermisos(response.data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error al cargar permisos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPermisos();
  }, []);

  const crearPermiso = async (permisoData) => {
    try {
      await permisosService.crearPermiso(permisoData);
      await cargarPermisos(); // Recargar la lista
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const actualizarPermiso = async (id, permisoData) => {
    try {
      await permisosService.actualizarPermiso(id, permisoData);
      await cargarPermisos(); // Recargar la lista
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const eliminarPermiso = async (id) => {
    try {
      await permisosService.eliminarPermiso(id);
      await cargarPermisos(); // Recargar la lista
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const reingresarPermiso = async (id) => {
    try {
      await permisosService.reingresarPermiso(id);
      await cargarPermisos(); // Recargar la lista
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  return {
    permisos,
    loading,
    error,
    cargarPermisos,
    crearPermiso,
    actualizarPermiso,
    eliminarPermiso,
    reingresarPermiso
  };
};