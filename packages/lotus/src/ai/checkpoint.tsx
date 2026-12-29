import { Label, Restore, Root } from './checkpoint-parts'

const Checkpoint: {
	Root: typeof Root
	Label: typeof Label
	Restore: typeof Restore
} = { Root, Label, Restore }

export { Checkpoint }
export { useCheckpoint } from '@journ/ok-computer/checkpoint'
export type { CheckpointContextValue, CheckpointProps } from '@journ/ok-computer/checkpoint'
