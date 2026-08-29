export function supportsWebGL() {
  if (typeof window === 'undefined') {
    return false
  }

  if (new URLSearchParams(window.location.search).get('webgl') === 'off') {
    return false
  }

  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    if (!context) return false

    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
