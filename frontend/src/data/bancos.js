// Bancos que el cliente puede elegir al pagar con Onepay.
// Los códigos coinciden con el enum Banco del backend.
export const BANCOS = [
  { codigo: 'BANCO_DE_CHILE', nombre: 'Banco de Chile / Edwards' },
  { codigo: 'BANCO_ESTADO', nombre: 'BancoEstado' },
  { codigo: 'SANTANDER', nombre: 'Santander' },
  { codigo: 'BCI', nombre: 'Bci' },
  { codigo: 'SCOTIABANK', nombre: 'Scotiabank' },
  { codigo: 'ITAU', nombre: 'Itaú' },
  { codigo: 'FALABELLA', nombre: 'Banco Falabella' },
  { codigo: 'RIPLEY', nombre: 'Banco Ripley' },
  { codigo: 'SECURITY', nombre: 'Banco Security' },
  { codigo: 'BICE', nombre: 'Banco BICE' },
  { codigo: 'CONSORCIO', nombre: 'Banco Consorcio' },
  { codigo: 'INTERNACIONAL', nombre: 'Banco Internacional' },
  { codigo: 'COOPEUCH', nombre: 'Coopeuch' },
  { codigo: 'OTRO', nombre: 'Otro banco' },
];

export const nombreBanco = (codigo) => BANCOS.find((b) => b.codigo === codigo)?.nombre || codigo;

const TIPOS = { DEBITO: 'Débito', CREDITO: 'Crédito', PREPAGO: 'Prepago' };

/** "Onepay · Bci · Crédito en 3 cuotas · Autorización 1213" */
export function detallePago(b, metodos) {
  if (!b?.metodoPago) return '';
  const partes = [metodos[b.metodoPago] || b.metodoPago];
  if (b.bancoPago) partes.push(b.bancoNombre || nombreBanco(b.bancoPago));
  if (b.tipoTarjeta) partes.push(`${TIPOS[b.tipoTarjeta] || b.tipoTarjeta}${b.cuotas ? ` en ${b.cuotas} cuotas` : ''}`);
  if (b.codigoAutorizacion) partes.push(`Autorización ${b.codigoAutorizacion}`);
  return partes.join(' · ');
}
