import { createContext, useContext } from 'react'
import type { Usuario } from '../api'

export type Sesion =
  | { estado: 'cargando' | 'sinConexion' }
  /** `motivo` dice por qué no hay sesión, para explicarlo en la pantalla de entrada. */
  | { estado: 'fuera'; motivo: 'ninguno' | 'vencida' | 'cerrada' }
  | { estado: 'dentro'; usuario: Usuario }

export interface ControlSesion {
  sesion: Sesion
  comprobar(): Promise<void>
  entrar(correo: string, contrasena: string): Promise<void>
  salir(): Promise<void>
  vencer(): void
}

export const SesionContexto = createContext<ControlSesion | null>(null)

export function useSesion(): ControlSesion {
  const control = useContext(SesionContexto)
  if (!control) throw new Error('useSesion se usa dentro de <SesionProvider>')
  return control
}
