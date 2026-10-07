'use client'

import * as RadixDialog from '@radix-ui/react-dialog'
import { createModalContent, type ModalContentPart } from './lib/modal-content'
import { Actions, Body } from './lib/modal-parts'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof RadixDialog.Root = RadixDialog.Root
const Trigger: typeof RadixDialog.Trigger = RadixDialog.Trigger
const Close: typeof RadixDialog.Close = RadixDialog.Close

const Content: ModalContentPart<typeof RadixDialog> = createModalContent(RadixDialog, 'dialog')
const Title: Styled<typeof RadixDialog.Title> = part(RadixDialog.Title, 'dialog-title')
const Description: Styled<typeof RadixDialog.Description> = part(RadixDialog.Description, 'dialog-description')

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
