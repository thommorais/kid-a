type MatchMedia = (query: string) => { readonly matches: boolean }

const prefersReducedMotion = (): boolean =>
	(globalThis as { readonly matchMedia?: MatchMedia }).matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

export { prefersReducedMotion }
