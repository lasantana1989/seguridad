// src/pages/dashboard/Seguridad/PermisoDetalle.jsx
import React from 'react';
import { useParams } from 'react-router-dom';
import PermisoDetalleComponent from '../../../components/dashboard/Seguridad/PermisoDetalle';

const PermisoDetalle = () => {
  const { id } = useParams();
  return <PermisoDetalleComponent permisoId={id} />;
};

export default PermisoDetalle;