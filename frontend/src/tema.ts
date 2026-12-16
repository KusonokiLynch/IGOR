import { createTheme } from '@mui/material/styles'

/** Colores y estilos de toda la app. Se cambia aquí, no en cada componente. */
export const tema = createTheme({
  palette: {
    primary: { main: '#1e40af', light: '#6f8ee6' },
    secondary: { main: '#ff7a1a' },
    background: { default: '#f8fafc' },
    text: { primary: '#10223a', secondary: '#52617a' },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: 'system-ui, "Segoe UI", Roboto, sans-serif',
    h4: { fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.15 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    // Fondo blanco: los formularios del panel van sobre un gris muy claro.
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: '#fff' } } },
  },
})
