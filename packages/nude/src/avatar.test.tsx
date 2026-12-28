import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Avatar } from './avatar'

describe('Avatar', () => {
	it('has a named group that holds several avatars', () => {
		render(
			<Avatar.Group aria-label='Guardians'>
				<Avatar.Root>
					<Avatar.Fallback>M</Avatar.Fallback>
				</Avatar.Root>
				<Avatar.Root>
					<Avatar.Fallback>R</Avatar.Fallback>
				</Avatar.Root>
			</Avatar.Group>,
		)
		const group = screen.getByRole('group', { name: 'Guardians' })

		expect(group.dataset.slot).toBe('avatar-group')
		expect(group.querySelectorAll('[data-slot="avatar"]')).toHaveLength(2)
	})
})

it('shows the fallback until the current image loads and ignores stale loads', () => {
	const images: HTMLImageElement[] = []
	vi.stubGlobal(
		'Image',
		class {
			constructor() {
				const image = document.createElement('img')
				images.push(image)
				return image
			}
		},
	)
	const change = vi.fn()
	const avatar = (src: string) => (
		<Avatar.Root>
			<Avatar.Image src={src} alt='Morgan' onLoadingStatusChange={change} />
			<Avatar.Fallback>M</Avatar.Fallback>
		</Avatar.Root>
	)
	const { rerender } = render(avatar('first.png'))
	expect(screen.getByText('M')).toBeTruthy()
	expect(change).toHaveBeenLastCalledWith('loading')
	rerender(avatar('second.png'))
	fireEvent.load(images[0]!)
	expect(screen.queryByRole('img')).toBeNull()
	fireEvent.load(images[1]!)
	expect(change).toHaveBeenLastCalledWith('loaded')
	expect(screen.getByRole('img').getAttribute('src')).toBe('second.png')
	expect(screen.queryByText('M')).toBeNull()
	rerender(avatar('third.png'))
	fireEvent.error(images[2]!)
	expect(change).toHaveBeenLastCalledWith('error')
	expect(screen.getByText('M')).toBeTruthy()
})

it('delays a fallback and renders the supplied child', () => {
	vi.useFakeTimers()
	try {
		render(
			<Avatar.Root>
				<Avatar.Fallback delayMs={100} asChild>
					<b>M</b>
				</Avatar.Fallback>
			</Avatar.Root>,
		)
		expect(screen.queryByText('M')).toBeNull()
		act(() => {
			vi.advanceTimersByTime(100)
		})
		expect(screen.getByText('M').dataset.slot).toBe('avatar-fallback')
	} finally {
		vi.useRealTimers()
	}
})
