// Shared by the server layout (init script) and the client ThemeProvider.
// Not a "use client" module, so the server can read these strings.

export const THEME_STORAGE_KEY = "emailcopilot.theme";

/**
 * Runs before the dashboard paints (see app/dashboard/layout.tsx), so a saved
 * dark theme doesn't flash light first. Keep in sync with resolveDark().
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
