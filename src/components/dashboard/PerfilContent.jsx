import styles from './PerfilContent.module.css';

const PerfilContent = ({ user }) => {
  return (
    <div className={styles.perfilContent}>
      <div className={styles.profileCard}>
        <h2>Información del Usuario</h2>
        
        <div className={styles.profileInfo}>
          <div className={styles.infoItem}>
            <label>Nombre Completo:</label>
            <span>{user?.nombre_apellidos || 'No disponible'}</span>
          </div>
          <div className={styles.infoItem}>
            <label>Carnet de Identidad:</label>
            <span>{user?.ci || 'No disponible'}</span>
          </div>
          <div className={styles.infoItem}>
            <label>Email:</label>
            <span>{user?.email || 'No disponible'}</span>
          </div>
          <div className={styles.infoItem}>
            <label>Usuario:</label>
            <span>{user?.usuario || 'No disponible'}</span>
          </div>
        </div>

        <div className={styles.rolesSection}>
          <h3>Roles Asignados</h3>
          {user?.roles && user.roles.length > 0 ? (
            <ul className={styles.rolesList}>
              {user.roles.map((rol, index) => (
                <li key={index} className={styles.roleItem}>
                  {rol.nombre || `Rol ${index + 1}`}
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.emptyState}>
              <p>No tiene roles asignados</p>
            </div>
          )}
        </div>

        <div className={styles.permisosSection}>
          <h3>Permisos Directos</h3>
          {user?.permisos && user.permisos.length > 0 ? (
            <ul className={styles.permisosList}>
              {user.permisos.map((permiso, index) => (
                <li key={index} className={styles.permisoItem}>
                  {permiso.nombre || `Permiso ${index + 1}`}
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.emptyState}>
              <p>No tiene permisos directos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PerfilContent;