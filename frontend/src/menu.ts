import type { Rol } from './api'

interface Opcion {
  texto: string
  ruta: string
  /** Sin `roles` la ve todo el mundo. */
  roles?: Rol[]
}

/** Cada módulo nuevo agrega aquí su opción. */
const OPCIONES: Opcion[] = [
  { texto: 'Inicio', ruta: '/panel' },
  { texto: 'Crear cuenta', ruta: '/cuentas/nueva', roles: ['DIRECTOR'] },
]

export function menuDe(rol: Rol): Opcion[] {
  return OPCIONES.filter(({ roles }) => !roles || roles.includes(rol))
}
