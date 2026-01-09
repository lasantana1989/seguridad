// src/pages/Dashboard.jsx
import { useState, lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { authService } from '../services/authService';
import TopNav from '../components/TopNav';
import Sidebar from '../components/Sidebar';
import styles from './Dashboard.module.css';

// Lazy loading para componentes del dashboard
const PerfilContent = lazy(() => import('../components/dashboard/PerfilContent'));

// Páginas de Seguridad - Usuarios
const Usuarios = lazy(() => import('./dashboard/Seguridad/Usuarios'));
const UsuarioNuevo = lazy(() => import('./dashboard/Seguridad/UsuarioNuevo'));
const UsuarioEditar = lazy(() => import('./dashboard/Seguridad/UsuarioEditar'));
const UsuarioDetalle = lazy(() => import('./dashboard/Seguridad/UsuarioDetalle'));
const UsuariosEliminados = lazy(() => import('./dashboard/Seguridad/UsuariosEliminados'));

// Páginas de Seguridad - Roles
const Roles = lazy(() => import('./dashboard/Seguridad/Roles'));
const RolNuevo = lazy(() => import('./dashboard/Seguridad/RolNuevo'));
const RolEditar = lazy(() => import('./dashboard/Seguridad/RolEditar'));
const RolDetalle = lazy(() => import('./dashboard/Seguridad/RolDetalle'));
const RolesEliminados = lazy(() => import('./dashboard/Seguridad/RolesEliminados'));

// Páginas de Seguridad - Permisos
const Permisos = lazy(() => import('./dashboard/Seguridad/Permisos'));
const PermisoNuevo = lazy(() => import('./dashboard/Seguridad/PermisoNuevo'));
const PermisoEditar = lazy(() => import('./dashboard/Seguridad/PermisoEditar'));
const PermisoDetalle = lazy(() => import('./dashboard/Seguridad/PermisoDetalle'));
const PermisosEliminados = lazy(() => import('./dashboard/Seguridad/PermisosEliminados'));

const Dashboard = ({ user, onLogout }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.log('⚠️ Error en logout del backend:', error.message);
    } finally {
      onLogout();
    }
  };

  const LoadingFallback = () => (
    <div className={styles.loading}>
      <p>Cargando...</p>
    </div>
  );

  return (
    <div className={styles.dashboardContainer}>
      <TopNav 
        user={user}
        onLogout={handleLogout}
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        sidebarCollapsed={sidebarCollapsed}
      />

      <div className={styles.dashboardContent}>
        <Sidebar
          collapsed={sidebarCollapsed}
        />

        <main className={`${styles.mainContent} ${sidebarCollapsed ? styles.sidebarCollapsed : ''}`}>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              {/* Ruta por defecto - Perfil */}
              <Route index element={<PerfilContent user={user} />} />
              
              {/* Rutas de Seguridad - Usuarios */}
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="usuarios/nuevo" element={<UsuarioNuevo />} />
              <Route path="usuarios/editar/:id" element={<UsuarioEditar />} />
              <Route path="usuarios/:id" element={<UsuarioDetalle />} />
              <Route path="usuarios/eliminados" element={<UsuariosEliminados />} />
              
              {/* Rutas de Seguridad - Roles */}
              <Route path="roles" element={<Roles />} />
              <Route path="roles/nuevo" element={<RolNuevo />} />
              <Route path="roles/editar/:id" element={<RolEditar />} />
              <Route path="roles/:id" element={<RolDetalle />} />
              <Route path="roles/eliminados" element={<RolesEliminados />} />
              
              {/* 🔐 Rutas de Seguridad - Permisos */}
              <Route path="permisos" element={<Permisos />} />
              <Route path="permisos/nuevo" element={<PermisoNuevo />} />
              <Route path="permisos/editar/:id" element={<PermisoEditar />} />
              <Route path="permisos/:id" element={<PermisoDetalle />} />
              <Route path="permisos/eliminados" element={<PermisosEliminados />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;