import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Link, Outlet } from 'react-router'
import type { Rol } from '../api'
import { useSesion } from './contexto'

/** Muestra la página solo al rol indicado. Va dentro de RutaProtegida. */
export function SoloRol({ rol }: Readonly<{ rol: Rol }>) {
  const { sesion } = useSesion()
  if (sesion.estado === 'dentro' && sesion.usuario.rol === rol) return <Outlet />
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        No tienes permiso para ver esta página
      </Typography>
      <Typography color="textSecondary" sx={{ mb: 3 }}>
        Esta página es para otro rol.
      </Typography>
      <Button component={Link} to="/panel" variant="contained">
        Ir al inicio
      </Button>
    </>
  )
}
