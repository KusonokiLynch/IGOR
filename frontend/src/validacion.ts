export const MINIMO_CONTRASENA = 10

// Solo descarta errores de escritura. La validación que manda es la del back.
export function correoValido(correo: string): boolean {
  const [usuario, dominio, ...resto] = correo.trim().split('@')
  const partes = dominio?.split('.') ?? []
  return !/\s/.test(correo.trim()) && resto.length === 0 && usuario !== '' && partes.length > 1 && partes.every(Boolean)
}

export function errorDeContrasena(contrasena: string): string | undefined {
  if (contrasena.length >= MINIMO_CONTRASENA) return undefined
  return `Usa al menos ${MINIMO_CONTRASENA} caracteres. Llevas ${contrasena.length}.`
}
