import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { Link as RouterLink, Outlet } from 'react-router'

const CICLO = ['Solicitud', 'Planificación', 'Entregables', 'Cierre']
const soloEscritorio = { display: { xs: 'none', md: 'block' } }

/** Marco de las pantallas para entrar: el ciclo de un proyecto a un lado y el formulario al otro. */
export function LayoutAcceso() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { md: '5fr 7fr' }, gridTemplateRows: { xs: 'auto 1fr', md: '1fr' }, bgcolor: 'background.paper' }}>
      <Box
        component="header"
        sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', px: { xs: 2.5, md: 6 }, py: { xs: 2, md: 6 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
      >
        <Link component={RouterLink} to="/" color="inherit" underline="none" sx={{ fontSize: 22, fontWeight: 800 }}>
          IGOR
        </Link>
        <Typography sx={{ ...soloEscritorio, fontSize: 32, fontWeight: 700, lineHeight: 1.15, maxWidth: '14em' }}>
          Tu agencia y tus clientes, viendo el mismo proyecto.
        </Typography>
        <Box component="ol" aria-label="Etapas de un proyecto" sx={{ ...soloEscritorio, listStyle: 'none', m: 0, p: 0 }}>
          {CICLO.map((etapa, i) => {
            const ultima = i === CICLO.length - 1
            return (
              <Box
                component="li"
                key={etapa}
                sx={{
                  position: 'relative',
                  pl: 5,
                  pb: ultima ? 0 : 3.25,
                  fontSize: 18,
                  fontWeight: 600,
                  '&::before': { content: '""', position: 'absolute', left: 0, top: 4, width: 20, height: 20, borderRadius: '50%', bgcolor: ultima ? 'secondary.main' : '#fff' },
                  '&::after': ultima ? undefined : { content: '""', position: 'absolute', left: 8, top: 24, bottom: -4, width: 4, bgcolor: 'primary.light' },
                }}
              >
                {etapa}
              </Box>
            )
          })}
        </Box>
      </Box>
      <Box component="main" sx={{ display: 'grid', alignContent: { md: 'center' }, justifyContent: 'center', gridTemplateColumns: 'minmax(0, 420px)', px: 2.5, py: { xs: 4, md: 5 } }}>
        <Outlet />
      </Box>
    </Box>
  )
}
