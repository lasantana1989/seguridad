import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { permisosService } from '../../../services/seguridad/permisosService';
import styles from './PermisoForm.module.css';

const PermisoForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    nombre_permiso: '',
    descripcion: '',
    estado: 'Activo'
  });

  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (id) {
      setIsEditing(true);
      cargarPermiso();
    }
  }, [id]);

  const cargarPermiso = async () => {
    try {
      setLoading(true);
      const response = await permisosService.obtenerPermiso(id);
      const permiso = response.data;
      
      setFormData({
        nombre_permiso: permiso.nombre_permiso || '',
        descripcion: permiso.descripcion || '',
        estado: permiso.estado || 'Activo'
      });
    } catch (error) {
      setError('Error al cargar el permiso: ' + error.message);
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre_permiso.trim()) {
      newErrors.nombre_permiso = 'El nombre del permiso es requerido';
    } else if (formData.nombre_permiso.trim().length < 3) {
      newErrors.nombre_permiso = 'El nombre debe tener al menos 3 caracteres';
    }

    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    } else if (formData.descripcion.trim().length < 10) {
      newErrors.descripcion = 'La descripción debe tener al menos 10 caracteres';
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

    try {
      setLoading(true);
      setError('');

      if (isEditing) {
        await permisosService.actualizarPermiso(id, formData);
        // ✅ REDIRIGIR A LA LISTA DESPUÉS DE EDITAR
        navigate('/dashboard/permisos');
      } else {
        await permisosService.crearPermiso(formData);
        // ✅ REDIRIGIR A LA LISTA DESPUÉS DE CREAR
        navigate('/dashboard/permisos');
      }

    } catch (error) {
      console.error('Error al guardar permiso:', error);
      
      // Manejar errores específicos del backend
      if (error.message.includes('nombre_permiso') && error.message.includes('único')) {
        setError('Ya existe un permiso con ese nombre');
      } else if (error.response?.data?.msj) {
        setError(error.response.data.msj);
      } else {
        setError('Error al guardar el permiso: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVolver = () => {
    navigate('/dashboard/permisos');
  };

  if (loading && isEditing) {
    return (
      <div className={styles.loading}>
        <p>Cargando permiso...</p>
      </div>
    );
  }

  return (
    <div className={styles.permisoFormContainer}>
      {/* Header con título y botón volver */}
      <div className={styles.formHeader}>
        <h2>{isEditing ? 'Editar Permiso' : 'Nuevo Permiso'}</h2>
        <button
          onClick={handleVolver}
          className={styles.backButton}
        >
          ← Volver
        </button>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className={styles.errorAlert}>
          {error}
        </div>
      )}

      {/* Formulario */}
      <div className={styles.formCard}>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid}>
            {/* Campo: Nombre del Permiso */}
            <div className={styles.formGroup}>
              <label htmlFor="nombre_permiso" className={styles.required}>
                Nombre del Permiso
              </label>
              <input
                type="text"
                id="nombre_permiso"
                name="nombre_permiso"
                value={formData.nombre_permiso}
                onChange={handleChange}
                className={`${errors.nombre_permiso ? styles.errorInput : ''}`}
                placeholder="Ej: crear_usuario, editar_rol, ver_reportes"
                disabled={loading}
              />
              {errors.nombre_permiso && (
                <span className={styles.errorText}>{errors.nombre_permiso}</span>
              )}
              <span className={styles.helpText}>
                Usa nombres descriptivos en minúsculas con guiones bajos
              </span>
            </div>

            {/* Campo: Estado */}
            <div className={styles.formGroup}>
              <label htmlFor="estado" className={styles.required}>
                Estado
              </label>
              <select
                id="estado"
                name="estado"
                value={formData.estado}
                onChange={handleChange}
                className={`${errors.estado ? styles.errorInput : ''}`}
                disabled={loading}
              >
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
              {errors.estado && (
                <span className={styles.errorText}>{errors.estado}</span>
              )}
              <span className={styles.helpText}>
                Los permisos inactivos no estarán disponibles para asignar
              </span>
            </div>
          </div>

          {/* Campo: Descripción (ocupa toda la fila) */}
          <div className={styles.formGroup}>
            <label htmlFor="descripcion" className={styles.required}>
              Descripción
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className={`${errors.descripcion ? styles.errorInput : ''}`}
              placeholder="Describe qué acción permite realizar este permiso..."
              rows="4"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #ddd',
                borderRadius: '4px',
                fontSize: '1rem',
                fontFamily: 'inherit',
                resize: 'vertical'
              }}
            />
            {errors.descripcion && (
              <span className={styles.errorText}>{errors.descripcion}</span>
            )}
            <span className={styles.helpText}>
              {formData.descripcion.length}/500 caracteres
            </span>
          </div>

          {/* Botones de acción */}
          <div className={styles.formActions}>
            <button
              type="button"
              onClick={handleVolver}
              className={styles.cancelButton}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Guardando...' : (isEditing ? 'Actualizar Permiso' : 'Crear Permiso')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PermisoForm;