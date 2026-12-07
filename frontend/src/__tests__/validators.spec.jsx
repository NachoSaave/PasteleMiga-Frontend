import { runEsValido, validarCorreo, validarPassword, validarRun, validarTexto, validarNumero } from '../utils/validators';

describe('Validaciones de formularios', () => {
  it('valida el RUN con dígito verificador', () => {
    expect(runEsValido('123456785')).toBeTrue();
    expect(runEsValido('12.345.678-5')).toBeTrue();
    expect(runEsValido('123456789')).toBeFalse();
    expect(validarRun('')).toContain('requerido');
    expect(validarRun('12345')).toContain('entre 7 y 9');
  });

  it('solo acepta correos @duoc.cl, @profesor.duoc.cl y @gmail.com', () => {
    expect(validarCorreo('lucia@gmail.com')).toBe('');
    expect(validarCorreo('profe@profesor.duoc.cl')).toBe('');
    expect(validarCorreo('lucia@hotmail.com')).toContain('Solo aceptamos');
    expect(validarCorreo('', { requerido: false })).toBe('');
    expect(validarCorreo('a'.repeat(95) + '@gmail.com')).toContain('100');
  });

  it('la contraseña tiene entre 4 y 10 caracteres', () => {
    expect(validarPassword('abc')).not.toBe('');
    expect(validarPassword('abcd')).toBe('');
    expect(validarPassword('abcdefghijk')).not.toBe('');
  });

  it('valida longitud de textos y números', () => {
    expect(validarTexto('x'.repeat(101), { max: 100 })).toContain('Máximo 100');
    expect(validarTexto('ab', { min: 3 })).toContain('Mínimo 3');
    expect(validarNumero('2.5', { entero: true })).toContain('enteros');
    expect(validarNumero('-1', { min: 0 })).toContain('mínimo');
    expect(validarNumero('0', { min: 0 })).toBe('');
  });
});
