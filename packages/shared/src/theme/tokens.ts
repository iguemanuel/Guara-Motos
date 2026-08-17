// Tokens de marca (Guará Motors Racing), extraídos de docs/design/tokens.json.
// Para estilizar componentes PrimeReact, prefira os arquivos CSS deste diretório
// (dark.css/light.css) — use estas constantes só fora do CSS do PrimeReact
// (ex.: <meta name="theme-color">, canvas/SVG, estilo inline pontual).

export const brand = {
  name: 'Guará Motors Racing',
  instagram: '@guaramotorsracing',
  instagramUrl: 'https://www.instagram.com/guaramotorsracing/',
  facebookUrl: 'https://www.facebook.com/GUARAMOTOSRACING/',
} as const;

export const font = {
  heading: '"Archivo", system-ui, sans-serif',
  body: '"Archivo", system-ui, sans-serif',
  headingWeight: 800,
} as const;

export const radius = {
  sm: '0px',
  md: '0px',
  lg: '0px',
} as const;

export const spacing = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  6: '24px',
  8: '32px',
} as const;

export const colorScheme = {
  light: {
    bg: '#f3f2f2',
    surface: '#eae9e9',
    text: '#201e1d',
    divider: 'color-mix(in srgb, #201e1d 40%, transparent)',
    shadow: {
      sm: '0 1px 2px color-mix(in srgb, #2d2b2b 14%, transparent)',
      md: '0 3px 10px color-mix(in srgb, #2d2b2b 16%, transparent)',
      lg: '0 12px 32px color-mix(in srgb, #2d2b2b 22%, transparent)',
    },
  },
  dark: {
    bg: '#161413',
    surface: '#201e1d',
    text: '#f3f2f2',
    divider: 'color-mix(in srgb, #f3f2f2 35%, transparent)',
    shadow: {
      sm: '0 1px 2px rgba(0,0,0,.5)',
      md: '0 3px 10px rgba(0,0,0,.5)',
      lg: '0 12px 32px rgba(0,0,0,.6)',
    },
  },
} as const;

export const color = {
  accent: {
    base: '#ec3013',
    100: '#fff2ef',
    200: '#ffe0d9',
    300: '#ffc4b8',
    400: '#ff9783',
    500: '#ff563c',
    600: '#dd2b0f',
    700: '#ae1800',
    800: '#7c1405',
    900: '#4d170e',
  },
  accent2: {
    base: '#e15b47',
    100: '#fff2ef',
    200: '#ffe0da',
    300: '#ffc4b9',
    400: '#ff9784',
    500: '#ef6853',
    600: '#c94b39',
    700: '#9e3526',
    800: '#71261b',
    900: '#471d16',
  },
  neutral: {
    100: '#f8f4f4',
    200: '#eae7e7',
    300: '#d7d3d3',
    400: '#bab6b6',
    500: '#9b9797',
    600: '#7d7979',
    700: '#605d5d',
    800: '#444141',
    900: '#2d2b2b',
  },
} as const;
