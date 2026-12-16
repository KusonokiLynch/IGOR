import Button from '@mui/material/Button'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'
import type { Rol } from '../../api'
import { useSesion } from '../../sesion/contexto'
import { ROLES } from '../../textos'

/** Resumen de la matriz de autorización (docs/02-requisitos.md §4). Cada módulo sale de aquí al construirse. */
const PROXIMAMENTE: Record<Rol, string[]> = {
  DIRECTOR: ['Aprobar solicitudes', 'Ver todos los proyectos', 'Administrar clientes', 'Consultar los KPI'],
  SUPERVISOR: ['Evaluar solicitudes', 'Planificar hitos y tareas', 'Revisar entregables'],
  TRABAJADOR: ['Ver mis tareas', 'Subir entregables'],
  CLIENTE: ['Pedir un proyecto', 'Ver el avance', 'Aprobar entregables'],
}

export function Panel() {
  const { sesion } = useSesion()
  if (sesion.estado !== 'dentro') return null
  const { nombre, rol } = sesion.usuario
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Hola, {nombre.split(' ')[0]}
      </Typography>
      <Typography color="textSecondary">Entraste como {ROLES[rol]}.</Typography>
      {rol === 'DIRECTOR' && (
        <Button component={Link} to="/cuentas/nueva" variant="contained" sx={{ mt: 3 }}>
          Crear cuenta
        </Button>
      )}
      <Typography variant="h6" component="h2" sx={{ mt: 4, mb: 1 }}>
        Lo que podrás hacer aquí
      </Typography>
      <List disablePadding aria-label="Funciones que vienen">
        {PROXIMAMENTE[rol].map((funcion) => (
          <ListItem
            key={funcion}
            disableGutters
            divider
            secondaryAction={
              <Typography variant="body2" color="textSecondary">
                Próximamente
              </Typography>
            }
          >
            <ListItemText primary={funcion} />
          </ListItem>
        ))}
      </List>
    </>
  )
}
