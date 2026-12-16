import Alert from '@mui/material/Alert'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import SvgIcon from '@mui/material/SvgIcon'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import type { Usuario } from '../api'
import { menuDe } from '../menu'
import { useSesion } from '../sesion/contexto'
import { ROLES, SIN_CONEXION } from '../textos'

const ANCHO_MENU = 240

/** Marco de toda la app una vez adentro: encabezado, menú según el rol y contenido. */
export function LayoutPanel() {
  const { sesion } = useSesion()
  return sesion.estado === 'dentro' ? <Marco usuario={sesion.usuario} /> : null
}

function Marco({ usuario }: Readonly<{ usuario: Usuario }>) {
  const { salir } = useSesion()
  const { pathname } = useLocation()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [errorAlSalir, setErrorAlSalir] = useState(false)

  async function cerrarSesion() {
    setErrorAlSalir(false)
    try {
      await salir()
    } catch {
      setMenuAbierto(false)
      setErrorAlSalir(true)
    }
  }

  const opciones = (
    <List component="nav" aria-label="Menú principal" sx={{ px: 1.5, py: 2 }}>
      {menuDe(usuario.rol).map(({ texto, ruta }) => (
        <ListItemButton
          key={ruta}
          component={Link}
          to={ruta}
          selected={pathname === ruta}
          aria-current={pathname === ruta ? 'page' : undefined}
          onClick={() => setMenuAbierto(false)}
          sx={{ borderRadius: 2, '&.Mui-selected': { color: 'primary.main' } }}
        >
          <ListItemText primary={texto} slotProps={{ primary: { sx: { fontWeight: 600 } } }} />
        </ListItemButton>
      ))}
    </List>
  )

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <IconButton color="inherit" edge="start" aria-label="Abrir menú" onClick={() => setMenuAbierto(true)} sx={{ display: { md: 'none' } }}>
            <SvgIcon>
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
            </SvgIcon>
          </IconButton>
          <Typography component="span" sx={{ fontSize: 22, fontWeight: 800 }}>
            IGOR
          </Typography>
          <Box sx={{ ml: 'auto', minWidth: 0, textAlign: 'right' }}>
            <Typography noWrap sx={{ fontWeight: 600, lineHeight: 1.25 }}>
              {usuario.nombre}
            </Typography>
            <Typography variant="body2">{ROLES[usuario.rol]}</Typography>
          </Box>
          <Button color="inherit" variant="outlined" onClick={cerrarSesion} sx={{ display: { xs: 'none', md: 'inline-flex' }, flexShrink: 0 }}>
            Cerrar sesión
          </Button>
        </Toolbar>
      </AppBar>
      <Box sx={{ flexGrow: 1, display: 'flex' }}>
        <Box sx={{ display: { xs: 'none', md: 'block' }, width: ANCHO_MENU, flexShrink: 0, bgcolor: 'background.paper', borderRight: 1, borderColor: 'divider' }}>
          {opciones}
        </Box>
        <Drawer open={menuAbierto} onClose={() => setMenuAbierto(false)} slotProps={{ paper: { sx: { width: 280 } } }}>
          {opciones}
          <List sx={{ px: 1.5, borderTop: 1, borderColor: 'divider' }}>
            <ListItem disablePadding>
              <ListItemButton onClick={cerrarSesion} sx={{ borderRadius: 2 }}>
                <ListItemText primary="Cerrar sesión" />
              </ListItemButton>
            </ListItem>
          </List>
        </Drawer>
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0, px: { xs: 2, md: 5 }, py: { xs: 3, md: 4.5 } }}>
          <Box sx={{ maxWidth: 640 }}>
            {errorAlSalir && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {SIN_CONEXION} Tu sesión sigue abierta.
              </Alert>
            )}
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
