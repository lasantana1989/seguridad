import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usuariosService } from '../../../services/seguridad/usuariosService';
import styles from './UsuarioForm.module.css';

const UsuarioForm = ({ usuario = null, modo = 'crear' }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre_apellidos: '',
    ci: '',
    email: '',
    usuario: '',
    password: '',
    confirmPassword: ''
  });
  const [originalData, setOriginalData] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (usuario && modo === 'editar') {
      const datosIniciales = {
        nombre_apellidos: usuario.nombre_apellidos || '',
        ci: usuario.ci || '',
        email: usuario.email || '',
        usuario: usuario.usuario || '',
        password: '',
        confirmPassword: ''
      };
      
      setFormData(datosIniciales);
      setOriginalData(datosIniciales);
    }
  }, [usuario, modo]);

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

  const getCamposModificados = () => {
    if (modo !== 'editar' || !originalData) {
      return formData;
    }

    const cambios = {};
    
    // Solo incluir campos que realmente cambiaron y NO están vacíos
    if (formData.nombre_apellidos !== originalData.nombre_apellidos && formData.nombre_apellidos.trim() !== '') {
      cambios.nombre_apellidos = formData.nombre_apellidos;
    }
    
    if (formData.ci !== originalData.ci && formData.ci.trim() !== '') {
      cambios.ci = formData.ci;
    }
    
    if (formData.email !== originalData.email && formData.email.trim() !== '') {
      cambios.email = formData.email;
    }
    
    if (formData.usuario !== originalData.usuario && formData.usuario.trim() !== '') {
      cambios.usuario = formData.usuario;
    }
    
    // 🔥 PASSWORD OPCIONAL en edición
    if (formData.password && formData.password.trim() !== '') {
      cambios.password = formData.password;
    }
    
    console.log('🔄 Campos modificados detectados:', cambios);
    return cambios;
  };

  const validateForm = () => {
    const newErrors = {};

    // Validación para creación
    if (modo === 'crear') {
      if (!formData.nombre_apellidos.trim()) {
        newErrors.nombre_apellidos = 'El nombre completo es requerido';
      }

      if (!formData.ci.trim()) {
        newErrors.ci = 'El carnet de identidad es requerido';
      }

      if (!formData.email.trim()) {
        newErrors.email = 'El email es requerido';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'El email no es válido';
      }

      if (!formData.usuario.trim()) {
        newErrors.usuario = 'El nombre de usuario es requerido';
      }

      // 🔥 PASSWORD REQUERIDO solo en creación
      if (!formData.password) {
        newErrors.password = 'La contraseña es requerida';
      } else if (formData.password.length < 6) {
        newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Las contraseñas no coinciden';
      }
    } else {
      // 🔥 En edición, password es opcional pero si se ingresa debe ser válido
      if (formData.password) {
        if (formData.password.length < 6) {
          newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
        }

        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Las contraseñas no coinciden';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      let datosEnvio;

      if (modo === 'crear') {
        datosEnvio = {
          nombre_apellidos: formData.nombre_apellidos,
          ci: formData.ci,
          email: formData.email,
          usuario: formData.usuario,
          password: formData.password
        };
      } else {
        const camposModificados = getCamposModificados();
        datosEnvio = { ...camposModificados };
        
        // Verificar si hay cambios reales
        const tieneCambiosReales = Object.keys(camposModificados).length > 0;
        if (!tieneCambiosReales) {
          alert('No se detectaron cambios para actualizar');
          setLoading(false);
          return;
        }

        console.log('🔍 Datos finales a enviar:', datosEnvio);
      }

      console.log('📤 Enviando datos:', { modo, datosEnvio });
      
      if (modo === 'crear') {
        const response = await usuariosService.crearUsuario(datosEnvio);
        console.log('✅ Usuario creado exitosamente:', response);
        alert('Usuario creado exitosamente');
      } else {
        const response = await usuariosService.actualizarUsuario(usuario.id_usuario, datosEnvio);
        console.log('✅ Usuario actualizado:', response);
        alert('Usuario actualizado exitosamente');
      }

      navigate('/dashboard/usuarios');
      
    } catch (error) {
      console.error('❌ Error al guardar usuario:', error);
      
      let errorMessage = 'Error al guardar el usuario';
      
      try {
        const errorData = JSON.parse(error.message);
        if (typeof errorData === 'object') {
          const errorParts = [];
          
          if (errorData.ci && errorData.ci.includes('ya está en uso')) {
            errorParts.push('El número de CI ya está registrado por otro usuario');
          }
          
          if (errorData.email && errorData.email.includes('ya está en uso')) {
            errorParts.push('El correo electrónico ya está registrado por otro usuario');
          }
          
          errorMessage = errorParts.length > 0 
            ? errorParts.join('. ') 
            : 'Error de validación en los datos del usuario';
            
        } else {
          errorMessage = errorData;
        }
      } catch {
        errorMessage = error.message;
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/dashboard/usuarios');
  };

  return (
    <div className={styles.usuarioFormContainer}>
      <div className={styles.formHeader}>
        <h2>{modo === 'crear' ? 'Adicionar Nuevo Usuario' : 'Editar Usuario'}</h2>
        <button 
          onClick={handleCancel}
          className={styles.backButton}
          title="Volver a la lista de usuarios"
        >
          ← Volver
        </button>
      </div>

      <div className={styles.formCard}>
        {errors.general && (
          <div className={styles.errorAlert}>
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="nombre_apellidos" className={modo === 'crear' ? styles.required : ''}>
                Nombre Completo
              </label>
              <input
                type="text"
                id="nombre_apellidos"
                name="nombre_apellidos"
                value={formData.nombre_apellidos}
                onChange={handleChange}
                className={errors.nombre_apellidos ? styles.errorInput : ''}
                placeholder="Ingrese el nombre completo"
                disabled={loading}
              />
              {errors.nombre_apellidos && (
                <span className={styles.errorText}>{errors.nombre_apellidos}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="ci" className={modo === 'crear' ? styles.required : ''}>
                Carnet de Identidad
              </label>
              <input
                type="text"
                id="ci"
                name="ci"
                value={formData.ci}
                onChange={handleChange}
                className={errors.ci ? styles.errorInput : ''}
                placeholder="Ingrese el carnet de identidad"
                disabled={loading}
              />
              {errors.ci && (
                <span className={styles.errorText}>{errors.ci}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email" className={modo === 'crear' ? styles.required : ''}>
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={errors.email ? styles.errorInput : ''}
                placeholder="Ingrese el email"
                disabled={loading}
              />
              {errors.email && (
                <span className={styles.errorText}>{errors.email}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="usuario" className={modo === 'crear' ? styles.required : ''}>
                Nombre de Usuario
              </label>
              <input
                type="text"
                id="usuario"
                name="usuario"
                value={formData.usuario}
                onChange={handleChange}
                className={errors.usuario ? styles.errorInput : ''}
                placeholder="Ingrese el nombre de usuario"
                disabled={loading}
              />
              {errors.usuario && (
                <span className={styles.errorText}>{errors.usuario}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password" className={modo === 'crear' ? styles.required : ''}>
                {modo === 'crear' ? 'Contraseña' : 'Nueva Contraseña'}
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? styles.errorInput : ''}
                placeholder={modo === 'crear' ? 'Ingrese la contraseña' : 'Dejar en blanco para mantener la actual'}
                disabled={loading}
              />
              {errors.password && (
                <span className={styles.errorText}>{errors.password}</span>
              )}
              {modo === 'editar' && (
                <span className={styles.helpText}>
                  Solo complete si desea cambiar la contraseña
                </span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword" className={modo === 'crear' ? styles.required : ''}>
                Confirmar Contraseña
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={errors.confirmPassword ? styles.errorInput : ''}
                placeholder={modo === 'crear' ? 'Confirme la contraseña' : 'Confirmar nueva contraseña'}
                disabled={loading}
              />
              {errors.confirmPassword && (
                <span className={styles.errorText}>{errors.confirmPassword}</span>
              )}
            </div>
          </div>

          <div className={styles.formActions}>
            <button 
              type="submit" 
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Guardando...' : (modo === 'crear' ? 'Crear Usuario' : 'Actualizar Usuario')}
            </button>
            <button 
              type="button" 
              onClick={handleCancel}
              className={styles.cancelButton}
              disabled={loading}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UsuarioForm;