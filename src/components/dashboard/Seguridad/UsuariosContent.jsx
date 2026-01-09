import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usuariosService } from '../../../services/seguridad/usuariosService';
import styles from './UsuariosContent.module.css';

const UsuariosContent = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null); // ✅ Nuevo estado para el modal

  useEffect(() => {
    cargarUsuarios();
  }, []);

  // 🔥 EFECTO PARA FILTRAR USUARIOS CUANDO CAMBIA EL TÉRMINO DE BÚSQUEDA
  useEffect(() => {
    if (terminoBusqueda.trim() === '') {
      setUsuariosFiltrados(usuarios);
    } else {
      const filtrados = usuarios.filter(usuario =>
        usuario.nombre_apellidos.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        usuario.ci.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        usuario.email.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
        usuario.usuario.toLowerCase().includes(terminoBusqueda.toLowerCase())
      );
      setUsuariosFiltrados(filtrados);
    }
  }, [terminoBusqueda, usuarios]);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await usuariosService.obtenerUsuarios();
      const usuariosData = response.data || [];
      setUsuarios(usuariosData);
      setUsuariosFiltrados(usuariosData);
    } catch (error) {
      setError('Error al cargar los usuarios');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FUNCIÓN ACTUALIZADA CON MODAL
  const handleEliminarUsuario = async (id) => {
    try {
      await usuariosService.eliminarUsuario(id);
      cargarUsuarios(); // Recargar la lista
      setDeleteConfirm(null); // Cerrar modal después de eliminar
    } catch (error) {
      setError('Error al eliminar el usuario');
      console.error('Error:', error);
    }
  };

  const handleLimpiarBusqueda = () => {
    setTerminoBusqueda('');
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <p>Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className={styles.usuariosContent}>
      {/* 🔥 CARD UNIFICADA CON BOTONES Y BÚSQUEDA */}
      <div className={styles.actionsSearchCard}>
        {/* Botones a la izquierda */}
        <div className={styles.buttonsSection}>
          <Link to="/dashboard/usuarios/nuevo" className={styles.btnPrimary}>
            <span className={styles.btnIcon}>+</span>
            Adicionar
          </Link>
          <Link to="/dashboard/usuarios/eliminados" className={styles.btnSecondary}>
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
                placeholder="Buscar usuarios..."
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
                <strong>{usuariosFiltrados.length}</strong> resultado(s) para: 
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
          <h3>👥 Gestión de Usuarios</h3>
          <span className={styles.statBadge}>
            {usuariosFiltrados.length} de {usuarios.length} usuario(s)
          </span>
        </div>
        <p className={styles.statsDescription}>
          Administra los usuarios activos del sistema. Puedes crear nuevos usuarios, 
          editar existentes o gestionar los usuarios eliminados.
        </p>
      </div>

      {/* Tabla de usuarios */}
      <div className={styles.tableContainer}>
        <table className={styles.usuariosTable}>
          <thead>
            <tr>
              <th>Nombre y Apellidos</th>
              <th>Carnet de Identidad</th>
              <th>Email</th>
              <th>Usuario</th>
              <th>Detalles</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="6" className={styles.noData}>
                  {terminoBusqueda ? 
                    'No se encontraron usuarios que coincidan con la búsqueda' : 
                    'No hay usuarios registrados'
                  }
                </td>
              </tr>
            ) : (
              usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id_usuario}>
                  <td>{usuario.nombre_apellidos}</td>
                  <td>{usuario.ci}</td>
                  <td>{usuario.email}</td>
                  <td>{usuario.usuario}</td>
                  <td>
                    <Link 
                      to={`/dashboard/usuarios/${usuario.id_usuario}`}
                      className={styles.detailsLink}
                      title="Ver detalles del usuario"
                    >
                      👁️
                    </Link>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Link
                        to={`/dashboard/usuarios/editar/${usuario.id_usuario}`}
                        className={styles.actionBtn}
                        title="Editar usuario"
                      >
                        ✏️
                      </Link>
                      {/* ✅ BOTÓN ACTUALIZADO PARA ABRIR MODAL */}
                      <button
                        onClick={() => setDeleteConfirm({
                          id: usuario.id_usuario,
                          nombre: usuario.nombre_apellidos
                        })}
                        className={styles.actionBtn}
                        title="Eliminar usuario"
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

      {/* ✅ MODAL DE CONFIRMACIÓN (igual que en RolesContent) */}
      {deleteConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Eliminación</h3>
            <p>¿Estás seguro de que quieres eliminar al usuario "{deleteConfirm.nombre}"? Esta acción no se puede deshacer.</p>
            <div className={styles.modalActions}>
              <button
                onClick={() => handleEliminarUsuario(deleteConfirm.id)}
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

export default UsuariosContent;