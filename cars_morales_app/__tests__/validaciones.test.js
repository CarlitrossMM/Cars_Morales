import { validarReporte } from '../src/utils/validaciones';

describe('validarReporte', () => {
  it('debe validar correctamente un reporte válido', () => {
    const resultado = validarReporte('Camión 01', 'Fallo en los frenos traseros');
    expect(resultado).toEqual({ valido: true, error: null });
  });

  it('debe validar correctamente el caso límite con exactamente 5 caracteres en la descripción', () => {
    const resultado = validarReporte('Camión 02', '12345');
    expect(resultado).toEqual({ valido: true, error: null });
  });

  it('debe rechazar campos vacíos o nulos', () => {
    const resultado1 = validarReporte('', 'Fallo general');
    expect(resultado1).toEqual({ valido: false, error: 'Campos vacíos' });

    const resultado2 = validarReporte('Camión 03', '');
    expect(resultado2).toEqual({ valido: false, error: 'Campos vacíos' });

    const resultado3 = validarReporte(null, null);
    expect(resultado3).toEqual({ valido: false, error: 'Campos vacíos' });
  });
});
