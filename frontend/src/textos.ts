import type { EstadoCuenta, Rol, TipoDocumento } from './api'

/** Nombres visibles de los valores que maneja la API. */
export const ROLES: Record<Rol, string> = {
  CLIENTE: 'Cliente',
  TRABAJADOR: 'Trabajador',
  SUPERVISOR: 'Supervisor',
  DIRECTOR: 'Director',
}

export const ESTADOS: Record<EstadoCuenta, string> = {
  PENDIENTE_ACTIVACION: 'Pendiente de activación',
  ACTIVA: 'Activa',
  DESACTIVADA: 'Desactivada',
}

export const DOCUMENTOS: Record<TipoDocumento, string> = {
  CC: 'Cédula de ciudadanía',
  CE: 'Cédula de extranjería',
  NIT: 'NIT',
  PAS: 'Pasaporte',
}

export const SIN_CONEXION = 'No pudimos conectar con el servidor. Inténtalo de nuevo.'
