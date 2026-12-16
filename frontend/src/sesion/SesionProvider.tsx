import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react'
import { api, comoErrorApi } from '../api'
import { type ControlSesion, type Sesion, SesionContexto } from './contexto'

/** Guarda quién está conectado y lo comparte con toda la app. */
export function SesionProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [sesion, setSesion] = useState<Sesion>({ estado: 'cargando' })
  // Cada cambio sube el turno: una respuesta vieja no puede pisar a una más nueva.
  const turno = useRef(0)

  const cambiar = useCallback((nueva: Sesion | ((actual: Sesion) => Sesion)) => {
    turno.current += 1
    setSesion(nueva)
  }, [])

  const vencer = useCallback(() => cambiar({ estado: 'fuera', motivo: 'vencida' }), [cambiar])

  const comprobar = useCallback(async () => {
    turno.current += 1
    const mio = turno.current
    try {
      const usuario = await api.sesionActual()
      if (mio === turno.current) setSesion({ estado: 'dentro', usuario })
    } catch (fallo) {
      if (mio !== turno.current) return
      const sinSesion = comoErrorApi(fallo).estado === 401
      setSesion((actual) => {
        if (sinSesion) return actual.estado === 'dentro' ? { estado: 'fuera', motivo: 'vencida' } : fuera(actual)
        // Un corte momentáneo no saca a quien ya estaba trabajando.
        return actual.estado === 'dentro' ? actual : { estado: 'sinConexion' }
      })
    }
  }, [])

  const entrar = useCallback(
    async (correo: string, contrasena: string) => {
      const usuario = await api.iniciarSesion(correo, contrasena)
      cambiar({ estado: 'dentro', usuario })
    },
    [cambiar],
  )

  const salir = useCallback(async () => {
    await api.cerrarSesion()
    cambiar({ estado: 'fuera', motivo: 'cerrada' })
  }, [cambiar])

  const control = useMemo<ControlSesion>(
    () => ({ sesion, comprobar, entrar, salir, vencer }),
    [sesion, comprobar, entrar, salir, vencer],
  )
  return <SesionContexto value={control}>{children}</SesionContexto>
}

function fuera(actual: Sesion): Sesion {
  return actual.estado === 'fuera' ? actual : { estado: 'fuera', motivo: 'ninguno' }
}
