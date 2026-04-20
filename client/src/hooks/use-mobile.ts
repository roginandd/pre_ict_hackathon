import { useSyncExternalStore } from 'react'
import { MOBILE_BREAKPOINT } from '@/lib/constants'

export function useMobile(breakpoint = MOBILE_BREAKPOINT) {
  const query = `(max-width: ${breakpoint - 1}px)`

  const getSnapshot = () => {
    if (typeof window === 'undefined') {
      return false
    }

    return window.matchMedia(query).matches
  }

  const subscribe = (onStoreChange: () => void) => {
    if (typeof window === 'undefined') {
      return () => undefined
    }

    const mediaQuery = window.matchMedia(query)
    const listener = () => {
      onStoreChange()
    }

    mediaQuery.addEventListener('change', listener)

    return () => {
      mediaQuery.removeEventListener('change', listener)
    }
  }

  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
