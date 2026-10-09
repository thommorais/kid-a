const isServerSide = (): boolean => typeof window === 'undefined'

export { isServerSide }
