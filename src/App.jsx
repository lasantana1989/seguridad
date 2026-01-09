import { useState, useEffect } from 'react';
import { Rutas } from './routers/routers';
import './App.css';

// ¿POR QUÉ App.jsx es importante?
// Es el componente principal que maneja el estado GLOBAL de la aplicación
// Aquí decidimos qué mostrar basado en si el usuario está autenticado o no

function App() {
  // ESTADOS GLOBALES - ¿PARA QUÉ SIRVEN?
  // user: guarda los datos del usuario cuando hace login (null si no está logueado)
  // loading: para mostrar un mensaje mientras verificamos si hay sesión activa
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // useEffect - ¿QUÉ HACE?
  // Se ejecuta cuando el componente se monta (al cargar la app)
  // Verifica si hay un usuario guardado en localStorage (sesión persistente)
  useEffect(() => {
    console.log('🔍 Verificando sesión existente...');
    
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        // Si hay usuario en localStorage, lo restauramos
        const userData = JSON.parse(savedUser);
        setUser(userData);
        console.log('✅ Usuario encontrado en localStorage:', userData.usuario);
      } catch (error) {
        console.error('❌ Error al parsear usuario guardado:', error);
        localStorage.removeItem('user'); // Limpiamos datos corruptos
      }
    }
    
    setLoading(false); // Terminamos de cargar
  }, []);

  // Función para manejar login exitoso - ¿CÓMO FUNCIONA?
  // 1. Recibe los datos del usuario desde el componente Login
  // 2. Guarda el usuario en el estado global
  // 3. Guarda el usuario en localStorage para persistir la sesión
  const handleLogin = (userData) => {
    console.log('🔐 Guardando usuario en estado global...');
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  // Función para manejar logout - ¿QUÉ HACE?
  // 1. Limpia el estado global (user = null)
  // 2. Elimina el usuario de localStorage
  // 3. (Después agregaremos la llamada a la API de logout)
  const handleLogout = () => {
    console.log('🚪 Cerrando sesión...');
    setUser(null);
    localStorage.removeItem('user');
    // Aquí después llamaremos a authService.logout()
  };

  // ¿POR QUÉ mostramos "Cargando..."?
  // Para evitar mostrar contenido antes de verificar si hay sesión activa
  if (loading) {
    return (
      <div className="loading">
        <p>Cargando...</p>
      </div>
    );
  }

  // RENDER PRINCIPAL - ¿CÓMO DECIDE QUÉ MOSTRAR?
  // Si hay usuario: muestra la aplicación normal (Rutas incluye todo)
  // Si no hay usuario: también muestra Rutas, pero las rutas protegidas redirigirán al login
  return (
    <div className="App">
      {/* Pasamos las funciones y estado como "props" a los componentes hijos */}
      <Rutas user={user} onLogin={handleLogin} onLogout={handleLogout} />
    </div>
  );
}

export default App;