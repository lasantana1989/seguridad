// src/pages/dashboard/Seguridad/PermisoEditar.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import PermisoForm from '../../../components/dashboard/Seguridad/PermisoForm';

const PermisoEditar = () => {
  const { id } = useParams();
  return <PermisoForm permisoId={id} />;
};

export default PermisoEditar;