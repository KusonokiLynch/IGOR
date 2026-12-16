import { ThemeProvider } from '@mui/material/styles'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { rutas } from '../rutas'
import { tema } from '../tema'

/** Abre la app completa en una dirección, con la API simulada. */
export function abrir(ruta: string) {
  const router = createMemoryRouter(rutas, { initialEntries: [ruta] })
  render(
    <ThemeProvider theme={tema}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  )
  return router
}

export const escribir = (etiqueta: string, valor: string) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })

export const pulsar = (nombre: string) => fireEvent.click(screen.getByRole('button', { name: nombre }))

export const titulo = (texto: string) => screen.findByRole('heading', { level: 1, name: texto })

/** Deja la sesión iniciada, como si la persona ya hubiera entrado antes. */
export const conSesionDe = (usuario: string) => sessionStorage.setItem('igor-demo-correo', `${usuario}@example.com`)
