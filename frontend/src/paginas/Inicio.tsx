import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

const ETAPAS = [
  { titulo: 'Solicitud', texto: 'El cliente cuenta qué necesita y la agencia lo evalúa.' },
  { titulo: 'Planificación', texto: 'La solicitud aprobada se vuelve un proyecto con hitos y tareas.' },
  { titulo: 'Entregables', texto: 'El equipo sube cada versión y el cliente la aprueba o pide cambios.' },
  { titulo: 'Cierre', texto: 'El proyecto termina con todo su historial registrado.' },
]

export function Inicio() {
  return (
    <>
      <Box sx={{ maxWidth: 720, mb: { xs: 5, md: 8 } }}>
        <Chip label="En construcción" color="primary" variant="outlined" sx={{ mb: 2 }} />
        <Typography variant="h1" sx={{ fontSize: { xs: '2.25rem', md: '3.25rem' }, fontWeight: 800, mb: 2 }}>
          Los proyectos de tu agencia, de la solicitud al cierre
        </Typography>
        <Typography variant="h6" component="p" color="text.secondary" sx={{ fontWeight: 400 }}>
          IGOR reúne en un solo lugar lo que una agencia de software y sus clientes necesitan para llevar un proyecto.
        </Typography>
      </Box>
      <Box
        component="ol"
        aria-label="Etapas de un proyecto"
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
          listStyle: 'none',
          m: 0,
          p: 0,
        }}
      >
        {ETAPAS.map(({ titulo, texto }, i) => (
          <Card component="li" key={titulo} variant="outlined">
            <CardContent>
              <Typography variant="overline" color="primary">
                Etapa {i + 1}
              </Typography>
              <Typography variant="h6" component="h2" gutterBottom>
                {titulo}
              </Typography>
              <Typography color="text.secondary">{texto}</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </>
  )
}
