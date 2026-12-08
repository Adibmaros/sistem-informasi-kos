export type AccentTheme = 'emerald' | 'blue' | 'amber' | 'violet'
export type MapStyle = 'standard' | 'satellite' | 'dark'

export function useAppTheme() {
  const isDark = useState<boolean>('pk-dark', () => false)
  const accent = useState<AccentTheme>('pk-accent', () => 'emerald')
  const mapStyle = useState<MapStyle>('pk-map-style', () => 'standard')

  function applyToDom() {
    if (!import.meta.client) return
    const root = document.documentElement
    root.classList.toggle('dark', isDark.value)
    root.setAttribute('data-accent', accent.value)
  }

  function initTheme() {
    if (!import.meta.client) return
    const savedDark = localStorage.getItem('pk-dark')
    const savedAccent = localStorage.getItem('pk-accent') as AccentTheme | null
    const savedMap = localStorage.getItem('pk-map-style') as MapStyle | null

    if (savedDark === 'true') isDark.value = true
    if (savedAccent && ['emerald', 'blue', 'amber', 'violet'].includes(savedAccent)) {
      accent.value = savedAccent
    }
    if (savedMap && ['standard', 'satellite', 'dark'].includes(savedMap)) {
      mapStyle.value = savedMap
    }
    applyToDom()
  }

  function toggleDark() {
    isDark.value = !isDark.value
    if (isDark.value && mapStyle.value === 'standard') {
      mapStyle.value = 'dark'
    } else if (!isDark.value && mapStyle.value === 'dark') {
      mapStyle.value = 'standard'
    }
    if (import.meta.client) {
      localStorage.setItem('pk-dark', String(isDark.value))
      localStorage.setItem('pk-map-style', mapStyle.value)
    }
    applyToDom()
  }

  function setAccent(val: AccentTheme) {
    accent.value = val
    if (import.meta.client) {
      localStorage.setItem('pk-accent', val)
    }
    applyToDom()
  }

  function setMapStyle(val: MapStyle) {
    mapStyle.value = val
    if (import.meta.client) {
      localStorage.setItem('pk-map-style', val)
    }
  }

  return {
    isDark,
    accent,
    mapStyle,
    initTheme,
    toggleDark,
    setAccent,
    setMapStyle
  }
}
