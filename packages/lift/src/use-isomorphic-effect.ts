import { useEffect, useLayoutEffect } from 'react'

const useIsomorphicEffect: typeof useEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect

export { useIsomorphicEffect }
