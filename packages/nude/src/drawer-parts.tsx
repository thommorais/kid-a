'use client'

import { Drawer as Vaul } from 'vaul'
import { createModalContent, type ModalContentPart } from './lib/modal-content'
import { Actions, Body } from './lib/modal-parts'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: typeof Vaul.Root = Vaul.Root
const Trigger: typeof Vaul.Trigger = Vaul.Trigger
const Close: typeof Vaul.Close = Vaul.Close

const Content: ModalContentPart<typeof Vaul> = createModalContent(Vaul, 'drawer')
const Title: Styled<typeof Vaul.Title> = part(Vaul.Title, 'drawer-title')
const Description: Styled<typeof Vaul.Description> = part(Vaul.Description, 'drawer-description')

export { Root, Trigger, Close, Content, Title, Description, Body, Actions }
