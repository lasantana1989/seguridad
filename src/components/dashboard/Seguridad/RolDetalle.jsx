// src/components/dashboard/Seguridad/RolDetalle.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { rolesService } from '../../../services/seguridad/rolesService';
import styles from './RolDetalle.module.css';

const RolDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [rol, setRol] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [permisos, setPermisos] = useState([]);
  const [relacionesRolUsuario, setRelacionesRolUsuario] = useState([]);
  const [relacionesPermisoRol, setRelacionesPermisoRol] = useState([]); // 🔥 NUEVO
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // 🔥 ESTADOS PARA MODALES
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDesasignarUsuarioModal, setShowDesasignarUsuarioModal] = useState(false);
  const [showDesasignarPermisoModal, setShowDesasignarPermisoModal] = useState(false); // 🔥 NUEVO
  const [usuarioADesasignar, setUsuarioADesasignar] = useState(null);
  const [permisoADesasignar, setPermisoADesasignar] = useState(null); // 🔥 NUEVO
  const [desasignando, setDesasignando] = useState(false);
  const [desasignandoPermiso, setDesasignandoPermiso] = useState(false); // 🔥 NUEVO

  useEffect(() => {
    const cargarDatosRol = async () => {
      try {
        setLoading(true);
        
        // Cargar datos del rol
        const responseRol = await rolesService.obtenerRol(id);
        setRol(responseRol.data);
        
        // Cargar usuarios del rol
        try {
          const responseUsuarios = await rolesService.obtenerUsuariosRol(id);
          setUsuarios(responseUsuarios.data || []);
        } catch (error) {
          console.log('No se pudieron cargar los usuarios del rol:', error);
          setUsuarios([]);
        }
        
        // Cargar permisos del rol
        try {
          const responsePermisos = await rolesService.obtenerPermisosRol(id);
          setPermisos(responsePermisos.data || []);
        } catch (error) {
          console.log('No se pudieron cargar los permisos del rol:', error);
          setPermisos([]);
        }

        // 🔥 CARGAR RELACIONES ROL-USUARIO
        try {
          const relaciones = await rolesService.obtenerRelacionesRolUsuario(id);
          setRelacionesRolUsuario(relaciones);
          console.log('✅ Relaciones rol-usuario cargadas:', relaciones);
        } catch (error) {
          console.log('No se pudieron cargar las relaciones rol-usuario:', error);
          setRelacionesRolUsuario([]);
        }

        // 🔥 CARGAR RELACIONES PERMISO-ROL
        try {
          const relacionesPermiso = await rolesService.obtenerRelacionesPermisoRol(id);
          setRelacionesPermisoRol(relacionesPermiso);
          console.log('✅ Relaciones permiso-rol cargadas:', relacionesPermiso);
        } catch (error) {
          console.log('No se pudieron cargar las relaciones permiso-rol:', error);
          setRelacionesPermisoRol([]);
        }
        
        setError('');
      } catch (error) {
        console.error('Error al cargar datos del rol:', error);
        setError('Error al cargar los datos del rol');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      cargarDatosRol();
    }
  }, [id]);

  // 🔥 MODAL PARA ELIMINAR ROL
  const handleEliminarRol = () => {
    console.log('🔄 Abriendo modal para eliminar rol');
    setShowDeleteModal(true);
  };

  const confirmarEliminacionRol = async () => {
    try {
      console.log('🗑️ Confirmando eliminación del rol');
      await rolesService.eliminarRol(id);
      setShowDeleteModal(false);
      alert('Rol eliminado correctamente');
      navigate('/dashboard/roles');
    } catch (error) {
      setError('Error al eliminar el rol');
      console.error('Error:', error);
    }
  };

  const cancelarEliminacionRol = () => {
    console.log('❌ Cancelando eliminación del rol');
    setShowDeleteModal(false);
  };

  const handleVolver = () => {
    navigate('/dashboard/roles');
  };

  // 🔥 MODAL PARA DESASIGNAR USUARIO
  const handleDesasignarUsuario = (idUsuario, nombreUsuario) => {
    console.log('🔄 Abriendo modal para desasignar usuario:', { idUsuario, nombreUsuario });
    setUsuarioADesasignar({ idUsuario, nombreUsuario });
    setShowDesasignarUsuarioModal(true);
  };

  const confirmarDesasignacionUsuario = async () => {
    if (!usuarioADesasignar) return;

    try {
      setDesasignando(true);
      console.log('🔥 Confirmando desasignación de usuario:', usuarioADesasignar);
      
      console.log('🔍 Buscando relación para:', { 
        id_rol: id, 
        id_usuario: usuarioADesasignar.idUsuario 
      });
      console.log('📋 Relaciones disponibles:', relacionesRolUsuario);
      
      // Buscar la relación específica para este rol y usuario
      const relacion = relacionesRolUsuario.find(rel => 
        parseInt(rel.id_rol) === parseInt(id) && 
        parseInt(rel.id_usuario) === parseInt(usuarioADesasignar.idUsuario)
      );
      
      console.log('🔎 Relación encontrada:', relacion);
      
      if (!relacion) {
        alert('No se encontró la relación rol-usuario. Recargando datos...');
        // Recargar relaciones
        const relacionesActualizadas = await rolesService.obtenerRelacionesRolUsuario(id);
        setRelacionesRolUsuario(relacionesActualizadas);
        return;
      }

      // 🔥 LLAMAR AL SERVICIO REAL PARA DESASIGNAR
      console.log('📡 Llamando al servicio para desasignar usuario');
      await rolesService.desasignarUsuarioRol(relacion.id);
      
      // Actualizar la lista de usuarios
      setUsuarios(prev => prev.filter(usuario => 
        usuario.id_usuario !== usuarioADesasignar.idUsuario
      ));
      
      // Actualizar relaciones
      setRelacionesRolUsuario(prev => prev.filter(rel => 
        rel.id_usuario !== usuarioADesasignar.idUsuario
      ));
      
      setShowDesasignarUsuarioModal(false);
      setUsuarioADesasignar(null);
      
      console.log('✅ Usuario desasignado correctamente');
      alert('Usuario desasignado correctamente');
      
    } catch (error) {
      console.error('❌ Error al desasignar usuario:', error);
      alert('Error al desasignar el usuario');
    } finally {
      setDesasignando(false);
    }
  };

  const cancelarDesasignacionUsuario = () => {
    console.log('❌ Cancelando desasignación de usuario');
    setShowDesasignarUsuarioModal(false);
    setUsuarioADesasignar(null);
  };

  // 🔥 MODAL PARA DESASIGNAR PERMISO (FUNCIONALIDAD REAL)
  const handleDesasignarPermiso = (idPermiso, nombrePermiso) => {
    console.log('🔄 Abriendo modal para desasignar permiso:', { idPermiso, nombrePermiso });
    setPermisoADesasignar({ idPermiso, nombrePermiso });
    setShowDesasignarPermisoModal(true);
  };

  const confirmarDesasignacionPermiso = async () => {
    if (!permisoADesasignar) return;

    try {
      setDesasignandoPermiso(true);
      console.log('🔥 Confirmando desasignación de permiso:', permisoADesasignar);
      
      console.log('🔍 Buscando relación para:', { 
        id_rol: id, 
        id_permiso: permisoADesasignar.idPermiso 
      });
      console.log('📋 Relaciones disponibles:', relacionesPermisoRol);
      
      // Buscar la relación específica para este rol y permiso
      const relacion = relacionesPermisoRol.find(rel => 
        parseInt(rel.id_rol) === parseInt(id) && 
        parseInt(rel.id_permiso) === parseInt(permisoADesasignar.idPermiso)
      );
      
      console.log('🔎 Relación encontrada:', relacion);
      
      if (!relacion) {
        alert('No se encontró la relación permiso-rol. Recargando datos...');
        // Recargar relaciones
        const relacionesActualizadas = await rolesService.obtenerRelacionesPermisoRol(id);
        setRelacionesPermisoRol(relacionesActualizadas);
        return;
      }

      // 🔥 LLAMAR AL SERVICIO REAL PARA DESASIGNAR
      console.log('📡 Llamando al servicio para desasignar permiso');
      await rolesService.eliminarPermisoRol(relacion.id);
      
      // Actualizar la lista de permisos
      setPermisos(prev => prev.filter(permiso => 
        permiso.id_permiso !== permisoADesasignar.idPermiso
      ));
      
      // Actualizar relaciones
      setRelacionesPermisoRol(prev => prev.filter(rel => 
        rel.id_permiso !== permisoADesasignar.idPermiso
      ));
      
      setShowDesasignarPermisoModal(false);
      setPermisoADesasignar(null);
      
      console.log('✅ Permiso desasignado correctamente');
      alert('Permiso desasignado correctamente');
      
    } catch (error) {
      console.error('❌ Error al desasignar permiso:', error);
      alert('Error al desasignar el permiso');
    } finally {
      setDesasignandoPermiso(false);
    }
  };

  const cancelarDesasignacionPermiso = () => {
    console.log('❌ Cancelando desasignación de permiso');
    setShowDesasignarPermisoModal(false);
    setPermisoADesasignar(null);
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Cargando información del rol...</p>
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

  if (!rol) {
    return (
      <div className={styles.notFound}>
        <h2>Rol no encontrado</h2>
        <p>El rol solicitado no existe o fue eliminado.</p>
        <button onClick={handleVolver} className={styles.backButton}>
          ← Volver a la lista
        </button>
      </div>
    );
  }

  return (
    <div className={styles.rolDetalleContainer}>
      {/* 🔥 MODAL PARA ELIMINAR ROL */}
      {showDeleteModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Eliminación</h3>
            <p>
              ¿Estás seguro de que quieres eliminar el rol <strong>"{rol.nombre_rol}"</strong>? 
              Esta acción no se puede deshacer.
            </p>
            <div className={styles.modalActions}>
              <button 
                onClick={confirmarEliminacionRol}
                className={styles.confirmDeleteButton}
              >
                Sí, Eliminar
              </button>
              <button 
                onClick={cancelarEliminacionRol}
                className={styles.cancelButton}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔥 MODAL PARA DESASIGNAR USUARIO */}
      {showDesasignarUsuarioModal && usuarioADesasignar && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Desasignación</h3>
            <p>
              ¿Estás seguro de que quieres desasignar al usuario <strong>"{usuarioADesasignar.nombreUsuario}"</strong> del rol <strong>"{rol.nombre_rol}"</strong>?
            </p>
            <div className={styles.modalActions}>
              <button 
                onClick={confirmarDesasignacionUsuario}
                className={styles.confirmDeleteButton}
                disabled={desasignando}
              >
                {desasignando ? 'Desasignando...' : 'Sí, Desasignar'}
              </button>
              <button 
                onClick={cancelarDesasignacionUsuario}
                className={styles.cancelButton}
                disabled={desasignando}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🔥 MODAL PARA DESASIGNAR PERMISO */}
      {showDesasignarPermisoModal && permisoADesasignar && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Confirmar Desasignación</h3>
            <p>
              ¿Estás seguro de que quieres desasignar el permiso <strong>"{permisoADesasignar.nombrePermiso}"</strong> del rol <strong>"{rol.nombre_rol}"</strong>?
            </p>
            <div className={styles.modalActions}>
              <button 
                onClick={confirmarDesasignacionPermiso}
                className={styles.confirmDeleteButton}
                disabled={desasignandoPermiso}
              >
                {desasignandoPermiso ? 'Desasignando...' : 'Sí, Desasignar'}
              </button>
              <button 
                onClick={cancelarDesasignacionPermiso}
                className={styles.cancelButton}
                disabled={desasignandoPermiso}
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
          <h1>Detalles del Rol</h1>
          <p>Información completa del rol del sistema</p>
        </div>
      </div>

      {/* Card de acciones */}
      <div className={styles.actionsCard}>
        <div className={styles.actionsTitle}>
          <h3>Acciones</h3>
        </div>
        <div className={styles.actions}>
          <Link
            to={`/dashboard/roles/editar/${rol.id_rol}`}
            className={styles.actionBtn}
            title="Editar rol"
          >
            ✏️
          </Link>
          <button
            onClick={handleEliminarRol}
            className={styles.actionBtn}
            title="Eliminar rol"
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

      {/* Información del rol */}
      <div className={styles.detailCard}>
        <div className={styles.cardHeader}>
          <h2>Información del Rol</h2>
        </div>

        <div className={styles.infoGrid}>
          <div className={styles.infoSection}>
            <h3>Datos Básicos</h3>
            <div className={styles.infoRow}>
              <span className={styles.label}>Nombre del Rol:</span>
              <span className={styles.value}>{rol.nombre_rol}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>Estado:</span>
              <span className={`${styles.status} ${
                rol.estado === 'Activo' ? styles.active : styles.inactive
              }`}>
                {rol.estado}
              </span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.label}>ID del Rol:</span>
              <span className={styles.value}>{rol.id_rol}</span>
            </div>
            {rol.created_at && (
              <div className={styles.infoRow}>
                <span className={styles.label}>Fecha de Creación:</span>
                <span className={styles.value}>
                  {new Date(rol.created_at).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 🔥 USUARIOS DEL ROL */}
      <div className={styles.detailCard}>
        <div className={styles.cardHeader}>
          <h2>Usuarios con este Rol</h2>
          <span className={styles.badge}>{usuarios.length} usuario(s)</span>
        </div>

        {usuarios.length === 0 ? (
          <div className={styles.noData}>
            <p>No hay usuarios asignados a este rol</p>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id_usuario} className={styles.tableRow}>
                    <td className={styles.userName}>
                      <strong>{usuario.nombre_apellidos}</strong>
                    </td>
                    <td>{usuario.usuario}</td>
                    <td>{usuario.email}</td>
                    <td>
                      <span className={`${styles.status} ${
                        usuario.estado === 'Activo' ? styles.active : styles.inactive
                      }`}>
                        {usuario.estado || 'Activo'}
                      </span>
                    </td>
                    <td className={styles.actionsCell}>
                      <button
                        onClick={() => {
                          console.log('🖱️ Click en botón eliminar usuario:', usuario);
                          handleDesasignarUsuario(usuario.id_usuario, usuario.nombre_apellidos);
                        }}
                        className={styles.deleteBtn}
                        title="Desasignar usuario"
                        disabled={desasignando}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 🔥 PERMISOS DEL ROL CON MODAL DE CONFIRMACIÓN */}
      <div className={styles.detailCard}>
        <div className={styles.cardHeader}>
          <h2>Permisos Asignados</h2>
          <span className={styles.badge}>{permisos.length} permiso(s)</span>
        </div>

        {permisos.length === 0 ? (
          <div className={styles.noData}>
            <p>No hay permisos asignados a este rol</p>
          </div>
        ) : (
          <div className={styles.permisosGrid}>
            {permisos.map((permiso) => (
              <div key={permiso.id_permiso} className={styles.permisoCard}>
                <div className={styles.permisoHeader}>
                  <div className={styles.permisoInfo}>
                    <h4 className={styles.permisoNombre}>{permiso.nombre_permiso}</h4>
                    <span className={`${styles.status} ${styles.active}`}>
                      {permiso.estado || 'Activo'}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      console.log('🖱️ Click en botón eliminar permiso:', permiso);
                      handleDesasignarPermiso(permiso.id_permiso, permiso.nombre_permiso);
                    }}
                    className={styles.deleteBtn}
                    title="Desasignar permiso"
                    disabled={desasignandoPermiso}
                  >
                    🗑️
                  </button>
                </div>
                <p className={styles.permisoDescripcion}>
                  {permiso.descripcion || 'Sin descripción'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RolDetalle;