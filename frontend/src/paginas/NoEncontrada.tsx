import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { Link } from 'react-router'

export function NoEncontrada() {
  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Esta página no existe
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Revisa la dirección o vuelve al inicio.
      </Typography>
      <Button component={Link} to="/" variant="contained">
        Volver al inicio
      </Button>
    </>
  )
}
