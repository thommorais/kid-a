'use client'

import * as Native from './lib/dialog'
import { createDialogContent, type ModalContentPart } from './lib/modal-content'
import { Actions } from './lib/modal-parts'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root = (props: Native.RootProps): import('react').JSX.Element => <Native.Root {...props} alert />
const Trigger: typeof Native.Trigger = Native.Trigger
const Cancel: typeof Native.Cancel = Native.Cancel
const Action: typeof Native.Close = Native.Close

const Content: ModalContentPart<typeof Native> = createDialogContent('alert-dialog')
const Title: Styled<typeof Native.Title> = part(Native.Title, 'alert-dialog-title')
const Description: Styled<typeof Native.Description> = part(Native.Description, 'alert-dialog-description')

export { Root, Trigger, Content, Title, Description, Actions, Cancel, Action }
