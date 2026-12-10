import { ThemeProvider } from '@mui/material/styles'
import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { rutas } from './rutas'
import { tema } from './tema'

function abrir(ruta: string) {
  const router = createMemoryRouter(rutas, { initialEntries: [ruta] })
  render(
    <ThemeProvider theme={tema}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  )
}

describe('rutas', () => {
  it('muestra el inicio con las cuatro etapas', () => {
    abrir('/')

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/de la solicitud al cierre/i)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('muestra un aviso si la página no existe', () => {
    abrir('/no-existe')

    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument()
  })

  it('permite volver al inicio desde una página que no existe', async () => {
    abrir('/no-existe')

    fireEvent.click(screen.getByRole('link', { name: 'Volver al inicio' }))

    expect(await screen.findByText('En construcción')).toBeInTheDocument()
  })
})
