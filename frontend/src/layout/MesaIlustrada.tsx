import Box from '@mui/material/Box'

/** Colores que solo existen en el dibujo. Los de la app están en tema.ts. */
const AZUL = '#1e40af'
const MEDIO = '#6f8ee6'
const CLARO = '#8eabf5'
const PAPEL = '#dbe6ff'
const METAL = '#c4d2f3'
const TINTA = '#10223a'
const NARANJA = '#ff7a1a'
const SOMBRA = '#0f2670'

const soloEscritorio = { xs: 'none', sm: 'block' }
const soloCelular = { xs: 'block', sm: 'none' }

/** La mesa vista desde arriba: el plano del proyecto, la agencia a un lado y el cliente al otro. Es decorativa. */
export function MesaIlustrada() {
  return (
    <Box aria-hidden="true" sx={{ position: 'absolute', inset: 0, overflow: 'hidden', '& svg': { position: 'absolute', left: '50%', overflow: 'visible' } }}>
      <Box
        component="svg"
        viewBox="0 0 1600 900"
        // El `max` de `top` evita que las tarjetas tapen el encabezado en pantallas bajitas.
        sx={{ display: soloEscritorio, width: 'max(1600px, 112vw)', top: 'max(50%, 400px, 80px + 21.5vw)', transform: 'translate(-50%, -50%)' }}
      >
        <Plano en="translate(262 190) rotate(-2.5 560 280)" />
        <Tarjeta texto="Agencia" en="translate(196 176) rotate(-5)" />
        <Portatil en="translate(150 560) rotate(9)" />
        <Nota en="translate(398 470) rotate(-7)" />
        <Lapiz en="translate(330 330) rotate(62) scale(1.05)" />
        <Tarjeta texto="Cliente" en="translate(1246 142) rotate(5)" />
        <Taza en="translate(1346 372)" />
        <Libreta en="translate(1150 610) rotate(-8)" />
      </Box>
      <Box component="svg" viewBox="0 0 400 260" sx={{ display: soloCelular, width: 'max(400px, 100vw)', top: 0, transform: 'translateX(-50%)' }}>
        <Plano en="translate(-60 86) rotate(-5) scale(.5)" />
        <Tarjeta texto="Agencia" en="translate(24 78) rotate(-5) scale(.62)" />
        <Tarjeta texto="Cliente" en="translate(196 62) rotate(4) scale(.62)" />
        <Lapiz en="translate(150 162) rotate(-20) scale(.62)" />
        <Taza en="translate(362 124) scale(.55)" />
      </Box>
    </Box>
  )
}

interface PiezaProps {
  /** Dónde va la pieza: posición, giro y tamaño, en la sintaxis de `transform` de SVG. */
  en: string
}

/** Barras de tareas del plano: x, y, ancho y color. */
const BARRAS: [number, number, number, string][] = [
  [40, 104, 190, AZUL],
  [120, 164, 230, MEDIO],
  [200, 224, 280, AZUL],
  [60, 284, 180, CLARO],
  [700, 124, 200, CLARO],
  [700, 224, 180, MEDIO],
  [800, 284, 230, AZUL],
  [760, 344, 160, CLARO],
  [860, 404, 190, AZUL],
]

function Plano({ en }: Readonly<PiezaProps>) {
  return (
    <g transform={en}>
      <rect x="6" y="10" width="1120" height="560" fill={SOMBRA} opacity=".45" />
      <rect width="1120" height="560" fill={PAPEL} />
      <path
        d="M0 70H1120M80 70V560M160 70V560M240 70V560M320 70V560M400 70V560M480 70V560M560 70V560M640 70V560M720 70V560M800 70V560M880 70V560M960 70V560M1040 70V560"
        stroke="#b9ccfb"
        strokeWidth="2"
      />
      <rect x="150" y="26" width="120" height="16" rx="8" fill={AZUL} />
      <rect x="840" y="26" width="100" height="16" rx="8" fill={CLARO} />
      {BARRAS.map(([x, y, ancho, color]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={ancho} height="34" rx="17" fill={color} />
      ))}
      <path d="M262 121l19-19 19 19-19 19zM936 361l19-19 19 19-19 19z" fill={NARANJA} />
    </g>
  )
}

