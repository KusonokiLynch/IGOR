import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Link from '@mui/material/Link'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { Outlet, Link as RouterLink } from 'react-router'

/** Marco de las páginas públicas: encabezado, contenido (Outlet) y pie. */
export function LayoutPublico() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar>
          <Link component={RouterLink} to="/" color="inherit" underline="none" variant="h6" sx={{ fontWeight: 700 }}>
            IGOR
          </Link>
          <Button component={RouterLink} to="/iniciar-sesion" color="inherit" variant="outlined" sx={{ ml: 'auto' }}>
            Iniciar sesión
          </Button>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ flexGrow: 1, py: { xs: 5, md: 9 } }}>
        <Outlet />
      </Container>
      <Box component="footer" sx={{ py: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="textSecondary">
          Proyecto de portafolio ·{' '}
          <Link href="https://github.com/KusonokiLynch/IGOR" target="_blank" rel="noopener noreferrer">
            Ver el código
          </Link>
        </Typography>
      </Box>
    </Box>
  )
}
