import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { usuariosService } from '../../../services/seguridad/usuariosService'; // ← Ruta corregida
import UsuarioForm from '../../../components/dashboard/Seguridad/UsuarioForm';

const UsuarioEditar = () => {
  const { id } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cargarUsuario = async () => {
      try {
        const response = await usuariosService.obtenerUsuario(id);
        setUsuario(response.data);
      } catch (error) {
        setError('Error al cargar el usuario');
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      cargarUsuario();
    }
  }, [id]);

  if (loading) {
    return <div>Cargando usuario...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!usuario) {
    return <div>Usuario no encontrado</div>;
  }

  return <UsuarioForm usuario={usuario} modo="editar" />;
};

export default UsuarioEditar;