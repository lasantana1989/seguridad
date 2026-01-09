import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './TopNav.module.css';

const TopNav = ({ user, onLogout, onToggleSidebar, sidebarCollapsed }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Cerrar dropdown cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    onLogout();
    setIsDropdownOpen(false);
  };

  return (
    <nav className={styles.topNav}>
      {/* Logo y toggle del sidebar */}
      <div className={styles.navLeft}>
        <button 
          className={styles.sidebarToggle}
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>        
        <Link to="/" className={styles.brand}>
            Sistema Seguridad
        </Link>
      </div>

      {/* Menú de navegación principal */}
      <ul className={styles.navMenu}>
        <li>
          <Link to="/" className={styles.navLink}>
            Inicio
          </Link>
        </li>
        <li>
          <Link to="/about" className={styles.navLink}>
            Acerca de
          </Link>
        </li>
        <li className={styles.dropdown}>
          <button className={styles.navLink}>
            Documentación ▼
          </button>
          <ul className={styles.dropdownMenu}>
            <li><a href="#" className={styles.dropdownItem}>Manual de Usuario</a></li>
            <li><a href="#" className={styles.dropdownItem}>API Documentation</a></li>
            <li><a href="#" className={styles.dropdownItem}>Guías de Instalación</a></li>
          </ul>
        </li>
      </ul>

      {/* Dropdown del usuario */}
      <div className={styles.navRight} ref={dropdownRef}>
        <div className={styles.userDropdown}>
          <button 
            className={styles.userToggle}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            aria-expanded={isDropdownOpen}
          >
            <span className={styles.userName}>
              {user?.nombre_apellidos?.split(' ')[0] || user?.usuario}
            </span>
            <span className={styles.userIcon}>👤</span>
          </button>

          {isDropdownOpen && (
            <ul className={styles.userDropdownMenu}>
              <li>
                <Link 
                  to="/dashboard" 
                  className={styles.userDropdownItem}
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <span className={styles.itemIcon}>👤</span>
                  Perfil
                </Link>
              </li>
              <li className={styles.divider}></li>
              <li>
                <button 
                  className={styles.userDropdownItem}
                  onClick={handleLogout}
                >
                  <span className={styles.itemIcon}>🚪</span>
                  Cerrar Sesión
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
};

export default TopNav;