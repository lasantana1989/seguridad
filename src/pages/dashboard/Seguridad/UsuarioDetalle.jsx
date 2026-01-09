import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { usuariosService } from '../../../services/seguridad/usuariosService';
import styles from './UsuarioDetalle.module.css';

const UsuarioDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [rolesAsignados, setRolesAsignados] = useState([]);
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [relacionesRolUsuario, setRelacionesRolUsuario] = useState([]);
  const [permisosPorRol, setPermisosPorRol] = useState({});
  const [rolSeleccionado, setRolSeleccionado] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // 🔥 ESTADOS PARA MODALES
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDesasignarRolModal, setShowDesasignarRolModal] = useState(false);
  const [rolADesasignar, setRolADesasignar] = useState(null);
  
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [asignandoRol, setAsignandoRol] = useState(false);
  const [desasignandoRol, setDesasignandoRol] = useState(false);
  const [cargandoPermisos, setCargandoPermisos] = useState(false);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        
        // Cargar usuario
        const responseUsuario = await usuariosService.obtenerUsuario(id);
        setUsuario(responseUsuario.data);
        
        // Cargar roles del usuario
        const responseRoles = await usuariosService.obtenerRolesUsuario(id);
        const rolesAsignadosData = responseRoles.data || [];
        setRolesAsignados(rolesAsignadosData);
        
        // Cargar roles disponibles del sistema
        const responseRolesDisponibles = await usuariosService.obtenerRolesDisponibles();
        setRolesDisponibles(responseRolesDisponibles.data || []);
        
        // Cargar relaciones para poder eliminar
        const relaciones = await usuariosService.obtenerRelacionesRolUsuario(id);
        setRelacionesRolUsuario(relaciones);
        
        // 🔥 CARGAR PERMISOS PARA CADA ROL ASIGNADO
        await cargarPermisosDeRoles(rolesAsignadosData);
        
      } catch (error) {
        setError('Error al cargar los datos del usuario');
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      cargarDatos();
    }
  }, [id]);

  // 🔥 FUNCIÓN PARA CARGAR PERMISOS DE LOS ROLES
  const cargarPermisosDeRoles = async (roles) => {
    try {
      setCargandoPermisos(true);
      const permisosMap = {};
      
      for (const rol of roles) {
        try {
          const responsePermisos = await usuariosService.obtenerPermisosRol(rol.id_rol);
          permisosMap[rol.id_rol] = responsePermisos.data || [];
          console.log(`✅ Permisos cargados para rol ${rol.nombre_rol}:`, responsePermisos.data);
        } catch (error) {
          console.error(`❌ Error cargando permisos para rol ${rol.id_rol}:`, error);
          permisosMap[rol.id_rol] = [];
        }
      }
      
      setPermisosPorRol(permisosMap);
    } catch (error) {
      console.error('Error general cargando permisos:', error);
    } finally {
      setCargandoPermisos(false);
    }
  };

  // 🔥 MODAL DE CONFIRMACIÓN PARA ELIMINAR USUARIO
  const handleEliminarUsuario = () => {
    setShowDeleteModal(true);
  };

  const confirmarEliminacion = async () => {
    try {
      setDeleteLoading(true);
      await usuariosService.eliminarUsuario(id);
      setShowDeleteModal(false);
      alert('Usuario eliminado correctamente');
      navigate('/dashboard/usuarios');
    } catch (error) {
      setError('Error al eliminar el usuario');
      console.error('Error:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelarEliminacion = () => {
    setShowDeleteModal(false);
  };

  const handleVolver = () => {
    navigate('/dashboard/usuarios');
  };

  // 🔥 MODAL PARA DESASIGNAR ROL
  const handleEliminarRol = (idRol, nombreRol) => {
    setRolADesasignar({ idRol, nombreRol });
    setShowDesasignarRolModal(true);
  };

  const confirmarDesasignacionRol = async () => {
    if (!rolADesasignar) return;

    try {
      setDesasignandoRol(true);
      console.log('🔍 Buscando relación para:', { id_usuario: id, id_rol: rolADesasignar.idRol });
      console.log('📋 Relaciones disponibles:', relacionesRolUsuario);
      
      // Buscar la relación específica para este usuario y rol
      const relacion = relacionesRolUsuario.find(rel => 
        parseInt(rel.id_rol) === parseInt(rolADesasignar.idRol) && parseInt(rel.id_usuario) === parseInt(id)
      );
      
      console.log('🔎 Relación encontrada:', relacion);
      
      if (!relacion) {
        alert('No se encontró la relación rol-usuario. Recargando datos...');
        // Recargar relaciones
        const relacionesActualizadas = await usuariosService.obtenerRelacionesRolUsuario(id);
        setRelacionesRolUsuario(relacionesActualizadas);
        return;
      }

      // Llamar al servicio real para desasignar rol
      await usuariosService.desasignarRolUsuario(relacion.id);
      
      // Actualizar la lista de roles asignados
      setRolesAsignados(prev => prev.filter(rol => rol.id_rol !== rolADesasignar.idRol));
      
      // Actualizar relaciones
      setRelacionesRolUsuario(prev => prev.filter(rel => rel.id_rol !== rolADesasignar.idRol));
      
      // 🔥 ELIMINAR PERMISOS DE ESTE ROL
      setPermisosPorRol(prev => {
        const nuevosPermisos = { ...prev };
        delete nuevosPermisos[rolADesasignar.idRol];
        return nuevosPermisos;
      });
      
      setShowDesasignarRolModal(false);
      setRolADesasignar(null);
      
      alert('Rol eliminado correctamente');
      
    } catch (error) {
      console.error('Error al eliminar rol:', error);
      alert('Error al eliminar el rol');
    } finally {
      setDesasignandoRol(false);
    }
  };

  const cancelarDesasignacionRol = () => {
    setShowDesasignarRolModal(false);
    setRolADesasignar(null);
  };

  // 🔥 FUNCIÓN REAL PARA ASIGNAR ROL (MEJORADA)
  const handleAsignarRol = async (e) => {
    e.preventDefault();
    
    if (!rolSeleccionado) {
      alert('Por favor seleccione un rol');
      return;
    }

    try {
      setAsignandoRol(true);
      
      // Llamar al servicio real para asignar rol
      await usuariosService.asignarRolUsuario(id, rolSeleccionado);
      
      // Recargar los datos actualizados
      const responseRoles = await usuariosService.obtenerRolesUsuario(id);
      const nuevosRoles = responseRoles.data || [];
      setRolesAsignados(nuevosRoles);
      
      // Recargar relaciones
      const relaciones = await usuariosService.obtenerRelacionesRolUsuario(id);
      setRelacionesRolUsuario(relaciones);
      
      // 🔥 CARGAR PERMISOS DEL NUEVO ROL
      const rolAsignado = nuevosRoles.find(rol => rol.id_rol.toString() === rolSeleccionado);
      if (rolAsignado) {
        await cargarPermisosDeRoles([rolAsignado]);
      }
      
      setRolSeleccionado('');
      alert('Rol asignado correctamente');
      
    } catch (error) {
      console.error('Error al asignar rol:', error);
      if (error.response && error.response.data && error.response.data.message) {
        alert(`Error: ${error.response.data.message}`);
      } else {
        alert('Error al asignar el rol. El rol ya podría estar asignado.');
      }
    } finally {
      setAsignandoRol(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <p>Cargando detalles del usuario...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorAlert}>
          {error}
        </div>
        <button onClick={handleVolver} className={styles.backButton}>
          ← Volver a la lista
        </button>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className={styles.notFound}>
        <h2>Usuario no encontrado</h2>
        <p>El usuario solicitado no existe o fue eliminado.</p>
        <button onClick={handleVolver} className={styles.backButton}>
          ← Volver a la lista
        </button>
      </div>
    );
  }

  return (
    <div className={styles.usuarioDetalleContainer}>
      {/* 🔥 MODAL DE CONFIRMACIÓN PARA ELIMINAR USUARIO */}
      {showDeleteModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Eliminación</h3>
            <p>
              ¿Estás seguro de que quieres eliminar al usuario <strong>"{usuario.nombre_apellidos}"</strong>? 
              Esta acción no se puede deshacer.
            </p>
            <div className={styles.modalActions}>
              <button 
                onClick={confirmarEliminacion}
                className={styles.confirmDeleteButton}
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Eliminando...' : 'Sí, Eliminar'}
              </button>
              <button 
                onClick={cancelarEliminacion}
                className={styles.cancelButton}
                disabled={deleteLoading}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔥 MODAL DE CONFIRMACIÓN PARA DESASIGNAR ROL */}
      {showDesasignarRolModal && rolADesasignar && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Desasignación</h3>
            <p>
              ¿Estás seguro de que quieres desasignar el rol <strong>"{rolADesasignar.nombreRol}"</strong> del usuario <strong>"{usuario.nombre_apellidos}"</strong>?
            </p>
            <div className={styles.modalActions}>
              <button 
                onClick={confirmarDesasignacionRol}
                className={styles.confirmDeleteButton}
                disabled={desasignandoRol}
              >
                {desasignandoRol ? 'Desasignando...' : 'Sí, Desasignar'}
              </button>
              <button 
                onClick={cancelarDesasignacionRol}
                className={styles.cancelButton}
                disabled={desasignandoRol}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header principal */}
      <div className={styles.detailHeader}>
        <div className={styles.headerContent}>
          <h1>Detalles del Usuario</h1>
          <p>Información completa del usuario del sistema</p>
        </div>
      </div>

      {/* Card de acciones */}
      <div className={styles.actionsCard}>
        <div className={styles.actionsTitle}>
          <h3>Acciones</h3>
        </div>
        <div className={styles.actions}>
          <Link
            to={`/dashboard/usuarios/editar/${usuario.id_usuario}`}
            className={styles.actionBtn}
            title="Editar usuario"
          >
            ✏️
          </Link>
          <button
            onClick={handleEliminarUsuario}
            className={styles.actionBtn}
            title="Eliminar usuario"
          >
            🗑️
          </button>
          <button
            onClick={handleVolver}
            className={styles.actionBtn}
            title="Volver a la lista"
          >
            ←
          </button>
        </div>
      </div>

      {/* Información del usuario */}
      <div className={styles.detailCard}>
        <div className={styles.cardHeader}>
          <h2>Información Personal</h2>
        </div>

        <div className={styles.infoGrid}>
          {/* Información básica */}
          <div className={styles.infoSection}>
            <h3>Datos Básicos</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>Nombre Completo:</span>
              <span className={styles.value}>{usuario.nombre_apellidos}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Carnet de Identidad:</span>
              <span className={styles.value}>{usuario.ci}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Email:</span>
              <span className={styles.value}>{usuario.email}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Nombre de Usuario:</span>
              <span className={styles.value}>{usuario.usuario}</span>
            </div>
          </div>

          {/* Información del sistema */}
          <div className={styles.infoSection}>
            <h3>Información del Sistema</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>ID de Usuario:</span>
              <span className={styles.value}>{usuario.id_usuario}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Fecha de Creación:</span>
              <span className={styles.value}>
                {usuario.created_at ? new Date(usuario.created_at).toLocaleDateString() : 'No disponible'}
              </span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Última Actualización:</span>
              <span className={styles.value}>
                {usuario.updated_at ? new Date(usuario.updated_at).toLocaleDateString() : 'No disponible'}
              </span>
            </div>
          </div>
        </div>

        {/* 🔥 SECCIÓN MEJORADA: Roles y Permisos con funcionalidad real */}
        <div className={styles.rolesSection}>
          <div className={styles.rolesHeader}>
            <h3>Gestión de Roles y Permisos</h3>
            <span className={styles.helpText}>
              Los permisos se derivan de los roles asignados
            </span>
          </div>

          <div className={styles.rolesGrid}>
            {/* Lado izquierdo - Roles asignados */}
            <div className={styles.rolesAsignados}>
              <div className={styles.sectionHeader}>
                <h4>Roles Asignados</h4>
                <span className={styles.badge}>{rolesAsignados.length} roles</span>
              </div>
              
              {rolesAsignados.length === 0 ? (
                <div className={styles.noData}>
                  <p>No hay roles asignados</p>
                </div>
              ) : (
                <div className={styles.rolesList}>
                  {rolesAsignados.map((rol) => (
                    <div key={rol.id_rol} className={styles.rolItem}>
                      <div className={styles.rolInfo}>
                        <span className={styles.rolNombre}>{rol.nombre_rol}</span>
                        <span className={`${styles.estadoRol} ${
                          rol.estado === 'Activo' ? styles.activo : styles.inactivo
                        }`}>
                          {rol.estado}
                        </span>
                      </div>
                      <button
                        onClick={() => handleEliminarRol(rol.id_rol, rol.nombre_rol)}
                        className={styles.deleteBtn}
                        title="Desasignar rol"
                        disabled={desasignandoRol || asignandoRol}
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Lado derecho - Asignar nuevo rol */}
            <div className={styles.asignarRol}>
              <div className={styles.sectionHeader}>
                <h4>Asignar Nuevo Rol</h4>
              </div>
              
              <form onSubmit={handleAsignarRol} className={styles.rolForm}>
                <div className={styles.formGroup}>
                  <label htmlFor="rolSeleccionado" className={styles.required}>
                    Seleccione un rol
                  </label>
                  <select
                    id="rolSeleccionado"
                    value={rolSeleccionado}
                    onChange={(e) => setRolSeleccionado(e.target.value)}
                    className={styles.rolSelect}
                    required
                    disabled={asignandoRol}
                  >
                    <option value="">-- Seleccione un rol --</option>
                    {rolesDisponibles
                      .filter(rol => 
                        rol.estado === 'Activo' && 
                        !rolesAsignados.some(ra => ra.id_rol === rol.id_rol)
                      )
                      .map((rol) => (
                        <option key={rol.id_rol} value={rol.id_rol}>
                          {rol.nombre_rol}
                        </option>
                      ))
                    }
                  </select>
                </div>
                
                <button 
                  type="submit" 
                  className={styles.submitButton}
                  disabled={asignandoRol || !rolSeleccionado}
                >
                  {asignandoRol ? 'Asignando...' : 'Asignar Rol'}
                </button>
              </form>
            </div>
          </div>

          {/* 🔥 SECCIÓN DE PERMISOS MEJORADA */}
          <div className={styles.permisosSection}>
            <div className={styles.sectionHeader}>
              <h4>Permisos del Usuario</h4>
              <span className={styles.badge}>
                {Object.values(permisosPorRol).flat().length} permisos totales
              </span>
            </div>
            
            {cargandoPermisos ? (
              <div className={styles.loadingPermisos}>
                <p>Cargando permisos...</p>
              </div>
            ) : (
              <div className={styles.permisosGrid}>
                {rolesAsignados.length === 0 ? (
                  <div className={styles.noData}>
                    <p>No hay permisos asignados</p>
                  </div>
                ) : (
                  rolesAsignados.map((rol) => {
                    const permisosDelRol = permisosPorRol[rol.id_rol] || [];
                    return (
                      <div key={rol.id_rol} className={styles.rolPermisos}>
                        <h5 className={styles.rolTitle}>
                          {rol.nombre_rol}
                          <span className={`${styles.estadoBadge} ${
                            rol.estado === 'Activo' ? styles.activo : styles.inactivo
                          }`}>
                            {rol.estado}
                          </span>
                          <span className={styles.permisosCount}>
                            ({permisosDelRol.length} permisos)
                          </span>
                        </h5>
                        <div className={styles.permisosList}>
                          {permisosDelRol.length > 0 ? (
                            permisosDelRol.map((permiso) => (
                              <span key={permiso.id_permiso} className={styles.permisoBadge}>
                                {permiso.nombre_permiso}
                                {permiso.descripcion && (
                                  <span className={styles.permisoDescripcion}>
                                    {permiso.descripcion}
                                  </span>
                                )}
                              </span>
                            ))
                          ) : (
                            <p className={styles.noPermisos}>
                              {rol.nombre_rol === 'Administrador' 
                                ? 'El rol Administrador tiene acceso completo' 
                                : 'No hay permisos específicos para este rol'
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsuarioDetalle;