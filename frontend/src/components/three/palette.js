/*
  Palette for the wireframe hero scene.

  Light mode sits on pure white (--surface: #ffffff), so the same wire opacity
  that reads clearly on the dark navy field reads almost invisible. The light
  palette therefore carries a higher opacity and a deeper cobalt than dark mode.
*/
export const COLORS = {
  light: { wire: 0x0e71b8, opacity: 0.45, grid: 0x0e71b8, gridOpacity: 0.16 },
  dark: { wire: 0x2494e0, opacity: 0.26, grid: 0x2494e0, gridOpacity: 0.12 },
};
