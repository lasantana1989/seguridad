import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usuariosService } from '../../../services/seguridad/usuariosService';
import styles from './UsuariosEliminados.module.css';

const UsuariosEliminados = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [accionConfirm, setAccionConfirm] = useState(null); // ✅ Nuevo estado para el modal

  useEffect(() => {
    cargarUsuariosEliminados();
  }, []);

  // 🔥 EFECTO PARA FILTRAR USUARIOS ELIMINADOS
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

  const cargarUsuariosEliminados = async () => {
    try {
      setLoading(true);
      const response = await usuariosService.obtenerUsuariosEliminados();
      const usuariosData = response.data || [];
      setUsuarios(usuariosData);
      setUsuariosFiltrados(usuariosData);
    } catch (error) {
      setError('Error al cargar los usuarios eliminados');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ FUNCIONES ACTUALIZADAS CON MODAL
  const handleReingresarUsuario = async (idUsuario, nombreUsuario) => {
    try {
      await usuariosService.reingresarUsuario(idUsuario);
      alert(`Usuario "${nombreUsuario}" reingresado correctamente`);
      cargarUsuariosEliminados();
    } catch (error) {
      setError('Error al reingresar el usuario');
      console.error('Error:', error);
    } finally {
      setAccionConfirm(null);
    }
  };

  const handleEliminarPermanentemente = async (idUsuario, nombreUsuario) => {
    try {
      await usuariosService.eliminarPermanentemente(idUsuario);
      alert(`Usuario "${nombreUsuario}" eliminado permanentemente`);
      cargarUsuariosEliminados();
    } catch (error) {
      setError('Error al eliminar permanentemente el usuario');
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
        <p>Cargando usuarios eliminados...</p>
      </div>
    );
  }

  return (
    <div className={styles.usuariosEliminadosContent}>
      {/* 🔥 CARD DE INFORMACIÓN COMO TÍTULO Y EXPLICACIÓN */}
      <div className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <div className={styles.titleSection}>
            <h1>🗑️ Usuarios Eliminados</h1>
            <p>Gestión de usuarios eliminados temporalmente del sistema</p>
          </div>
          <span className={styles.statBadge}>
            {usuariosFiltrados.length} de {usuarios.length} usuario(s) eliminado(s)
          </span>
        </div>
        <p className={styles.description}>
          Esta sección muestra los usuarios que han sido eliminados temporalmente. 
          Puedes reingresarlos al sistema o eliminarlos permanentemente.
        </p>
      </div>

      {/* 🔥 CARD UNIFICADA CON BOTÓN VOLVER Y BÚSQUEDA */}
      <div className={styles.actionsSearchCard}>
        {/* Botón Volver a la izquierda */}
        <div className={styles.backSection}>
          <Link to="/dashboard/usuarios" className={styles.backButton}>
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
                placeholder="Buscar usuarios eliminados..."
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

      {/* Tabla de usuarios eliminados */}
      <div className={styles.tableContainer}>
        <table className={styles.usuariosTable}>
          <thead>
            <tr>
              <th>Nombre y Apellidos</th>
              <th>Carnet de Identidad</th>
              <th>Email</th>
              <th>Usuario</th>
              <th>Fecha de Eliminación</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="6" className={styles.noData}>
                  {terminoBusqueda ? 
                    'No se encontraron usuarios eliminados que coincidan con la búsqueda' : 
                    'No hay usuarios eliminados'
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
                    {usuario.deleted_at ? new Date(usuario.deleted_at).toLocaleDateString() : 'No disponible'}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {/* ✅ BOTONES ACTUALIZADOS PARA ABRIR MODAL */}
                      <button
                        onClick={() => setAccionConfirm({
                          tipo: 'reingresar',
                          id: usuario.id_usuario,
                          nombre: usuario.nombre_apellidos
                        })}
                        className={styles.actionBtn}
                        title="Reingresar usuario"
                      >
                        🔄
                      </button>
                      <button
                        onClick={() => setAccionConfirm({
                          tipo: 'eliminar',
                          id: usuario.id_usuario,
                          nombre: usuario.nombre_apellidos
                        })}
                        className={styles.actionBtn}
                        title="Eliminar permanentemente"
                      >
                        🗑️
                      </button>
                      <Link
                        to={`/dashboard/usuarios/${usuario.id_usuario}`}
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

      {/* ✅ MODAL DE CONFIRMACIÓN (igual que en RolesEliminados) */}
      {accionConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>
              {accionConfirm.tipo === 'reingresar' ? 'Reingresar Usuario' : 'Eliminar Permanentemente'}
            </h3>
            <p>
              {accionConfirm.tipo === 'reingresar' 
                ? `¿Estás seguro de que quieres reingresar al usuario "${accionConfirm.nombre}"?`
                : `¿Estás seguro de que quieres eliminar permanentemente al usuario "${accionConfirm.nombre}"? Esta acción NO se puede deshacer.`
              }
            </p>
            <div className={styles.modalActions}>
              <button
                onClick={() => {
                  if (accionConfirm.tipo === 'reingresar') {
                    handleReingresarUsuario(accionConfirm.id, accionConfirm.nombre);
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

export default UsuariosEliminados;