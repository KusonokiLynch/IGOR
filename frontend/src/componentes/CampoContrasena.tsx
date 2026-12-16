import Button from '@mui/material/Button'
import { useState } from 'react'
import { Campo, type CampoProps } from './Campo'

export function CampoContrasena(props: Readonly<CampoProps>) {
  const [visible, setVisible] = useState(false)
  return (
    <Campo
      {...props}
      type={visible ? 'text' : 'password'}
      slotProps={{
        input: {
          endAdornment: (
            <Button size="small" aria-pressed={visible} aria-label={`Mostrar: ${props.etiqueta}`} onClick={() => setVisible(!visible)}>
              {visible ? 'Ocultar' : 'Mostrar'}
            </Button>
          ),
        },
      }}
    />
  )
}
