import { ref, onMounted } from 'vue'

export type ThemeMode = 'light' | 'dark'

const THEME_STORAGE_KEY = 'datadeck-theme'
const theme = ref<ThemeMode>('light')
let initialized = false

function applyThemeToDom(mode: ThemeMode) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', mode === 'dark')
}

export function useTheme() {
  onMounted(() => {
    if (!initialized && typeof sessionStorage !== 'undefined') {
      const saved = sessionStorage.getItem(THEME_STORAGE_KEY)
      if (saved === 'dark' || saved === 'light') {
        theme.value = saved
      }
      initialized = true
    }
    applyThemeToDom(theme.value)
  })

  function setTheme(mode: ThemeMode) {
    theme.value = mode
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(THEME_STORAGE_KEY, mode)
    }
    applyThemeToDom(mode)
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark')
  }

  return {
    theme,
    setTheme,
    toggleTheme,
  }
}
