import { fail, ok, type Result } from './result'

type CopyError = 'unavailable' | 'rejected'
type ClipboardPort = (text: string) => Promise<Result<true, CopyError>>

const browserClipboard: ClipboardPort = async text => {
	if (typeof navigator === 'undefined' || !navigator.clipboard) return fail('unavailable')

	return navigator.clipboard.writeText(text).then(
		() => ok(true),
		() => fail('rejected'),
	)
}

export { browserClipboard }
export type { ClipboardPort, CopyError }
