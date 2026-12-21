import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import type { SxProps } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, Outlet } from 'react-router'
import { MesaIlustrada } from './MesaIlustrada'

/** La hoja blanca donde va el formulario. Crece o se encoge con él, sin mover el dibujo. */
const hoja: SxProps = {
  px: { xs: 2.5, sm: 5 },
  pt: { xs: 3.5, sm: 5 },
  pb: { xs: 3.25, sm: 4.25 },
  bgcolor: 'background.paper',
  borderRadius: '3px',
  boxShadow: '0 18px 40px -12px #0b1c5599',
  // Al abrir cae sobre la mesa, salvo que la persona haya pedido menos movimiento.
  '@keyframes posar': { from: { transform: 'translateY(-18px)' } },
  '@media (prefers-reduced-motion: no-preference)': { animation: 'posar .5s cubic-bezier(.2,.8,.3,1)' },
  // En estas pantallas los controles van más grandes que en el panel.
  '& h1': { fontSize: { xs: 33, sm: 38 }, lineHeight: 1.05, textWrap: 'balance' },
  '& .MuiInputBase-root': { minHeight: 50 },
  '& .MuiButton-sizeLarge': { minHeight: 52, fontSize: 18 },
}

/** Marco de las pantallas para entrar: una mesa con el proyecto en medio y el formulario encima. */
export function LayoutAcceso() {
  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', display: 'grid', gridTemplateRows: { xs: '176px 1fr', sm: 'auto 1fr' }, bgcolor: 'primary.main' }}>
      <MesaIlustrada />
      <Box
        component="header"
        // `relative` pone el encabezado y el formulario por encima del dibujo.
        sx={{ position: 'relative', alignSelf: 'start', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', px: { xs: 2.5, sm: 5 }, pt: { xs: 2.25, sm: 3.5 }, color: 'primary.contrastText' }}
      >
        <Link component={RouterLink} to="/" color="inherit" underline="none" sx={{ fontSize: { xs: 23, sm: 27 }, fontWeight: 800, lineHeight: 1.2 }}>
          IGOR
        </Link>
        <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 19, fontWeight: 500 }}>Agencia y cliente, en la misma mesa.</Typography>
      </Box>
      <Box component="main" sx={{ position: 'relative', alignSelf: { sm: 'center' }, justifySelf: 'center', width: '100%', maxWidth: { sm: 456 }, px: { xs: 1.5, sm: 0 }, pt: { sm: 4 }, pb: { xs: 3.5, sm: 7 } }}>
        <Box sx={hoja}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
