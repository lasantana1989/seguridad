// src/pages/dashboard/Seguridad/RolEditar.jsx
import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { rolesService } from '../../../services/seguridad/rolesService';
import RolForm from '../../../components/dashboard/Seguridad/RolForm';

const RolEditar = () => {
  const { id } = useParams();
  const [rol, setRol] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarRol = async () => {
      try {
        const response = await rolesService.obtenerRol(id);
        setRol(response.data);
      } catch (error) {
        setError('Error al cargar el rol');
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      cargarRol();
    }
  }, [id]);

  if (loading) {
    return <div>Cargando rol...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!rol) {
    return <div>Rol no encontrado</div>;
  }

  return <RolForm rol={rol} modo="editar" />;
};

export default RolEditar;