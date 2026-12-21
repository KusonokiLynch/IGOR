import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { api, ErrorApi } from '../../api'
import { abrir, conSesionDe, escribir, pulsar, titulo } from '../../test/abrir'

const CLAVE_VALIDA = 'x'.repeat(10)

function entrar(usuario: string, contrasena = CLAVE_VALIDA) {
  escribir('Correo', `${usuario}@example.com`)
  escribir('Contraseña', contrasena)
  pulsar('Iniciar sesión')
}

describe('HU-1.3 · Iniciar y cerrar sesión', () => {
  it('con los datos correctos lleva al panel', async () => {
    abrir('/iniciar-sesion')
    entrar('supervisor')
    expect(await titulo('Hola, Saúl')).toBeInTheDocument()
  })

  it.each([
    ['nadie', /^Correo o contraseña incorrectos\. ¿Primera vez\?/],
    ['pendiente', /^Correo o contraseña incorrectos\. ¿Primera vez\?/],
    ['desactivada', /Habla con el Director/],
  ])('no deja entrar a %s y dice por qué', async (usuario, mensaje) => {
    abrir('/iniciar-sesion')
    entrar(usuario)
    expect(await screen.findByText(mensaje)).toBeInTheDocument()
  })

  it('pide los datos que faltan sin llamar a la API', () => {
    const llamada = vi.spyOn(api, 'iniciarSesion')
    abrir('/iniciar-sesion')
    pulsar('Iniciar sesión')
    expect(screen.getByText('Escribe tu correo y tu contraseña.')).toBeInTheDocument()
    expect(llamada).not.toHaveBeenCalled()
  })

  it.each([
    [new ErrorApi(423, { codigo: 'CUENTA_BLOQUEADA', bloqueadaHasta: '2026-12-15T20:45:00Z' }), /a las 3:45\sp\.\sm\.$/],
    [new ErrorApi(423, { codigo: 'CUENTA_BLOQUEADA' }), /en 15 minutos/],
    [new ErrorApi(429, { codigo: 'DEMASIADOS_INTENTOS' }), 'Hay demasiados intentos desde tu red. Espera un minuto e inténtalo de nuevo.'],
    [new ErrorApi(0), /No pudimos conectar/],
    [new ErrorApi(500), /No pudimos iniciar tu sesión/],
  ])('explica el fallo %#', async (error, mensaje) => {
    vi.spyOn(api, 'iniciarSesion').mockRejectedValue(error)
    abrir('/iniciar-sesion')
    entrar('director')
    expect(await screen.findByText(mensaje)).toBeInTheDocument()
    expect(screen.getByLabelText('Correo')).toHaveValue('director@example.com')
  })

  it('bloquea al quinto fallo seguido', async () => {
    for (let i = 0; i < 4; i++) await expect(api.iniciarSesion('bloqueo@example.com', 'mal')).rejects.toThrow()
    abrir('/iniciar-sesion')
    escribir('Correo', 'bloqueo@example.com')
    escribir('Contraseña', 'mal')
    pulsar('Iniciar sesión')
    expect(await screen.findByText(/Fallaste 5 veces seguidas/)).toBeInTheDocument()
  })

  it('mientras envía, el botón conserva su texto y no se puede repetir', async () => {
    abrir('/iniciar-sesion')
    entrar('director')
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeDisabled()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
    await titulo('Hola, Diana')
  })

  it('tiene el enlace al inicio y esconde el dibujo a los lectores de pantalla', () => {
    abrir('/iniciar-sesion')
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'IGOR' })).toHaveAttribute('href', '/')
    // "Cliente" es una tarjeta del dibujo.
    for (const tarjeta of screen.getAllByText('Cliente')) expect(tarjeta.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('muestra y oculta la contraseña', () => {
    abrir('/iniciar-sesion')
    pulsar('Mostrar: Contraseña')
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'text')
  })

  it('al cerrar sesión vuelve a la entrada y protege el panel', async () => {
    conSesionDe('cliente')
    const router = abrir('/panel')
    await titulo('Hola, Carlos')
    pulsar('Cerrar sesión')
    expect(await screen.findByText('Cerraste sesión.')).toBeInTheDocument()
    await router.navigate('/panel')
    await waitFor(() => expect(router.state.location.pathname).toBe('/iniciar-sesion'))
    expect(screen.queryByText('Hola, Carlos')).not.toBeInTheDocument()
  })
})

