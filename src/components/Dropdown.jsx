import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './Dropdown.module.css';

const Dropdown = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Cerrar dropdown cuando se hace clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    onLogout();
    setIsOpen(false);
  };

  const handleItemClick = () => {
    setIsOpen(false);
  };

  return (
    <div className={styles.dropdown} ref={dropdownRef}>
      <button 
        className={styles.dropdownToggle}
        onClick={toggleDropdown}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className={styles.userName}>
          {user?.nombre_apellidos?.split(' ')[0] || user?.usuario}
        </span>
        <span className={styles.dropdownArrow}>▼</span>
      </button>

      {isOpen && (
        <ul className={styles.dropdownMenu}>
          <li>
            <Link 
              to="/dashboard" 
              className={styles.dropdownItem}
              onClick={handleItemClick}
            >
              👤 Perfil
            </Link>
          </li>
          <li className={styles.divider}></li>
          <li>
            <button 
              className={styles.dropdownItem}
              onClick={handleLogout}
            >
              🚪 Cerrar Sesión
            </button>
          </li>
        </ul>
      )}
    </div>
  );
};

export default Dropdown;