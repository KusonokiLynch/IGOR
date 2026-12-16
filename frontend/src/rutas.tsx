import { Outlet, type RouteObject } from 'react-router'
import { LayoutAcceso } from './layout/LayoutAcceso'
import { LayoutPanel } from './layout/LayoutPanel'
import { LayoutPublico } from './layout/LayoutPublico'
import { DefinirContrasena } from './paginas/acceso/DefinirContrasena'
import { IniciarSesion } from './paginas/acceso/IniciarSesion'
import { RecuperarContrasena } from './paginas/acceso/RecuperarContrasena'
import { Inicio } from './paginas/Inicio'
import { NoEncontrada } from './paginas/NoEncontrada'
import { CrearCuenta } from './paginas/panel/CrearCuenta'
import { Panel } from './paginas/panel/Panel'
import { RutaProtegida } from './sesion/RutaProtegida'
import { SesionProvider } from './sesion/SesionProvider'
import { SoloRol } from './sesion/SoloRol'

export const rutas: RouteObject[] = [
  {
    element: (
      <SesionProvider>
        <Outlet />
      </SesionProvider>
    ),
    children: [
      {
        element: <LayoutPublico />,
        children: [
          { path: '/', element: <Inicio /> },
          { path: '*', element: <NoEncontrada /> },
        ],
      },
      {
        element: <LayoutAcceso />,
        children: [
          { path: '/iniciar-sesion', element: <IniciarSesion /> },
          { path: '/recuperar', element: <RecuperarContrasena /> },
          // La `key` evita que React reutilice el estado de una pantalla en la otra.
          { path: '/activar', element: <DefinirContrasena key="activar" tipo="activaciones" /> },
          { path: '/restablecer', element: <DefinirContrasena key="restablecer" tipo="recuperaciones" /> },
        ],
      },
      {
        element: <RutaProtegida />,
        children: [
          {
            element: <LayoutPanel />,
            children: [
              { path: '/panel', element: <Panel /> },
              { element: <SoloRol rol="DIRECTOR" />, children: [{ path: '/cuentas/nueva', element: <CrearCuenta /> }] },
            ],
          },
        ],
      },
    ],
  },
]
