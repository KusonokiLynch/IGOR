import { type Api, type Cuenta, ErrorApi, type EstadoCuenta, type Rol, type Usuario } from './tipos'

const CLAVE = 'igor-demo-correo'
const MINIMO = 10

const cuenta = (nombre: string, usuario: string, rol: Rol, estado: EstadoCuenta = 'ACTIVA'): Cuenta => ({
  nombre,
  correo: `${usuario}@example.com`,
  rol,
  estado,
})

/**
 * API de mentira para ver las pantallas sin el back (`npm run demo`) y para los tests.
 * Acepta cualquier contraseña de 10 caracteres o más. Los enlaces con token "vencido" o "usado" fallan.
 */
export function crearApiSimulada(demora = 0): Api {
  const cuentas = [
    cuenta('Diana Directora', 'director', 'DIRECTOR'),
    cuenta('Saúl Supervisor', 'supervisor', 'SUPERVISOR'),
    cuenta('Teresa Trabajadora', 'trabajador', 'TRABAJADOR'),
    cuenta('Carlos Cliente', 'cliente', 'CLIENTE'),
    cuenta('Paula Pendiente', 'pendiente', 'TRABAJADOR', 'PENDIENTE_ACTIVACION'),
    cuenta('Dora Desactivada', 'desactivada', 'TRABAJADOR', 'DESACTIVADA'),
  ]
  const fallos = new Map<string, number>()

  const esperar = () => new Promise<void>((listo) => setTimeout(listo, demora))
  const buscar = (correo: string | null) => cuentas.find((c) => c.correo === correo?.toLowerCase())
  const publico = ({ nombre, correo, rol }: Usuario): Usuario => ({ nombre, correo, rol })

  function enSesion(): Cuenta {
    const actual = buscar(sessionStorage.getItem(CLAVE))
    if (!actual) throw new ErrorApi(401, { title: 'Sesión requerida' })
    return actual
  }

  function revisarEnlace(token: string) {
    if (token === 'vencido') throw new ErrorApi(410, { codigo: 'ENLACE_VENCIDO' })
    if (token === 'usado') throw new ErrorApi(410, { codigo: 'ENLACE_USADO' })
  }

  function bloqueada() {
    return new ErrorApi(423, { codigo: 'CUENTA_BLOQUEADA', bloqueadaHasta: new Date(Date.now() + 15 * 60_000).toISOString() })
  }

  return {
    async sesionActual() {
      await esperar()
      return publico(enSesion())
    },
    async iniciarSesion(correo, contrasena) {
      await esperar()
      const clave = correo.toLowerCase()
      const previos = fallos.get(clave) ?? 0
      if (previos >= 5) throw bloqueada()
      const encontrada = buscar(clave)
      // Una cuenta pendiente responde igual que un correo que no existe: no se revela que está registrada.
      if (!encontrada || encontrada.estado === 'PENDIENTE_ACTIVACION' || contrasena.length < MINIMO) {
        fallos.set(clave, previos + 1)
        if (previos + 1 >= 5) throw bloqueada()
        throw new ErrorApi(401, { codigo: 'CREDENCIALES' })
      }
      if (encontrada.estado === 'DESACTIVADA') throw new ErrorApi(403, { codigo: 'CUENTA_DESACTIVADA' })
      fallos.delete(clave)
      sessionStorage.setItem(CLAVE, encontrada.correo)
      return publico(encontrada)
    },
    async cerrarSesion() {
      await esperar()
      sessionStorage.removeItem(CLAVE)
    },
    async consultarEnlace(_tipo, token) {
      await esperar()
      revisarEnlace(token)
      return publico(cuentas[4])
    },
    async usarEnlace(tipo, token) {
      await esperar()
      revisarEnlace(token)
      if (tipo === 'activaciones') cuentas[4].estado = 'ACTIVA'
    },
    reenviarActivacion: esperar,
    pedirRecuperacion: esperar,
    async crearCuenta({ nombre, correo, rol }) {
      await esperar()
      if (enSesion().rol !== 'DIRECTOR') throw new ErrorApi(403, { title: 'Sin permiso' })
      const existente = buscar(correo)
      if (existente) throw new ErrorApi(409, { codigo: 'CORREO_DUPLICADO', cuenta: existente })
      const nueva: Cuenta = { nombre, correo: correo.toLowerCase(), rol, estado: 'PENDIENTE_ACTIVACION' }
      cuentas.push(nueva)
      return nueva
    },
  }
}
