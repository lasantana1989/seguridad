// src/components/dashboard/Seguridad/RolesEliminados.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { rolesService } from '../../../services/seguridad/rolesService';
import styles from './RolesEliminados.module.css';

const RolesEliminados = () => {
  const [roles, setRoles] = useState([]);
  const [rolesFiltrados, setRolesFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [accionConfirm, setAccionConfirm] = useState(null);

  useEffect(() => {
    cargarRolesEliminados();
  }, []);

  useEffect(() => {
    if (terminoBusqueda.trim() === '') {
      setRolesFiltrados(roles);
    } else {
      const filtrados = roles.filter(rol =>
        rol.nombre_rol.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        rol.estado.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
      setRolesFiltrados(filtrados);
    }
  }, [terminoBusqueda, roles]);

  const cargarRolesEliminados = async () => {
    try {
      setLoading(true);
      const response = await rolesService.obtenerRolesEliminados();
      const rolesData = response.data || [];
      setRoles(rolesData);
      setRolesFiltrados(rolesData);
      setError('');
    } catch (error) {
      console.error('Error al cargar roles eliminados:', error);
      setError('Error al cargar los roles eliminados');
    } finally {
      setLoading(false);
    }
  };

  const handleReingresarRol = async (idRol, nombreRol) => {
    try {
      await rolesService.reingresarRol(idRol);
      alert(`Rol "${nombreRol}" reingresado correctamente`);
      await cargarRolesEliminados();
    } catch (error) {
      console.error('Error al reingresar rol:', error);
      setError('Error al reingresar el rol');
    } finally {
      setAccionConfirm(null);
    }
  };

  const handleEliminarPermanentemente = async (idRol, nombreRol) => {
    try {
      await rolesService.eliminarPermanentemente(idRol);
      alert(`Rol "${nombreRol}" eliminado permanentemente`);
      await cargarRolesEliminados();
    } catch (error) {
      console.error('Error al eliminar permanentemente:', error);
      setError('Error al eliminar el rol permanentemente');
    } finally {
      setAccionConfirm(null);
    }
  };

  const handleLimpiarBusqueda = () => {
    setTerminoBusqueda('');
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Cargando roles eliminados...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* 🔥 CARD UNIFICADA CON BOTONES Y BÚSQUEDA */}
      <div className={styles.actionsSearchCard}>
        {/* Botón Volver a la izquierda */}
        <div className={styles.backSection}>
          <Link to="/dashboard/roles" className={styles.backButton}>
            ← Volver a Roles
          </Link>
        </div>

        {/* Buscador a la derecha */}
        <div className={styles.searchSection}>
          <div className={styles.searchContainer}>
            <div className={styles.searchInputGroup}>
              <input
                type="text"
                value={terminoBusqueda}
                onChange={(e) => setTerminoBusqueda(e.target.value)}
                placeholder="Buscar roles eliminados..."
                className={styles.searchInput}
              />
              {terminoBusqueda && (
                <button
                  onClick={handleLimpiarBusqueda}
                  className={styles.clearButton}
                  title="Limpiar búsqueda"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {terminoBusqueda && (
            <div className={styles.searchInfo}>
              <p>
                <strong>{rolesFiltrados.length}</strong> resultado(s) para: 
                <strong> "{terminoBusqueda}"</strong>
              </p>
              <button
                onClick={handleLimpiarBusqueda}
                className={styles.clearLink}
              >
                Limpiar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Card de información */}
      <div className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <div className={styles.titleSection}>
            <h1>🗑️ Roles Eliminados</h1>
            <p>Gestión de roles eliminados temporalmente del sistema</p>
          </div>
          <span className={styles.statBadge}>
            {rolesFiltrados.length} de {roles.length} rol(es) eliminado(s)
          </span>
        </div>
        <p className={styles.description}>
          Esta sección muestra los roles que han sido eliminados temporalmente. 
          Puedes reingresarlos al sistema o eliminarlos permanentemente.
        </p>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className={styles.errorAlert}>
          {error}
        </div>
      )}

      {/* Tabla de roles eliminados */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Nombre del Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rolesFiltrados.length === 0 ? (
              <tr>
                <td colSpan="3" className={styles.noData}>
                  {terminoBusqueda ? 
                    'No se encontraron roles eliminados que coincidan con la búsqueda' : 
                    'No hay roles eliminados'
                  }
                </td>
              </tr>
            ) : (
              rolesFiltrados.map((rol) => (
                <tr key={rol.id_rol} className={styles.tableRow}>
                  <td className={styles.roleName}>
                    <strong>{rol.nombre_rol}</strong>
                  </td>
                  <td>
                    <span className={`${styles.status} ${
                      rol.estado === 'Activo' ? styles.active : styles.inactive
                    }`}>
                      {rol.estado}
                    </span>
                  </td>
                  <td className={styles.actions}>
                    <button
                      onClick={() => setAccionConfirm({
                        tipo: 'reingresar',
                        id: rol.id_rol,
                        nombre: rol.nombre_rol
                      })}
                      className={`${styles.actionBtn} ${styles.reingresarBtn}`}
                      title="Reingresar rol"
                    >
                      🔄
                    </button>
                    <button
                      onClick={() => setAccionConfirm({
                        tipo: 'eliminar',
                        id: rol.id_rol,
                        nombre: rol.nombre_rol
                      })}
                      className={`${styles.actionBtn} ${styles.eliminarBtn}`}
                      title="Eliminar permanentemente"
                    >
                      🗑️
                    </button>
                    <Link
                      to={`/dashboard/roles/${rol.id_rol}`}
                      className={styles.actionBtn}
                      title="Ver detalles"
                    >
                      👁️
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de confirmación */}
      {accionConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>
              {accionConfirm.tipo === 'reingresar' ? 'Reingresar Rol' : 'Eliminar Permanentemente'}
            </h3>
            <p>
              {accionConfirm.tipo === 'reingresar' 
                ? `¿Estás seguro de que quieres reingresar el rol "${accionConfirm.nombre}"?`
                : `¿Estás seguro de que quieres eliminar permanentemente el rol "${accionConfirm.nombre}"? Esta acción NO se puede deshacer.`
              }
            </p>
            <div className={styles.modalActions}>
              <button
                onClick={() => {
                  if (accionConfirm.tipo === 'reingresar') {
                    handleReingresarRol(accionConfirm.id, accionConfirm.nombre);
                  } else {
                    handleEliminarPermanentemente(accionConfirm.id, accionConfirm.nombre);
                  }
                }}
                className={
                  accionConfirm.tipo === 'reingresar' 
                    ? styles.confirmReingresarButton 
                    : styles.confirmEliminarButton
                }
              >
                {accionConfirm.tipo === 'reingresar' ? 'Sí, Reingresar' : 'Sí, Eliminar'}
              </button>
              <button
                onClick={() => setAccionConfirm(null)}
                className={styles.cancelButton}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesEliminados;