import { useMediaQuery } from './use-media-query'

const useReducedMotion = (): boolean => useMediaQuery('(prefers-reduced-motion: reduce)')

export { useReducedMotion }
