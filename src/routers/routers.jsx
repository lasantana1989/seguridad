import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import ProtectedRoute from "../components/ProtectedRoute";

export const Rutas = ({ user, onLogin, onLogout }) => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home user={user} onLogout={onLogout} />} />
        <Route 
          path="/login" 
          element={<Login onLogin={onLogin} />} 
        />
        
        {/* Dashboard con rutas anidadas */}
        <Route 
          path="/dashboard/*" 
          element={
            <ProtectedRoute user={user}>
              <Dashboard user={user} onLogout={onLogout} />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  );
};