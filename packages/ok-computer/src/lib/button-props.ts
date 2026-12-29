import type { ComponentPropsWithRef } from 'react'

/** A button whose type and click belong to the part. */
type ActionProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'onClick'>

export type { ActionProps }
