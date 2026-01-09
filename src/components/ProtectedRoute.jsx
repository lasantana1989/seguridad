import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ user, children }) => {
  // Agregar un check para loading state
  if (user === null) {
    console.log('🚫 Acceso denegado - redirigiendo al login');
    return <Navigate to="/login" replace />;
  }

  console.log('✅ Acceso permitido para:', user.usuario);
  return children;
};

export default ProtectedRoute;