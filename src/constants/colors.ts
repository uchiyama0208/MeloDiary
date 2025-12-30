// MeloDiary Color Palette - Warm Orange Theme

export const Colors = {
  // Primary colors
  primary: '#FF8C42',      // Main orange
  primaryLight: '#FFB74D', // Light orange / accent
  primaryDark: '#E67A3A',  // Darker orange for pressed states

  // Background colors
  background: '#FFF3E0',   // Cream background
  backgroundDark: '#FFE4C4', // Slightly darker cream
  surface: '#FFFFFF',      // White surface (cards, etc.)

  // Text colors
  textPrimary: '#3D2914',  // Dark brown for primary text
  textSecondary: '#7A6552', // Medium brown for secondary text
  textLight: '#A89585',    // Light brown for hints/placeholders
  textOnPrimary: '#FFFFFF', // White text on primary color

  // Accent colors
  accent: '#FFB74D',       // Accent orange
  success: '#4CAF50',      // Green for success states
  error: '#E57373',        // Soft red for errors
  warning: '#FFB74D',      // Orange for warnings

  // Border colors
  border: '#E0D5C9',       // Light brown border
  borderLight: '#F0E8DE',  // Very light border

  // Shadow
  shadow: 'rgba(61, 41, 20, 0.1)', // Brown-tinted shadow

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Service brand colors (for share buttons)
  spotify: '#1DB954',
  appleMusic: '#FC3C44',
  youtubeMusic: '#FF0000',

  // Placeholder colors
  placeholder: '#D4C4B4',
  placeholderLight: '#E8DED2',
} as const;

export type ColorName = keyof typeof Colors;
