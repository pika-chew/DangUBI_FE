export type Theme = 'dark' | 'light'

const storageKey = 'dangubi.theme'

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = getComputedStyle(document.documentElement).getPropertyValue('--color-background').trim()
}

export function restoreTheme() {
  let theme: Theme = 'dark'
  try {
    if (localStorage.getItem(storageKey) === 'light') theme = 'light'
  } catch {
    // Storage can be blocked by browser privacy settings.
  }
  applyTheme(theme)
}

export function saveTheme(theme: Theme) {
  applyTheme(theme)
  try {
    localStorage.setItem(storageKey, theme)
    return true
  } catch {
    return false
  }
}
