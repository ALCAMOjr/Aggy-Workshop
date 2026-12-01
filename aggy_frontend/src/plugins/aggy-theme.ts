import Aura from '@primeuix/themes/aura';
import { definePreset } from '@primeuix/themes';

/** Aggy's lime palette on top of the PrimeVue Aura preset. */
export const AggyTheme = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#f7ffe9',
      100: '#efffd0',
      200: '#e4ff9d',
      300: '#d7ff68',
      400: '#caff3d',
      500: '#bbfe23',
      600: '#a6e513',
      700: '#82b40d',
      800: '#62870b',
      900: '#405a08',
      950: '#263605',
    },
  },
});
