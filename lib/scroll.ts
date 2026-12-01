/** Prefer Lenis smooth scroll when available; fall back to native. */
export function smoothScrollTo(
  target: string | number | HTMLElement,
  options?: { offset?: number; immediate?: boolean },
) {
  if (typeof window === 'undefined') return

  const offset = options?.offset ?? -80
  const immediate = options?.immediate ?? false

  const lenis = (window as Window & { __lenis?: { scrollTo: Function } }).__lenis
  if (lenis?.scrollTo) {
    lenis.scrollTo(target, { offset, immediate })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' })
    return
  }

  const el =
    typeof target === 'string'
      ? document.querySelector(target)
      : target

  if (el instanceof HTMLElement) {
    el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' })
  }
}
