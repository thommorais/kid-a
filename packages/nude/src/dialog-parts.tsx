'use client'

import * as Native from './lib/dialog'
import { createDialogContent, type ModalContentPart } from './lib/modal-content'
import { Actions, Body } from './lib/modal-parts'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof Native.Root = Native.Root
const Trigger: typeof Native.Trigger = Native.Trigger
const Close: typeof Native.Close = Native.Close

const Content: ModalContentPart<typeof Native> = createDialogContent('dialog')
const Title: Styled<typeof Native.Title> = part(Native.Title, 'dialog-title')
const Description: Styled<typeof Native.Description> = part(Native.Description, 'dialog-description')

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
