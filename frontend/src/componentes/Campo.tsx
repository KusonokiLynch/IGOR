import Box from '@mui/material/Box'
import TextField, { type TextFieldProps } from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useId } from 'react'

export type CampoProps = Omit<TextFieldProps, 'label' | 'error' | 'id'> & {
  etiqueta: string
  error?: string
}

/** Campo de formulario con la etiqueta arriba. El error reemplaza al texto de ayuda. */
export function Campo({ etiqueta, error, helperText, ...resto }: Readonly<CampoProps>) {
  const id = useId()
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography component="label" htmlFor={id} variant="body2" sx={{ display: 'block', fontWeight: 600, mb: 0.75 }}>
        {etiqueta}
      </Typography>
      <TextField {...resto} id={id} fullWidth size="small" error={Boolean(error)} helperText={error ?? helperText} />
    </Box>
  )
}
