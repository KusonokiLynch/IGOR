import { crearApiHttp } from './http'
import { crearApiSimulada } from './simulada'
import type { Api } from './tipos'

// Vite reemplaza MODE al compilar: en producción la API simulada ni siquiera entra al paquete.
function elegirApi(): Api {
  if (import.meta.env.MODE === 'demo') return crearApiSimulada(400)
  if (import.meta.env.MODE === 'test') return crearApiSimulada()
  return crearApiHttp()
}

export const api = elegirApi()
export * from './tipos'
