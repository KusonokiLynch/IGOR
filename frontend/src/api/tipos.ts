export type Rol = 'CLIENTE' | 'TRABAJADOR' | 'SUPERVISOR' | 'DIRECTOR'
export type EstadoCuenta = 'PENDIENTE_ACTIVACION' | 'ACTIVA' | 'DESACTIVADA'
export type TipoDocumento = 'CC' | 'CE' | 'NIT' | 'PAS'

export interface Usuario {
  nombre: string
  correo: string
  rol: Rol
}

export interface Cuenta extends Usuario {
  estado: EstadoCuenta
}

/** Las cuentas de Cliente no se crean aquí, sino desde la ficha de su empresa (HU-2.2). */
export type RolInterno = Exclude<Rol, 'CLIENTE'>

export interface CuentaNueva extends Usuario {
  rol: RolInterno
  tipoDocumento: TipoDocumento
  numeroDocumento: string
}

/** Los dos enlaces que llegan por correo funcionan igual; cambia para qué sirven. */
export type TipoEnlace = 'activaciones' | 'recuperaciones'

/** Lo que el front le puede pedir al back en la épica E1. */
export interface Api {
  sesionActual(): Promise<Usuario>
  iniciarSesion(correo: string, contrasena: string): Promise<Usuario>
  cerrarSesion(): Promise<void>
  consultarEnlace(tipo: TipoEnlace, token: string): Promise<Usuario>
  usarEnlace(tipo: TipoEnlace, token: string, contrasena: string): Promise<void>
  reenviarActivacion(token: string): Promise<void>
  pedirRecuperacion(correo: string): Promise<void>
  crearCuenta(cuenta: CuentaNueva): Promise<Cuenta>
}

export type CodigoError =
  | 'CREDENCIALES'
  | 'CUENTA_DESACTIVADA'
  | 'CUENTA_BLOQUEADA'
  | 'DEMASIADOS_INTENTOS'
  | 'ENLACE_VENCIDO'
  | 'ENLACE_USADO'
  | 'CORREO_DUPLICADO'

/** Problem Details (RFC 9457) más los campos propios de IGOR. */
export interface Problema {
  title?: string
  detail?: string
  codigo?: CodigoError
  errores?: Record<string, string>
  bloqueadaHasta?: string
  cuenta?: Cuenta
}

/** Error de la API. `estado` es el código HTTP; 0 significa que no hubo respuesta. */
export class ErrorApi extends Error {
  readonly estado: number
  readonly problema: Problema

  constructor(estado: number, problema: Problema = {}) {
    super(problema.detail ?? problema.title ?? 'No pudimos conectar con el servidor.')
    this.name = 'ErrorApi'
    this.estado = estado
    this.problema = problema
  }
}

/** Convierte cualquier fallo en un ErrorApi para que las pantallas manejen un solo tipo. */
export function comoErrorApi(error: unknown): ErrorApi {
  return error instanceof ErrorApi ? error : new ErrorApi(0)
}
