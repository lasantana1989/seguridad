import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { permisosService } from '../../../services/seguridad/permisosService';
import styles from './PermisosEliminados.module.css';

const PermisosEliminados = () => {
  const [permisos, setPermisos] = useState([]);
  const [permisosFiltrados, setPermisosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [accionConfirm, setAccionConfirm] = useState(null);

  useEffect(() => {
    cargarPermisosEliminados();
  }, []);

  // 🔥 EFECTO PARA FILTRAR PERMISOS ELIMINADOS
  useEffect(() => {
    if (terminoBusqueda.trim() === '') {
      setPermisosFiltrados(permisos);
    } else {
      const filtrados = permisos.filter(permiso =>
        permiso.nombre_permiso.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        permiso.descripcion.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
      setPermisosFiltrados(filtrados);
    }
  }, [terminoBusqueda, permisos]);

  const cargarPermisosEliminados = async () => {
    try {
      setLoading(true);
      const response = await permisosService.obtenerPermisosEliminados();
      const permisosData = response.data || [];
      setPermisos(permisosData);
      setPermisosFiltrados(permisosData);
    } catch (error) {
      setError('Error al cargar los permisos eliminados');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FUNCIONES ACTUALIZADAS CON MODAL
  const handleReingresarPermiso = async (idPermiso, nombrePermiso) => {
    try {
      await permisosService.reingresarPermiso(idPermiso);
      alert(`Permiso "${nombrePermiso}" reingresado correctamente`);
      cargarPermisosEliminados();
    } catch (error) {
      setError('Error al reingresar el permiso');
      console.error('Error:', error);
    } finally {
      setAccionConfirm(null);
    }
  };

  const handleEliminarPermanentemente = async (idPermiso, nombrePermiso) => {
    try {
      await permisosService.eliminarPermanentemente(idPermiso);
      alert(`Permiso "${nombrePermiso}" eliminado permanentemente`);
      cargarPermisosEliminados();
    } catch (error) {
      setError('Error al eliminar permanentemente el permiso');
      console.error('Error:', error);
    } finally {
      setAccionConfirm(null);
    }
  };

  const handleLimpiarBusqueda = () => {
    setTerminoBusqueda('');
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <p>Cargando permisos eliminados...</p>
      </div>
    );
  }

  return (
    <div className={styles.permisosEliminadosContent}>
      {/* 🔥 CARD DE INFORMACIÓN COMO TÍTULO Y EXPLICACIÓN */}
      <div className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <div className={styles.titleSection}>
            <h1>🗑️ Permisos Eliminados</h1>
            <p>Gestión de permisos eliminados temporalmente del sistema</p>
          </div>
          <span className={styles.statBadge}>
            {permisosFiltrados.length} de {permisos.length} permiso(s) eliminado(s)
          </span>
        </div>
        <p className={styles.description}>
          Esta sección muestra los permisos que han sido eliminados temporalmente. 
          Puedes reingresarlos al sistema o eliminarlos permanentemente.
        </p>
      </div>

      {/* 🔥 CARD UNIFICADA CON BOTÓN VOLVER Y BÚSQUEDA */}
      <div className={styles.actionsSearchCard}>
        {/* Botón Volver a la izquierda */}
        <div className={styles.backSection}>
          <Link to="/dashboard/permisos" className={styles.backButton}>
            ← Volver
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
                placeholder="Buscar permisos eliminados..."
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

      {/* Tabla de permisos eliminados */}
      <div className={styles.tableContainer}>
        <table className={styles.permisosTable}>
          <thead>
            <tr>
              <th>Nombre del Permiso</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Fecha de Eliminación</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {permisosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="5" className={styles.noData}>
                  {terminoBusqueda ? 
                    'No se encontraron permisos eliminados que coincidan con la búsqueda' : 
                    'No hay permisos eliminados'
                  }
                </td>
              </tr>
            ) : (
              permisosFiltrados.map((permiso) => (
                <tr key={permiso.id_permiso}>
                  <td>{permiso.nombre_permiso}</td>
                  <td>{permiso.descripcion}</td>
                  <td>
                    <span className={`${styles.estadoBadge} ${styles.estadoInactivo}`}>
                      {permiso.estado}
                    </span>
                  </td>
                  <td>
                    {permiso.deleted_at ? new Date(permiso.deleted_at).toLocaleDateString() : 'No disponible'}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {/* ✅ BOTONES ACTUALIZADOS PARA ABRIR MODAL */}
                      <button
                        onClick={() => setAccionConfirm({
                          tipo: 'reingresar',
                          id: permiso.id_permiso,
                          nombre: permiso.nombre_permiso
                        })}
                        className={styles.actionBtn}
                        title="Reingresar permiso"
                      >
                        🔄
                      </button>
                      <button
                        onClick={() => setAccionConfirm({
                          tipo: 'eliminar',
                          id: permiso.id_permiso,
                          nombre: permiso.nombre_permiso
                        })}
                        className={styles.actionBtn}
                        title="Eliminar permanentemente"
                      >
                        🗑️
                      </button>
                      <Link
                        to={`/dashboard/permisos/${permiso.id_permiso}`}
                        className={styles.actionBtn}
                        title="Ver detalles"
                      >
                        👁️
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ✅ MODAL DE CONFIRMACIÓN */}
      {accionConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>
              {accionConfirm.tipo === 'reingresar' ? 'Reingresar Permiso' : 'Eliminar Permanentemente'}
            </h3>
            <p>
              {accionConfirm.tipo === 'reingresar' 
                ? `¿Estás seguro de que quieres reingresar el permiso "${accionConfirm.nombre}"?`
                : `¿Estás seguro de que quieres eliminar permanentemente el permiso "${accionConfirm.nombre}"? Esta acción NO se puede deshacer.`
              }
            </p>
            <div className={styles.modalActions}>
              <button
                onClick={() => {
                  if (accionConfirm.tipo === 'reingresar') {
                    handleReingresarPermiso(accionConfirm.id, accionConfirm.nombre);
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

export default PermisosEliminados;