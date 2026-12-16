import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useSesion } from './contexto'

/**
 * Deja pasar solo a quien tiene sesión y la vuelve a comprobar en cada cambio de página.
 * Es comodidad, no seguridad: el permiso de verdad lo revisa el back (RNF-SEG-02).
 */
export function RutaProtegida() {
  const { sesion, comprobar } = useSesion()
  const { key, pathname, search } = useLocation()

  useEffect(() => {
    void comprobar()
  }, [comprobar, key])

  if (sesion.estado === 'dentro') return <Outlet />
  if (sesion.estado === 'fuera') {
    const desde = sesion.motivo === 'cerrada' ? undefined : pathname + search
    return <Navigate to="/iniciar-sesion" replace state={{ desde }} />
  }
  return (
    <Stack component="main" spacing={2} sx={{ minHeight: '100vh', alignItems: 'center', justifyContent: 'center', p: 3, textAlign: 'center' }}>
      {sesion.estado === 'cargando' ? (
        <>
          <CircularProgress aria-hidden />
          <Typography role="status">Conectando con el servidor…</Typography>
        </>
      ) : (
        <>
          <Typography variant="h4" component="h1">
            No pudimos conectar con el servidor
          </Typography>
          <Typography color="textSecondary">Revisa tu conexión e inténtalo de nuevo.</Typography>
          <Button variant="contained" onClick={() => void comprobar()}>
            Reintentar
          </Button>
        </>
      )}
    </Stack>
  )
}
