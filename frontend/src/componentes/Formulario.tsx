import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'

interface Props {
  titulo: string
  ayuda?: string
  alEnviar?: () => void
  children?: ReactNode
}

/** Título, explicación y contenido. Con `alEnviar` es un <form>; sin él, un mensaje. */
export function Formulario({ titulo, ayuda, alEnviar, children }: Readonly<Props>) {
  const contenido = (
    <>
      <Typography variant="h4" component="h1">
        {titulo}
      </Typography>
      {ayuda && <Typography color="textSecondary">{ayuda}</Typography>}
      {children}
    </>
  )
  if (!alEnviar) return <Stack spacing={2.5}>{contenido}</Stack>
  return (
    <Stack
      component="form"
      // Los errores los mostramos nosotros, junto a cada campo.
      noValidate
      spacing={2.5}
      onSubmit={(evento) => {
        evento.preventDefault()
        alEnviar()
      }}
    >
      {contenido}
    </Stack>
  )
}
