export const validarReporte = (equipo, descripcion) => {
  if (!equipo || !descripcion) return { valido: false, error: 'Campos vacíos' };
  if (descripcion.length < 5) return { valido: false, error: 'Descripción muy corta' };
  return { valido: true, error: null };
};