function Tarjeta({ texto, en }: Readonly<PiezaProps & { texto: string }>) {
  return (
    <g transform={en}>
      <rect x="5" y="7" width="172" height="76" fill={SOMBRA} opacity=".4" />
      <rect width="172" height="76" fill="#fff" />
      <path d="M0 26H172" stroke={METAL} strokeWidth="2" />
      <text x="86" y="58" textAnchor="middle" fontSize="25" fontWeight="700" fill={AZUL}>
        {texto}
      </text>
    </g>
  )
}

function Portatil({ en }: Readonly<PiezaProps>) {
  return (
    <g transform={en}>
      <rect x="8" y="12" width="350" height="372" rx="16" fill={SOMBRA} opacity=".45" />
      <rect width="350" height="372" rx="16" fill={METAL} />
      <path d="M0 24V16A16 16 0 0 1 16 0H334a16 16 0 0 1 16 16v8z" fill={TINTA} />
      <rect x="24" y="48" width="302" height="150" rx="8" fill={TINTA} />
      {/* Las teclas son líneas gruesas punteadas. */}
      <path d="M36 73H314M36 98H314M36 123H314M36 148H314M36 173H314" stroke={METAL} strokeWidth="17" strokeDasharray="19 5" />
      <rect x="112" y="218" width="126" height="84" rx="8" fill="#a9bbe8" />
    </g>
  )
}

function Nota({ en }: Readonly<PiezaProps>) {
  return (
    <g transform={en}>
      <rect x="4" y="7" width="104" height="104" fill={SOMBRA} opacity=".3" />
      <rect width="104" height="104" fill="#ffd9b8" />
      <path d="M18 30H84M18 50H76M18 70H56" stroke={TINTA} strokeWidth="5" strokeLinecap="round" />
    </g>
  )
}

function Lapiz({ en }: Readonly<PiezaProps>) {
  return (
    <g transform={en}>
      <path d="M4 9h170v14H4z" fill={SOMBRA} opacity=".4" />
      <rect width="16" height="16" rx="4" fill="#fff" />
      <rect x="14" width="10" height="16" fill={CLARO} />
      <rect x="24" width="126" height="16" fill={NARANJA} />
      <rect x="24" y="5.5" width="126" height="5" fill="#ffa15c" />
      <path d="M150 0l28 8-28 8z" fill="#ffe3cc" />
      <path d="M168 5.2l10 2.8-10 2.8z" fill={TINTA} />
    </g>
  )
}

function Taza({ en }: Readonly<PiezaProps>) {
  return (
    <g transform={en}>
      <circle cx="8" cy="12" r="86" fill={SOMBRA} opacity=".45" />
      <circle r="86" fill="#fff" />
      <circle r="62" fill={PAPEL} />
      <path d="M36-36 72-72" stroke="#fff" strokeWidth="20" strokeLinecap="round" />
      <circle r="50" fill="#fff" />
      <circle r="40" fill={TINTA} />
      <path d="M-26-10A28 28 0 0 1-4-27" stroke={MEDIO} strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  )
}

function Libreta({ en }: Readonly<PiezaProps>) {
  return (
    <g transform={en}>
      <rect x="8" y="12" width="270" height="330" rx="10" fill={SOMBRA} opacity=".45" />
      <rect width="270" height="330" rx="10" fill={TINTA} />
      <rect x="14" y="8" width="248" height="314" rx="4" fill="#fff" />
      <path d="M44 60H190M44 92H222M44 124H160M100 174H214M100 224H190" stroke={CLARO} strokeWidth="6" strokeLinecap="round" />
      <path d="M44 172l12 12 22-26M44 222l12 12 22-26" stroke={NARANJA} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  )
}
