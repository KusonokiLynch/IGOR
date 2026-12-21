import { createTheme } from '@mui/material/styles'

const AZUL = '#1e40af'

/** Colores y estilos de toda la app. Se cambia aquí, no en cada componente. */
export const tema = createTheme({
  palette: {
    primary: { main: AZUL, light: '#6f8ee6' },
    secondary: { main: '#ff7a1a' },
    background: { default: '#f8fafc' },
    text: { primary: '#10223a', secondary: '#52617a' },
  },
  shape: { borderRadius: 10 },
  typography: {
    // La primera llega de Google Fonts (index.html). Si no carga, se usan las del sistema.
    fontFamily: '"Bricolage Grotesque", system-ui, "Segoe UI", Roboto, sans-serif',
    h4: { fontSize: '1.875rem', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.02em' },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    // Foco visible con el teclado: MUI solo trae una onda, que casi no se nota.
    MuiButtonBase: { styleOverrides: { root: { '&.Mui-focusVisible': { outline: '3px solid currentColor', outlineOffset: 2 } } } },
    MuiLink: { styleOverrides: { root: { '&:focus-visible': { outline: '3px solid currentColor', outlineOffset: 3, borderRadius: 2 } } } },
    MuiButton: {
      // Mientras envía, el botón conserva su texto y el giro va al lado.
      defaultProps: { disableElevation: true, loadingPosition: 'start' },
      styleOverrides: {
        contained: {
          '&.Mui-focusVisible': { outlineColor: AZUL },
          '&.MuiButton-loading': { backgroundColor: AZUL, color: '#fff' },
        },
        // MUI pega el giro al borde del botón y deja un hueco invisible junto al texto: aquí el giro va junto al texto.
        root: { '&.MuiButton-loading .MuiButton-startIcon': { display: 'none' } },
        loadingIndicator: { position: 'static', marginRight: 10 },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        // Fondo blanco: los formularios del panel van sobre un gris muy claro.
        root: { backgroundColor: '#fff' },
        // El borde de MUI es muy claro: WCAG pide contraste 3:1 en los campos.
        notchedOutline: { borderColor: '#75839b' },
      },
    },
  },
})
