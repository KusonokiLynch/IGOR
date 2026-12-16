import { type Api, type Cuenta, ErrorApi, type Problema, type Usuario } from './tipos'

interface Csrf {
  headerName: string
  token: string
}

/** Habla con el back. El navegador manda la cookie de sesión; aquí solo se agrega el token CSRF. */
export function crearApiHttp(): Api {
  let csrf: Csrf | null = null

  async function enviar<T>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
    const cabeceras: Record<string, string> = { Accept: 'application/json' }
    if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json'
    if (metodo !== 'GET') {
      csrf ??= await enviar<Csrf>('GET', '/csrf')
      cabeceras[csrf.headerName] = csrf.token
    }

    let respuesta: Response
    try {
      respuesta = await fetch(`/api${ruta}`, { method: metodo, headers: cabeceras, body: JSON.stringify(cuerpo) })
    } catch {
      throw new ErrorApi(0)
    }

    const esJson = respuesta.headers.get('Content-Type')?.includes('json')
    if (respuesta.ok && (esJson || respuesta.status === 204)) {
      return (esJson ? await respuesta.json() : undefined) as T
    }
    // Sin JSON no respondió nuestra API, sino el proxy mientras el servidor despierta.
    if (!esJson) throw new ErrorApi(0)
    throw new ErrorApi(respuesta.status, (await respuesta.json()) as Problema)
  }

  /** El token vive en la sesión: si ella venció, se pide otro y se intenta una vez más. */
  async function modificar<T>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
    try {
      return await enviar<T>(metodo, ruta, cuerpo)
    } catch (error) {
      if (!(error instanceof ErrorApi) || error.problema.title !== 'Token CSRF inválido') throw error
      csrf = null
      return enviar<T>(metodo, ruta, cuerpo)
    }
  }

  return {
    sesionActual: () => enviar<Usuario>('GET', '/sesion'),
    async iniciarSesion(correo, contrasena) {
      const usuario = await modificar<Usuario>('POST', '/sesion', { correo, contrasena })
      csrf = null // Al entrar o salir el back cambia el token.
      return usuario
    },
    async cerrarSesion() {
      await modificar<void>('DELETE', '/sesion')
      csrf = null
    },
    // El token va en el cuerpo, no en la URL, para que no quede en los registros del servidor.
    consultarEnlace: (tipo, token) => modificar<Usuario>('POST', `/${tipo}/consulta`, { token }),
    usarEnlace: (tipo, token, contrasena) => modificar<void>('POST', `/${tipo}/confirmacion`, { token, contrasena }),
    reenviarActivacion: (token) => modificar<void>('POST', '/activaciones/reenvio', { token }),
    pedirRecuperacion: (correo) => modificar<void>('POST', '/recuperaciones', { correo }),
    crearCuenta: (cuenta) => modificar<Cuenta>('POST', '/cuentas', cuenta),
  }
}
