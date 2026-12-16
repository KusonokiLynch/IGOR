import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { api, ErrorApi } from '../../api'
import { abrir, conSesionDe, escribir, pulsar, titulo } from '../../test/abrir'

const menu = () => within(screen.getByRole('navigation', { name: 'Menú principal' }))

describe('HU-1.4 · Panel de inicio según el rol', () => {
  it.each([
    ['director', 'Diana Directora', 'Director', ['Inicio', 'Crear cuenta']],
    ['supervisor', 'Saúl Supervisor', 'Supervisor', ['Inicio']],
    ['trabajador', 'Teresa Trabajadora', 'Trabajador', ['Inicio']],
    ['cliente', 'Carlos Cliente', 'Cliente', ['Inicio']],
  ])('%s ve su nombre, su rol y solo su menú', async (usuario, nombre, rol, opciones) => {
    conSesionDe(usuario)
    abrir('/panel')
    expect(await screen.findByText(nombre)).toBeInTheDocument()
    expect(screen.getByText(rol)).toBeInTheDocument()
    expect(menu().getAllByRole('link').map((o) => o.textContent)).toEqual(opciones)
  })

  it('niega una página del Director a otro rol', async () => {
    conSesionDe('cliente')
    abrir('/cuentas/nueva')
    expect(await titulo('No tienes permiso para ver esta página')).toBeInTheDocument()
  })

  it('si la sesión vence, pide entrar y vuelve a la misma página', async () => {
    conSesionDe('director')
    abrir('/panel')
    await titulo('Hola, Diana')
    sessionStorage.clear()
    fireEvent.click(menu().getByRole('link', { name: 'Crear cuenta' }))
    expect(await screen.findByText(/Tu sesión venció/)).toBeInTheDocument()
    escribir('Correo', 'director@example.com')
    escribir('Contraseña', 'x'.repeat(10))
    pulsar('Iniciar sesión')
    expect(await titulo('Crear cuenta')).toBeInTheDocument()
  })

  it('dice que está conectando y permite reintentar', async () => {
    conSesionDe('director')
    vi.spyOn(api, 'sesionActual').mockRejectedValueOnce(new ErrorApi(0))
    abrir('/panel')
    expect(screen.getByRole('status')).toHaveTextContent('Conectando con el servidor…')
    await titulo('No pudimos conectar con el servidor')
    pulsar('Reintentar')
    expect(await titulo('Hola, Diana')).toBeInTheDocument()
  })

  it('un corte momentáneo no saca a quien está adentro', async () => {
    conSesionDe('director')
    const router = abrir('/panel')
    await titulo('Hola, Diana')
    const fallo = vi.spyOn(api, 'sesionActual').mockRejectedValueOnce(new ErrorApi(0))
    await router.navigate('/cuentas/nueva')
    await waitFor(() => expect(fallo).toHaveBeenCalled())
    expect(await titulo('Crear cuenta')).toBeInTheDocument()
  })

  it('en el celular el menú se abre, navega y permite salir', async () => {
    conSesionDe('director')
    abrir('/panel')
    await titulo('Hola, Diana')
    // jsdom tiene ancho de escritorio, donde este botón está oculto.
    fireEvent.click(screen.getByLabelText('Abrir menú'))
    const cajon = within(await screen.findByRole('dialog'))
    fireEvent.click(cajon.getByRole('link', { name: 'Crear cuenta' }))
    expect(await screen.findByLabelText('Nombre completo')).toBeInTheDocument()
  })

  it('avisa si no pudo cerrar la sesión', async () => {
    conSesionDe('director')
    vi.spyOn(api, 'cerrarSesion').mockRejectedValue(new ErrorApi(0))
    abrir('/panel')
    await titulo('Hola, Diana')
    pulsar('Cerrar sesión')
    expect(await screen.findByText(/Tu sesión sigue abierta/)).toBeInTheDocument()
  })
})

describe('HU-1.1 · Crear cuenta', () => {
  async function llenar(correo: string, rol: string) {
    conSesionDe('director')
    abrir('/cuentas/nueva')
    await titulo('Crear cuenta')
    escribir('Nombre completo', 'Ana Ejemplo')
    escribir('Correo', correo)
    escribir('Número de documento', '0000000010')
    escribir('Rol', rol)
  }

  it('la deja pendiente de activación y permite crear otra', async () => {
    await llenar('ana@example.com', 'TRABAJADOR')
    pulsar('Crear cuenta')
    expect(await screen.findByText('Ana Ejemplo · Trabajador · Pendiente de activación')).toBeInTheDocument()
    pulsar('Crear otra cuenta')
    expect(screen.getByLabelText('Nombre completo')).toHaveValue('')
  })

  it('no ofrece el rol Cliente: esas cuentas salen de la ficha de la empresa', async () => {
    await llenar('carla@example.com', '')
    const roles = within(screen.getByLabelText('Rol')).getAllByRole('option')
    expect(roles.map((o) => o.textContent)).toEqual(['Elige un rol', 'Trabajador', 'Supervisor', 'Director'])
  })

  it('muestra la cuenta que ya usa ese correo', async () => {
    await llenar('cliente@example.com', 'TRABAJADOR')
    pulsar('Crear cuenta')
    expect(await screen.findByText('Carlos Cliente · Cliente · Activa')).toBeInTheDocument()
  })

  it('dice qué campos corregir y no llama a la API', async () => {
    const llamada = vi.spyOn(api, 'crearCuenta')
    conSesionDe('director')
    abrir('/cuentas/nueva')
    await titulo('Crear cuenta')
    pulsar('Crear cuenta')
    for (const campo of ['Nombre completo', 'Correo', 'Número de documento', 'Rol']) expect(screen.getByLabelText(campo)).toBeInvalid()
    expect(llamada).not.toHaveBeenCalled()
  })

  it.each([
    [new ErrorApi(0), /No pudimos conectar/],
    [new ErrorApi(400, { detail: 'Revisa los campos.', errores: { correo: 'Correo inválido' } }), 'Correo inválido'],
    [new ErrorApi(401), /Tu sesión venció/],
  ])('explica el fallo %#', async (error, mensaje) => {
    await llenar('otra@example.com', 'SUPERVISOR')
    vi.spyOn(api, 'crearCuenta').mockRejectedValue(error)
    pulsar('Crear cuenta')
    expect(await screen.findByText(mensaje)).toBeInTheDocument()
  })
})
