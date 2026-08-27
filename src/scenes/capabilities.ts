export function supportsWebGL() {
  if (typeof window === 'undefined') {
    return false
  }

  if (new URLSearchParams(window.location.search).get('webgl') === 'off') {
    return false
  }

  try {
    const canvas = document.createElement('canvas')

    return Boolean(
      canvas.getContext('webgl2') ?? canvas.getContext('webgl'),
    )
  } catch {
    return false
  }
}
