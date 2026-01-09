import { useNavigate, useLocation } from 'react-router-dom';
import styles from './Sidebar.module.css';

const Sidebar = ({ activeModule, onModuleChange, collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { key: 'perfil', label: 'Perfil', icon: '👤', path: '/dashboard' },
    { key: 'usuarios', label: 'Usuarios', icon: '👥', path: '/dashboard/usuarios' },
    { key: 'roles', label: 'Roles', icon: '🛡️', path: '/dashboard/roles' },
    { key: 'permisos', label: 'Permisos', icon: '🔐', path: '/dashboard/permisos' }
  ];

  // Determinar módulo activo basado en la ruta actual
  const getCurrentModule = () => {
    if (location.pathname.includes('/usuarios')) return 'usuarios';
    if (location.pathname.includes('/roles')) return 'roles';
    if (location.pathname.includes('/permisos')) return 'permisos';
    return 'perfil';
  };

  const currentModule = getCurrentModule();

  const handleModuleClick = (item) => {
    navigate(item.path);
    if (onModuleChange) {
      onModuleChange(item.key);
    }
  };

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.sidebarHeader}>
        <h3>Módulos</h3>
      </div>

      <nav className={styles.sidebarNav}>
        {menuItems.map((item) => (
          <button
            key={item.key}
            className={`${styles.navItem} ${currentModule === item.key ? styles.active : ''}`}
            onClick={() => handleModuleClick(item)}
          >
            <span className={styles.icon}>{item.icon}</span>
            <span className={styles.label}>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;