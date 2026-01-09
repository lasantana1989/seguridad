import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { permisosService } from '../../../services/seguridad/permisosService';
import styles from './PermisoDetalle.module.css';

const PermisoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [permiso, setPermiso] = useState(null);
  const [rolesAsignados, setRolesAsignados] = useState([]);
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [relacionesPermisoRol, setRelacionesPermisoRol] = useState([]);
  const [usuariosPorRol, setUsuariosPorRol] = useState({});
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
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        
        // Cargar permiso
        const responsePermiso = await permisosService.obtenerPermiso(id);
        setPermiso(responsePermiso.data);
        
        // Cargar roles del permiso
        const responseRoles = await permisosService.obtenerRolesPermiso(id);
        const rolesAsignadosData = responseRoles.data || [];
        setRolesAsignados(rolesAsignadosData);
        
        // Cargar roles disponibles del sistema
        const responseRolesDisponibles = await permisosService.obtenerRoles();
        setRolesDisponibles(responseRolesDisponibles.data || []);
        
        // Cargar relaciones para poder eliminar
        const relaciones = await permisosService.obtenerRelacionesPermisoRol(id);
        setRelacionesPermisoRol(relaciones);
        
        // 🔥 CARGAR USUARIOS PARA CADA ROL ASIGNADO
        await cargarUsuariosDeRoles(rolesAsignadosData);
        
      } catch (error) {
        setError('Error al cargar los datos del permiso');
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      cargarDatos();
    }
  }, [id]);

  // 🔥 FUNCIÓN PARA CARGAR USUARIOS DE LOS ROLES
  const cargarUsuariosDeRoles = async (roles) => {
    try {
      setCargandoUsuarios(true);
      const usuariosMap = {};
      
      for (const rol of roles) {
        try {
          const responseUsuarios = await permisosService.obtenerUsuariosRol(rol.id_rol);
          usuariosMap[rol.id_rol] = responseUsuarios.data || [];
          console.log(`✅ Usuarios cargados para rol ${rol.nombre_rol}:`, responseUsuarios.data);
        } catch (error) {
          console.error(`❌ Error cargando usuarios para rol ${rol.id_rol}:`, error);
          usuariosMap[rol.id_rol] = [];
        }
      }
      
      setUsuariosPorRol(usuariosMap);
    } catch (error) {
      console.error('Error general cargando usuarios:', error);
    } finally {
      setCargandoUsuarios(false);
    }
  };

  // 🔥 MODAL DE CONFIRMACIÓN PARA ELIMINAR PERMISO
  const handleEliminarPermiso = () => {
    setShowDeleteModal(true);
  };

  const confirmarEliminacion = async () => {
    try {
      setDeleteLoading(true);
      await permisosService.eliminarPermiso(id);
      setShowDeleteModal(false);
      alert('Permiso eliminado correctamente');
      navigate('/dashboard/permisos');
    } catch (error) {
      setError('Error al eliminar el permiso');
      console.error('Error:', error);
    } finally {
      setDeleteLoading(false);
    }
  };

  const cancelarEliminacion = () => {
    setShowDeleteModal(false);
  };

  const handleVolver = () => {
    navigate('/dashboard/permisos');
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
      console.log('🔍 Buscando relación para:', { id_permiso: id, id_rol: rolADesasignar.idRol });
      console.log('📋 Relaciones disponibles:', relacionesPermisoRol);
      
      // Buscar la relación específica para este permiso y rol
      const relacion = relacionesPermisoRol.find(rel => 
        parseInt(rel.id_rol) === parseInt(rolADesasignar.idRol) && parseInt(rel.id_permiso) === parseInt(id)
      );
      
      console.log('🔎 Relación encontrada:', relacion);
      
      if (!relacion) {
        alert('No se encontró la relación permiso-rol. Recargando datos...');
        // Recargar relaciones
        const relacionesActualizadas = await permisosService.obtenerRelacionesPermisoRol(id);
        setRelacionesPermisoRol(relacionesActualizadas);
        return;
      }

      // Llamar al servicio real para desasignar rol
      await permisosService.desasignarRolPermiso(relacion.id);
      
      // Actualizar la lista de roles asignados
      setRolesAsignados(prev => prev.filter(rol => rol.id_rol !== rolADesasignar.idRol));
      
      // Actualizar relaciones
      setRelacionesPermisoRol(prev => prev.filter(rel => rel.id_rol !== rolADesasignar.idRol));
      
      // 🔥 ELIMINAR USUARIOS DE ESTE ROL
      setUsuariosPorRol(prev => {
        const nuevosUsuarios = { ...prev };
        delete nuevosUsuarios[rolADesasignar.idRol];
        return nuevosUsuarios;
      });
      
      setShowDesasignarRolModal(false);
      setRolADesasignar(null);
      
      alert('Rol desasignado correctamente');
      
    } catch (error) {
      console.error('Error al desasignar rol:', error);
      alert('Error al desasignar el rol');
    } finally {
      setDesasignandoRol(false);
    }
  };

  const cancelarDesasignacionRol = () => {
    setShowDesasignarRolModal(false);
    setRolADesasignar(null);
  };

  // 🔥 FUNCIÓN REAL PARA ASIGNAR ROL AL PERMISO
  const handleAsignarRol = async (e) => {
    e.preventDefault();
    
    if (!rolSeleccionado) {
      alert('Por favor seleccione un rol');
      return;
    }

    try {
      setAsignandoRol(true);
      
      // Llamar al servicio real para asignar rol al permiso
      await permisosService.asignarRolPermiso({
        id_permiso: parseInt(id),
        id_rol: parseInt(rolSeleccionado)
      });
      
      // Recargar los datos actualizados
      const responseRoles = await permisosService.obtenerRolesPermiso(id);
      const nuevosRoles = responseRoles.data || [];
      setRolesAsignados(nuevosRoles);
      
      // Recargar relaciones
      const relaciones = await permisosService.obtenerRelacionesPermisoRol(id);
      setRelacionesPermisoRol(relaciones);
      
      // 🔥 CARGAR USUARIOS DEL NUEVO ROL
      const rolAsignado = nuevosRoles.find(rol => rol.id_rol.toString() === rolSeleccionado);
      if (rolAsignado) {
        await cargarUsuariosDeRoles([rolAsignado]);
      }
      
      setRolSeleccionado('');
      alert('Rol asignado al permiso correctamente');
      
    } catch (error) {
      console.error('Error al asignar rol al permiso:', error);
      if (error.response && error.response.data && error.response.data.message) {
        alert(`Error: ${error.response.data.message}`);
      } else {
        alert('Error al asignar el rol al permiso. El rol ya podría estar asignado.');
      }
    } finally {
      setAsignandoRol(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <p>Cargando detalles del permiso...</p>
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

  if (!permiso) {
    return (
      <div className={styles.notFound}>
        <h2>Permiso no encontrado</h2>
        <p>El permiso solicitado no existe o fue eliminado.</p>
        <button onClick={handleVolver} className={styles.backButton}>
          ← Volver a la lista
        </button>
      </div>
    );
  }

  return (
    <div className={styles.permisoDetalleContainer}>
      {/* 🔥 MODAL DE CONFIRMACIÓN PARA ELIMINAR PERMISO */}
      {showDeleteModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Eliminación</h3>
            <p>
              ¿Estás seguro de que quieres eliminar el permiso <strong>"{permiso.nombre_permiso}"</strong>? 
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
              ¿Estás seguro de que quieres desasignar el rol <strong>"{rolADesasignar.nombreRol}"</strong> del permiso <strong>"{permiso.nombre_permiso}"</strong>?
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
          <h1>Detalles del Permiso</h1>
          <p>Información completa del permiso del sistema</p>
        </div>
      </div>

      {/* Card de acciones */}
      <div className={styles.actionsCard}>
        <div className={styles.actionsTitle}>
          <h3>Acciones</h3>
        </div>
        <div className={styles.actions}>
          <Link
            to={`/dashboard/permisos/editar/${permiso.id_permiso}`}
            className={styles.actionBtn}
            title="Editar permiso"
          >
            ✏️
          </Link>
          <button
            onClick={handleEliminarPermiso}
            className={styles.actionBtn}
            title="Eliminar permiso"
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

      {/* Información del permiso */}
      <div className={styles.detailCard}>
        <div className={styles.cardHeader}>
          <h2>Información del Permiso</h2>
        </div>

        <div className={styles.infoGrid}>
          {/* Información básica */}
          <div className={styles.infoSection}>
            <h3>Datos Básicos</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>Nombre del Permiso:</span>
              <span className={styles.value}>{permiso.nombre_permiso}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Descripción:</span>
              <span className={styles.value}>{permiso.descripcion}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Estado:</span>
              <span className={`${styles.estadoBadge} ${
                permiso.estado === 'Activo' ? styles.activo : styles.inactivo
              }`}>
                {permiso.estado}
              </span>
            </div>
          </div>

          {/* Información del sistema */}
          <div className={styles.infoSection}>
            <h3>Información del Sistema</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>ID de Permiso:</span>
              <span className={styles.value}>{permiso.id_permiso}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Fecha de Creación:</span>
              <span className={styles.value}>
                {permiso.created_at ? new Date(permiso.created_at).toLocaleDateString() : 'No disponible'}
              </span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Última Actualización:</span>
              <span className={styles.value}>
                {permiso.updated_at ? new Date(permiso.updated_at).toLocaleDateString() : 'No disponible'}
              </span>
            </div>
          </div>
        </div>

        {/* 🔥 SECCIÓN MEJORADA: Roles y Usuarios con funcionalidad real */}
        <div className={styles.rolesSection}>
          <div className={styles.rolesHeader}>
            <h3>Gestión de Roles y Usuarios</h3>
            <span className={styles.helpText}>
              Los usuarios heredan este permiso a través de los roles asignados
            </span>
          </div>

          <div className={styles.rolesGrid}>
            {/* Lado izquierdo - Roles asignados */}
            <div className={styles.rolesAsignados}>
              <div className={styles.sectionHeader}>
                <h4>Roles con este Permiso</h4>
                <span className={styles.badge}>{rolesAsignados.length} roles</span>
              </div>
              
              {rolesAsignados.length === 0 ? (
                <div className={styles.noData}>
                  <p>No hay roles asignados a este permiso</p>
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
                        title="Desasignar rol del permiso"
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
                <h4>Asignar a Nuevo Rol</h4>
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
                  {asignandoRol ? 'Asignando...' : 'Asignar a Rol'}
                </button>
              </form>
            </div>
          </div>

          {/* 🔥 SECCIÓN DE USUARIOS MEJORADA */}
          <div className={styles.usuariosSection}>
            <div className={styles.sectionHeader}>
              <h4>Usuarios con este Permiso</h4>
              <span className={styles.badge}>
                {Object.values(usuariosPorRol).flat().length} usuarios totales
              </span>
            </div>
            
            {cargandoUsuarios ? (
              <div className={styles.loadingUsuarios}>
                <p>Cargando usuarios...</p>
              </div>
            ) : (
              <div className={styles.usuariosGrid}>
                {rolesAsignados.length === 0 ? (
                  <div className={styles.noData}>
                    <p>No hay usuarios con este permiso</p>
                  </div>
                ) : (
                  rolesAsignados.map((rol) => {
                    const usuariosDelRol = usuariosPorRol[rol.id_rol] || [];
                    return (
                      <div key={rol.id_rol} className={styles.rolUsuarios}>
                        <h5 className={styles.rolTitle}>
                          {rol.nombre_rol}
                          <span className={`${styles.estadoBadge} ${
                            rol.estado === 'Activo' ? styles.activo : styles.inactivo
                          }`}>
                            {rol.estado}
                          </span>
                          <span className={styles.usuariosCount}>
                            ({usuariosDelRol.length} usuarios)
                          </span>
                        </h5>
                        <div className={styles.usuariosList}>
                          {usuariosDelRol.length > 0 ? (
                            usuariosDelRol.map((usuario) => (
                              <div key={usuario.id_usuario} className={styles.usuarioItem}>
                                <div className={styles.usuarioInfo}>
                                  <span className={styles.usuarioNombre}>
                                    {usuario.nombre_apellidos}
                                  </span>
                                  <span className={styles.usuarioDetalle}>
                                    {usuario.usuario} • {usuario.email}
                                  </span>
                                </div>
                                <Link
                                  to={`/dashboard/usuarios/${usuario.id_usuario}`}
                                  className={styles.viewUserBtn}
                                  title="Ver detalles del usuario"
                                >
                                  👁️
                                </Link>
                              </div>
                            ))
                          ) : (
                            <p className={styles.noUsuarios}>
                              No hay usuarios asignados a este rol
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

export default PermisoDetalle;