import { createTheme } from '@mui/material/styles'

/** Colores y estilos de toda la app. Se cambia aquí, no en cada componente. */
export const tema = createTheme({
  palette: {
    primary: { main: '#1e40af' },
    background: { default: '#f8fafc' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'system-ui, "Segoe UI", Roboto, sans-serif',
    button: { textTransform: 'none' },
  },
})
