import { render, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { IconSprites } from './icon-sprites'

const sprite =
	'<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs><symbol id="trash" viewBox="0 0 24 24"><path d="M3 6h18"></path></symbol></defs></svg>'

afterEach(() => vi.unstubAllGlobals())

describe('IconSprites', () => {
	it('fetches the sprite and inlines its symbols', async () => {
		const fetchSprite = vi.fn(
			async (_url: string) => new Response(sprite, { headers: { 'content-type': 'image/svg+xml' } }),
		)
		vi.stubGlobal('fetch', fetchSprite)

		const { container } = render(<IconSprites src='/icons/sprite.svg' />)

		await waitFor(() => expect(container.querySelector('symbol#trash')).toBeInTheDocument())
		expect(fetchSprite).toHaveBeenCalledWith('/icons/sprite.svg', expect.anything())
	})
})
