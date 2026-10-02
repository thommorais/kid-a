import { Page } from '@journ/lotus/page'
import type { ReactNode } from 'react'

const Frame = ({ children }: { children: ReactNode }) => (
	<Page.Root className='flex flex-wrap content-start items-center gap-3 p-8'>{children}</Page.Root>
)

const Column = ({ children }: { children: ReactNode }) => (
	<Frame>
		<div className='flex w-full max-w-sm flex-col gap-4'>{children}</div>
	</Frame>
)

export { Column, Frame }
