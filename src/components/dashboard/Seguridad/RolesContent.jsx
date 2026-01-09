// src/components/dashboard/Seguridad/RolesContent.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRoles } from './hooks/useRoles';
import styles from './RolesContent.module.css';

const RolesContent = () => {
  const { roles, loading, error, eliminarRol } = useRoles();
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const filteredRoles = roles.filter(rol =>
    rol.nombre_rol?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rol.estado?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEliminarRol = async (id) => {
    const result = await eliminarRol(id);
    if (result.success) {
      setDeleteConfirm(null);
    }
  };

  const handleLimpiarBusqueda = () => {
    setSearchTerm('');
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Cargando roles...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <h3>Error al cargar los roles</h3>
        <p>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className={styles.retryButton}
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Card unificada con botones y búsqueda */}
      <div className={styles.actionsSearchCard}>
        <div className={styles.buttonsSection}>
          <Link to="/dashboard/roles/nuevo" className={styles.btnPrimary}>
            <span className={styles.btnIcon}>+</span>
            Adicionar
          </Link>
          <Link to="/dashboard/roles/eliminados" className={styles.btnSecondary}>
            <span className={styles.btnIcon}>🗑️</span>
            Eliminados
          </Link>
        </div>

        <div className={styles.searchSection}>
          <div className={styles.searchContainer}>
            <div className={styles.searchInputGroup}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar roles..."
                className={styles.searchInput}
              />
              {searchTerm && (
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

          {searchTerm && (
            <div className={styles.searchInfo}>
              <p>
                <strong>{filteredRoles.length}</strong> resultado(s) para: 
                <strong> "{searchTerm}"</strong>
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

      {/* Card de estadísticas */}
      <div className={styles.statsCard}>
        <div className={styles.statsHeader}>
          <h3>👥 Gestión de Roles</h3>
          <span className={styles.statBadge}>
            {filteredRoles.length} de {roles.length} rol(es)
          </span>
        </div>
        <p className={styles.statsDescription}>
          Administra los roles activos del sistema. Puedes crear nuevos roles, 
          editar existentes o gestionar los roles eliminados.
        </p>
      </div>

      {error && (
        <div className={styles.errorAlert}>
          {error}
        </div>
      )}

      {/* Tabla de roles */}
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
            {filteredRoles.length === 0 ? (
              <tr>
                <td colSpan="3" className={styles.noData}>
                  {searchTerm ? 
                    'No se encontraron roles que coincidan con la búsqueda' : 
                    'No hay roles registrados'
                  }
                </td>
              </tr>
            ) : (
              filteredRoles.map((rol) => (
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
                    <Link 
                      to={`/dashboard/roles/${rol.id_rol}`} 
                      className={styles.actionBtn}
                      title="Ver detalle"
                    >
                      👁️
                    </Link>
                    <Link 
                      to={`/dashboard/roles/editar/${rol.id_rol}`} 
                      className={styles.actionBtn}
                      title="Editar"
                    >
                      ✏️
                    </Link>
                    <button
                      onClick={() => setDeleteConfirm(rol.id_rol)}
                      className={`${styles.actionBtn} ${styles.deleteButton}`}
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de confirmación */}
      {deleteConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Eliminación</h3>
            <p>¿Estás seguro de que quieres eliminar este rol? Esta acción no se puede deshacer.</p>
            <div className={styles.modalActions}>
              <button
                onClick={() => handleEliminarRol(deleteConfirm)}
                className={styles.confirmDeleteButton}
              >
                Sí, Eliminar
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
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

// ✅ ESTA LÍNEA ES CRÍTICA - DEBE ESTAR PRESENTE
export default RolesContent;