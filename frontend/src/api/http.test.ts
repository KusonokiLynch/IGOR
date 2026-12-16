import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearApiHttp } from './http'

const red = vi.fn<typeof fetch>()

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': status < 400 ? 'application/json' : 'application/problem+json' } })
const token = (valor: string) => json({ headerName: 'X-CSRF-TOKEN', token: valor })
const vacia = () => new Response(null, { status: 204 })
const llamadas = () => red.mock.calls.map(([url, opciones]) => `${opciones?.method} ${String(url)}`)
const cabecera = (n: number) => new Headers(red.mock.calls[n][1]?.headers).get('X-CSRF-TOKEN')

beforeEach(() => {
  red.mockReset()
  vi.stubGlobal('fetch', red)
})
afterEach(() => vi.unstubAllGlobals())

describe('API por HTTP', () => {
  it('lee sin pedir token CSRF', async () => {
    red.mockResolvedValueOnce(json({ nombre: 'Ana' }))
    await expect(crearApiHttp().sesionActual()).resolves.toEqual({ nombre: 'Ana' })
    expect(llamadas()).toEqual(['GET /api/sesion'])
  })

  it('pide el token una vez y otra vez después de entrar', async () => {
    red
      .mockResolvedValueOnce(token('a'))
      .mockResolvedValueOnce(vacia())
      .mockResolvedValueOnce(json({ nombre: 'Ana' }))
      .mockResolvedValueOnce(token('b'))
      .mockResolvedValueOnce(vacia())
    const api = crearApiHttp()
    await api.pedirRecuperacion('ana@example.com')
    await api.iniciarSesion('ana@example.com', 'x')
    await api.cerrarSesion()
    expect(llamadas()).toEqual(['GET /api/csrf', 'POST /api/recuperaciones', 'POST /api/sesion', 'GET /api/csrf', 'DELETE /api/sesion'])
    expect([cabecera(1), cabecera(2), cabecera(4)]).toEqual(['a', 'a', 'b'])
  })

  it('si el token CSRF venció, pide otro y reintenta', async () => {
    red
      .mockResolvedValueOnce(token('viejo'))
      .mockResolvedValueOnce(json({ title: 'Token CSRF inválido' }, 403))
      .mockResolvedValueOnce(token('nuevo'))
      .mockResolvedValueOnce(json({ estado: 'PENDIENTE_ACTIVACION' }, 201))
    await crearApiHttp().crearCuenta({ nombre: 'Ana', correo: 'ana@example.com', rol: 'DIRECTOR', tipoDocumento: 'CC', numeroDocumento: '1' })
    expect(cabecera(3)).toBe('nuevo')
  })

  it('el token del enlace va en el cuerpo, no en la dirección', async () => {
    red.mockResolvedValueOnce(token('a')).mockResolvedValueOnce(json({})).mockResolvedValueOnce(vacia()).mockResolvedValueOnce(vacia())
    const api = crearApiHttp()
    await api.consultarEnlace('activaciones', 'secreto')
    await api.usarEnlace('recuperaciones', 'secreto', 'x')
    await api.reenviarActivacion('secreto')
    expect(llamadas().slice(1)).toEqual(['POST /api/activaciones/consulta', 'POST /api/recuperaciones/confirmacion', 'POST /api/activaciones/reenvio'])
    expect(red.mock.calls[1][1]?.body).toBe('{"token":"secreto"}')
  })

  it('entrega el problema que describe la API', async () => {
    red.mockResolvedValueOnce(token('a')).mockResolvedValueOnce(json({ detail: 'No', codigo: 'CREDENCIALES' }, 401))
    await expect(crearApiHttp().iniciarSesion('ana@example.com', 'x')).rejects.toMatchObject({ estado: 401, message: 'No', problema: { codigo: 'CREDENCIALES' } })
  })

  it('trata como falta de conexión la red caída y las respuestas que no son de la API', async () => {
    red.mockRejectedValueOnce(new TypeError('red')).mockResolvedValueOnce(new Response('<html>', { status: 404 }))
    const api = crearApiHttp()
    await expect(api.sesionActual()).rejects.toMatchObject({ estado: 0 })
    await expect(api.sesionActual()).rejects.toMatchObject({ estado: 0 })
  })
})