describe.each([
  { historia: 'HU-1.2 · Activar cuenta', ruta: '/activar', nombre: 'Activa tu cuenta', boton: 'Activar cuenta', exito: /Tu cuenta está activa/ },
  { historia: 'HU-1.5 · Cambiar contraseña', ruta: '/restablecer', nombre: 'Cambia tu contraseña', boton: 'Cambiar contraseña', exito: /Cambiaste tu contraseña/ },
])('$historia', ({ ruta, nombre, boton, exito }) => {
  async function definir(primera: string, segunda = primera) {
    abrir(`${ruta}?token=bueno`)
    await titulo(nombre)
    escribir('Contraseña nueva', primera)
    escribir('Repite la contraseña', segunda)
    pulsar(boton)
  }

  it('con una contraseña válida lleva a iniciar sesión', async () => {
    await definir(CLAVE_VALIDA)
    expect(await screen.findByText(exito)).toBeInTheDocument()
    expect(await titulo('Inicia sesión')).toBeInTheDocument()
  })

  it('rechaza una contraseña débil y una repetida distinta', async () => {
    await definir('corta', 'otra')
    expect(screen.getByText('Usa al menos 10 caracteres. Llevas 5.')).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
  })

  it('avisa si el enlace ya se usó', async () => {
    abrir(`${ruta}?token=usado`)
    expect(await titulo('Este enlace ya se usó')).toBeInTheDocument()
  })

  it('avisa si el enlace no existe', async () => {
    vi.spyOn(api, 'consultarEnlace').mockRejectedValue(new ErrorApi(404))
    abrir(ruta)
    expect(await titulo('Este enlace no es válido')).toBeInTheDocument()
  })

  it('avisa si el enlace venció mientras escribía', async () => {
    vi.spyOn(api, 'usarEnlace').mockRejectedValue(new ErrorApi(410, { codigo: 'ENLACE_VENCIDO' }))
    await definir(CLAVE_VALIDA)
    expect(await titulo('Este enlace venció')).toBeInTheDocument()
  })

  it('si falla el envío conserva lo escrito', async () => {
    vi.spyOn(api, 'usarEnlace').mockRejectedValueOnce(new ErrorApi(0)).mockRejectedValueOnce(new ErrorApi(400, { detail: 'Revisa los datos.' }))
    await definir(CLAVE_VALIDA)
    expect(await screen.findByText(/No pudimos conectar/)).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña nueva')).toHaveValue(CLAVE_VALIDA)
    pulsar(boton)
    expect(await screen.findByText('Revisa los datos.')).toBeInTheDocument()
  })

  it('permite reintentar si no hay conexión', async () => {
    vi.spyOn(api, 'consultarEnlace').mockRejectedValueOnce(new ErrorApi(0))
    abrir(`${ruta}?token=bueno`)
    await titulo('No pudimos conectar con el servidor')
    pulsar('Reintentar')
    expect(await titulo(nombre)).toBeInTheDocument()
  })
})

describe('enlaces vencidos', () => {
  it('reenvía el de activación, y reintenta si falla', async () => {
    vi.spyOn(api, 'reenviarActivacion').mockRejectedValueOnce(new ErrorApi(0))
    abrir('/activar?token=vencido')
    await titulo('Este enlace venció')
    pulsar('Enviar un enlace nuevo')
    expect(await screen.findByText(/No pudimos conectar/)).toBeInTheDocument()
    pulsar('Enviar un enlace nuevo')
    expect(await screen.findByText(/te enviamos un enlace nuevo/)).toBeInTheDocument()
  })

  it('el de recuperación lleva a pedir otro', async () => {
    abrir('/restablecer?token=vencido')
    await titulo('Este enlace venció')
    fireEvent.click(screen.getByRole('link', { name: 'Pedir un enlace nuevo' }))
    expect(await titulo('Recupera tu contraseña')).toBeInTheDocument()
  })
})

describe('HU-1.5 · Recuperar contraseña', () => {
  it('responde lo mismo exista o no el correo', async () => {
    abrir('/recuperar')
    escribir('Correo', 'nadie@example.com')
    pulsar('Enviar enlace')
    expect(await screen.findByText(/Si el correo existe/)).toBeInTheDocument()
  })

  it('rechaza un correo mal escrito', () => {
    abrir('/recuperar')
    escribir('Correo', 'ana@')
    pulsar('Enviar enlace')
    expect(screen.getByLabelText('Correo')).toBeInvalid()
  })

  it('avisa si no hay conexión', async () => {
    vi.spyOn(api, 'pedirRecuperacion').mockRejectedValue(new ErrorApi(0))
    abrir('/recuperar')
    escribir('Correo', 'ana@example.com')
    pulsar('Enviar enlace')
    expect(await screen.findByText(/No pudimos conectar/)).toBeInTheDocument()
  })
})
