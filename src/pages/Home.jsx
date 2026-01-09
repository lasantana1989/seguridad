import { Link } from 'react-router-dom';
import Dropdown from '../components/Dropdown';
import styles from './Home.module.css';

const Home = ({ user, onLogout }) => {
  return (
    <div className={styles.homeContainer}>
      {/* Header con navegación */}
      <header className={styles.header}>
        <nav className={styles.nav}>
          <div className={styles.logo}>
            <h1>Sistema de Seguridad</h1>
          </div>
          <ul className={styles.navLinks}>
            <li><Link to="/" className={styles.navLink}>Inicio</Link></li>
            
            {/* NUEVO: Dropdown para usuarios logueados */}
            {user ? (
              <li>
                <Dropdown user={user} onLogout={onLogout} />
              </li>
            ) : (
              <li>
                <Link to="/login" className={styles.loginButton}>
                  Acceder
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </header>

      {/* Resto del contenido igual... */}
      <main className={styles.mainContent}>
        <section className={styles.hero}>
          <h2>Bienvenido al Sistema de Gestión de Seguridad</h2>
          
          {/* Mensaje personalizado basado en autenticación */}
          {user ? (
            <p>
              Hola <strong>{user.nombre_apellidos}</strong>, 
              tienes acceso al sistema de gestión de seguridad.
            </p>
          ) : (
            <p>
              Sistema especializado para la administración de usuarios, roles y permisos 
              de manera segura y eficiente.
            </p>
          )}
          
          <div className={styles.features}>
            <div className={styles.feature}>
              <h3>👤 Gestión de Usuarios</h3>
              <p>Administra usuarios del sistema de forma centralizada</p>
            </div>
            <div className={styles.feature}>
              <h3>🛡️ Control de Roles</h3>
              <p>Define y asigna roles con diferentes niveles de acceso</p>
            </div>
            <div className={styles.feature}>
              <h3>🔐 Permisos Detallados</h3>
              <p>Configura permisos específicos para cada funcionalidad</p>
            </div>
          </div>
          
          {/* Mostrar botón diferente si está logueado */}
          {user ? (
            <Link to="/dashboard" className={styles.ctaButton}>
              Ir al Dashboard
            </Link>
          ) : (
            <Link to="/login" className={styles.ctaButton}>
              Comenzar Ahora
            </Link>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        <p>&copy; 2024 Sistema de Seguridad. Todos los derechos reservados.</p>
      </footer>
    </div>
  );
};

export default Home;