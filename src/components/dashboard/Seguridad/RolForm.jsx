// src/components/dashboard/Seguridad/RolForm.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { rolesService } from '../../../services/seguridad/rolesService';
import styles from './RolForm.module.css';

const RolForm = ({ rol = null, modo = 'crear' }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre_rol: '',
    estado: 'Activo'
  });
  const [originalData, setOriginalData] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const opcionesEstado = [
    { valor: 'Activo', label: 'Activo' },
    { valor: 'Inactivo', label: 'Inactivo' }
  ];

  useEffect(() => {
    if (rol && modo === 'editar') {
      const datosIniciales = {
        nombre_rol: rol.nombre_rol || '',
        estado: rol.estado || 'Activo'
      };
      
      setFormData(datosIniciales);
      setOriginalData(datosIniciales);
    }
  }, [rol, modo]);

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
    
    if (formData.nombre_rol !== originalData.nombre_rol && formData.nombre_rol.trim() !== '') {
      cambios.nombre_rol = formData.nombre_rol;
    }
    
    if (formData.estado !== originalData.estado) {
      cambios.estado = formData.estado;
    }
    
    console.log('🔄 Campos modificados detectados:', cambios);
    return cambios;
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre_rol.trim()) {
      newErrors.nombre_rol = 'El nombre del rol es requerido';
    } else if (formData.nombre_rol.trim().length < 3) {
      newErrors.nombre_rol = 'El nombre del rol debe tener al menos 3 caracteres';
    }

    if (!formData.estado) {
      newErrors.estado = 'El estado es requerido';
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
          nombre_rol: formData.nombre_rol.trim(),
          estado: formData.estado
        };
      } else {
        const camposModificados = getCamposModificados();
        datosEnvio = { ...camposModificados };
        
        const tieneCambiosReales = Object.keys(camposModificados).length > 0;
        if (!tieneCambiosReales) {
          alert('No se detectaron cambios para actualizar');
          setLoading(false);
          return;
        }

        console.log('🔍 Datos finales a enviar (solo cambios):', datosEnvio);
      }

      console.log('📤 Enviando datos del rol:', datosEnvio);

      if (modo === 'crear') {
        await rolesService.crearRol(datosEnvio);
        alert('Rol creado exitosamente');
      } else {
        await rolesService.actualizarRol(rol.id_rol, datosEnvio);
        alert('Rol actualizado exitosamente');
      }
      
      navigate('/dashboard/roles');
    } catch (error) {
      console.error('❌ Error al guardar rol:', error);
      
      let errorMessage = 'Error al guardar el rol';
      
      try {
        const errorData = JSON.parse(error.message);
        if (typeof errorData === 'object') {
          if (errorData.nombre_rol && errorData.nombre_rol.includes('ya existe')) {
            errorMessage = 'El nombre del rol ya existe en el sistema';
          } else {
            errorMessage = 'Error de validación en los datos del rol';
          }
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
    navigate('/dashboard/roles');
  };

  return (
    <div className={styles.rolFormContainer}>
      <div className={styles.formHeader}>
        <h2>{modo === 'crear' ? 'Crear Nuevo Rol' : 'Editar Rol'}</h2>
        <button 
          onClick={handleCancel}
          className={styles.backButton}
          disabled={loading}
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
            {/* Campo: Nombre del Rol */}
            <div className={styles.formGroup}>
              <label htmlFor="nombre_rol" className={styles.required}>
                Nombre del Rol
              </label>
              <input
                type="text"
                id="nombre_rol"
                name="nombre_rol"
                value={formData.nombre_rol}
                onChange={handleChange}
                className={errors.nombre_rol ? styles.errorInput : ''}
                placeholder="Ingrese el nombre del rol"
                disabled={loading}
                maxLength={250}
              />
              {errors.nombre_rol && (
                <span className={styles.errorText}>{errors.nombre_rol}</span>
              )}
            </div>

            {/* Campo: Estado (Combo) */}
            <div className={styles.formGroup}>
              <label htmlFor="estado" className={styles.required}>
                Estado
              </label>
              <select
                id="estado"
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                className={errors.estado ? styles.errorInput : ''}
                disabled={loading}
              >
                {opcionesEstado.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.label}
                  </option>
                ))}
              </select>
              {errors.estado && (
                <span className={styles.errorText}>{errors.estado}</span>
              )}
            </div>
          </div>

          <div className={styles.formActions}>
            <button 
              type="submit" 
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Guardando...' : (modo === 'crear' ? 'Crear Rol' : 'Actualizar Rol')}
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

export default RolForm;