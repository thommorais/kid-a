export const safeUrl = (url: string): string | undefined => {
	try {
		const parsed = new URL(url, 'https://localhost/')
		if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return url
	} catch {
		return undefined
	}
	return undefined
}
export const sourceName = (url: string): string => {
	try {
		return new URL(url).hostname || url
	} catch {
		return url
	}
}
