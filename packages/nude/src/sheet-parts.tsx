'use client'

import * as Native from './lib/dialog'
import type { ComponentPropsWithRef, JSX } from 'react'
import { Actions, Body, Close, Description, Root, Title, Trigger } from './dialog-parts'
import { createDialogContent, type ModalContentPart } from './lib/modal-content'

type Side = 'top' | 'right' | 'bottom' | 'left'

const SheetContent: ModalContentPart<typeof Native> = createDialogContent('sheet')

type ContentProps = ComponentPropsWithRef<typeof SheetContent> & { side?: Side }

/** A dialog attached to one edge. `data-side` tells the styles which one. */
const Content = ({ side = 'right', ...props }: ContentProps): JSX.Element => (
	<SheetContent data-side={side} {...props} />
)

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
export type { ContentProps as SheetContentProps, Side as SheetSide }
