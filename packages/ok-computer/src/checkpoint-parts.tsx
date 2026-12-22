'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import type { ComponentPropsWithRef, JSX } from 'react'
import type { ActionProps } from './lib/button-props'

type CheckpointContextValue = { state: { disabled: boolean }; actions: { restore: () => void } }
type RootProps = ComponentPropsWithRef<'div'> & { onRestore: () => void; disabled?: boolean }

const [CheckpointContext, useCheckpointContext] = createRequiredContext<CheckpointContextValue>('Checkpoint.Root')
const useCheckpoint: () => CheckpointContextValue = useCheckpointContext

const Root = ({ onRestore, disabled = false, ...props }: RootProps): JSX.Element => (
	<CheckpointContext value={{ state: { disabled }, actions: { restore: onRestore } }}>
		<div data-slot='checkpoint' {...props} />
	</CheckpointContext>
)

const Label: Styled<'span'> = part('span', 'checkpoint-label')

const Restore = ({ disabled, ...props }: ActionProps): JSX.Element => {
	const { state, actions } = useCheckpoint()
	return (
		<Button
			data-slot='checkpoint-restore'
			{...props}
			disabled={state.disabled || disabled}
			onClick={() => actions.restore()}
		/>
	)
}

export { Label, Restore, Root, useCheckpoint }
export type { CheckpointContextValue, RootProps }
