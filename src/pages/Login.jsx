import { useState } from 'react';
import { Link } from 'react-router-dom'; // <- Para el link "Volver al Inicio"
import { useNavigate } from 'react-router-dom'; // <- Asegúrate de tener esto
import { authService } from '../services/authService';
import styles from './Login.module.css';

const Login = ({ onLogin }) => {
  const navigate = useNavigate(); // <- Hook para navegación
  
  const [formData, setFormData] = useState({
    usuario: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.usuario.trim()) {
      newErrors.usuario = 'El usuario es requerido';
    }
    if (!formData.password.trim()) {
      newErrors.password = 'La contraseña es requerida';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validateForm()) {
      return;
    }

    try {
      console.log('🔄 Intentando login...');
      const response = await authService.login(formData.usuario, formData.password);
      
      if (response.code === 200) {
        console.log('✅ Login exitoso:', response.data);
        onLogin(response.data); // Guarda el usuario en el estado global
        
        // 🔥 AGREGAR ESTA LÍNEA PARA REDIRIGIR 🔥
        navigate('/dashboard'); // Redirige al Dashboard después del login
      } else {
        setApiError(response.msj || 'Error en el login');
      }
    } catch (error) {
      console.log('❌ Error en login:', error.message);
      setApiError(error.message);
    }
  };

  const handleCancel = () => {
    setFormData({ usuario: '', password: '' });
    setErrors({});
    setApiError('');
    navigate('/');
  };

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginForm}>
        <h2>Iniciar Sesión</h2>
        
        <div className={styles.backLink}>
          <Link to="/">← Volver al Inicio</Link>
        </div>
        
        {apiError && <div className={styles.apiError}>{apiError}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label htmlFor="usuario">Usuario:</label>
            <input
              type="text"
              id="usuario"
              name="usuario"
              value={formData.usuario}
              onChange={handleChange}
              className={errors.usuario ? styles.errorInput : ''}
            />
            {errors.usuario && <span className={styles.errorText}>{errors.usuario}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Contraseña:</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? styles.errorInput : ''}
            />
            {errors.password && <span className={styles.errorText}>{errors.password}</span>}
          </div>

          <div className={styles.buttonGroup}>
            <button type="submit" className={styles.submitButton}>
              Aceptar
            </button>
            <button 
              type="button" 
              onClick={handleCancel}
              className={styles.cancelButton}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;