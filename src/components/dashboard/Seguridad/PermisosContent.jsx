import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { permisosService } from '../../../services/seguridad/permisosService';
import styles from './PermisosContent.module.css';

const PermisosContent = () => {
  const [permisos, setPermisos] = useState([]);
  const [permisosFiltrados, setPermisosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    cargarPermisos();
  }, []);

  // 🔥 EFECTO PARA FILTRAR PERMISOS CUANDO CAMBIA EL TÉRMINO DE BÚSQUEDA
  useEffect(() => {
    if (terminoBusqueda.trim() === '') {
      setPermisosFiltrados(permisos);
    } else {
      const filtrados = permisos.filter(permiso =>
        permiso.nombre_permiso?.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        permiso.descripcion?.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        permiso.estado?.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
      setPermisosFiltrados(filtrados);
    }
  }, [terminoBusqueda, permisos]);

  const cargarPermisos = async () => {
    try {
      setLoading(true);
      const response = await permisosService.obtenerPermisos();
      const permisosData = response.data || [];
      setPermisos(permisosData);
      setPermisosFiltrados(permisosData);
    } catch (error) {
      setError('Error al cargar los permisos');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FUNCIÓN ACTUALIZADA CON MODAL
  const handleEliminarPermiso = async (id) => {
    try {
      await permisosService.eliminarPermiso(id);
      cargarPermisos(); // Recargar la lista
      setDeleteConfirm(null); // Cerrar modal después de eliminar
    } catch (error) {
      setError('Error al eliminar el permiso');
      console.error('Error:', error);
    }
  };

  const handleLimpiarBusqueda = () => {
    setTerminoBusqueda('');
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <p>Cargando permisos...</p>
      </div>
    );
  }

  return (
    <div className={styles.permisosContent}>
      {/* 🔥 CARD UNIFICADA CON BOTONES Y BÚSQUEDA */}
      <div className={styles.actionsSearchCard}>
        {/* Botones a la izquierda */}
        <div className={styles.buttonsSection}>
          <Link to="/dashboard/permisos/nuevo" className={styles.btnPrimary}>
            <span className={styles.btnIcon}>+</span>
            Adicionar
          </Link>
          <Link to="/dashboard/permisos/eliminados" className={styles.btnSecondary}>
            <span className={styles.btnIcon}>🗑️</span>
            Eliminados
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
                placeholder="Buscar permisos por nombre, descripción o estado..."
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
                <strong>{permisosFiltrados.length}</strong> resultado(s) para: 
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

      {/* Mensaje de error */}
      {error && (
        <div className={styles.errorAlert}>
          {error}
        </div>
      )}

      {/* Información de estadísticas */}
      <div className={styles.statsCard}>
        <div className={styles.statsHeader}>
          <h3>🔐 Gestión de Permisos</h3>
          <span className={styles.statBadge}>
            {permisosFiltrados.length} de {permisos.length} permiso(s)
          </span>
        </div>
        <p className={styles.statsDescription}>
          Administra los permisos activos del sistema. Los permisos definen las acciones 
          específicas que los usuarios pueden realizar según sus roles asignados.
        </p>
      </div>

      {/* Tabla de permisos */}
      <div className={styles.tableContainer}>
        <table className={styles.permisosTable}>
          <thead>
            <tr>
              <th>Nombre del Permiso</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Detalles</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {permisosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="5" className={styles.noData}>
                  {terminoBusqueda ? 
                    'No se encontraron permisos que coincidan con la búsqueda' : 
                    'No hay permisos registrados'
                  }
                </td>
              </tr>
            ) : (
              permisosFiltrados.map((permiso) => (
                <tr key={permiso.id_permiso}>
                  <td className={styles.permisoName}>
                    <strong>{permiso.nombre_permiso}</strong>
                  </td>
                  <td className={styles.permisoDescription}>
                    {permiso.descripcion || 'Sin descripción'}
                  </td>
                  <td>
                    <span className={`${styles.status} ${
                      permiso.estado === 'Activo' ? styles.active : styles.inactive
                    }`}>
                      {permiso.estado}
                    </span>
                  </td>
                  <td>
                    <Link 
                      to={`/dashboard/permisos/${permiso.id_permiso}`}
                      className={styles.detailsLink}
                      title="Ver detalles del permiso"
                    >
                      👁️
                    </Link>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Link
                        to={`/dashboard/permisos/editar/${permiso.id_permiso}`}
                        className={styles.actionBtn}
                        title="Editar permiso"
                      >
                        ✏️
                      </Link>
                      {/* ✅ BOTÓN ACTUALIZADO PARA ABRIR MODAL */}
                      <button
                        onClick={() => setDeleteConfirm({
                          id: permiso.id_permiso,
                          nombre: permiso.nombre_permiso
                        })}
                        className={styles.actionBtn}
                        title="Eliminar permiso"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ MODAL DE CONFIRMACIÓN (igual que en UsuariosContent) */}
      {deleteConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Eliminación</h3>
            <p>¿Estás seguro de que quieres eliminar el permiso "{deleteConfirm.nombre}"? Esta acción no se puede deshacer.</p>
            <div className={styles.modalActions}>
              <button
                onClick={() => handleEliminarPermiso(deleteConfirm.id)}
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

export default PermisosContent;