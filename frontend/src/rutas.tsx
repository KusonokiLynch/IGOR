import type { RouteObject } from 'react-router'
import { LayoutPublico } from './layout/LayoutPublico'
import { Inicio } from './paginas/Inicio'
import { NoEncontrada } from './paginas/NoEncontrada'

export const rutas: RouteObject[] = [
  {
    element: <LayoutPublico />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '*', element: <NoEncontrada /> },
    ],
  },
]
