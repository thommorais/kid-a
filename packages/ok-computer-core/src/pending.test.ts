import type { UIMessage } from 'ai'
import { describe, expect, it } from 'vitest'
import { isReplyPending } from './index.js'

const user: UIMessage = { id: 'u', role: 'user', parts: [{ type: 'text', text: 'Hi' }] }
const reply = (...parts: UIMessage['parts']): UIMessage[] => [user, { id: 'a', role: 'assistant', parts }]
const streaming = (messages: UIMessage[]) => isReplyPending({ status: 'streaming', messages })

describe('isReplyPending', () => {
	it('is true from the send, also when the last message is an earlier reply', () => {
		expect(isReplyPending({ status: 'submitted', messages: [user] })).toBe(true)
		expect(isReplyPending({ status: 'submitted', messages: reply({ type: 'text', text: 'Done' }) })).toBe(true)
	})

	it('is false when no reply is on its way', () => {
		expect(isReplyPending({ status: 'ready', messages: [user] })).toBe(false)
		expect(isReplyPending({ status: 'error', messages: [user] })).toBe(false)
	})

	it('stays true while the stream has nothing to show', () => {
		expect(streaming([user])).toBe(true)
		expect(streaming(reply())).toBe(true)
		expect(streaming(reply({ type: 'step-start' }, { type: 'text', text: '' }))).toBe(true)
		expect(streaming(reply({ type: 'step-start' }, { type: 'reasoning', text: '' }))).toBe(true)
	})

	it('ends with the first visible part', () => {
		expect(streaming(reply({ type: 'reasoning', text: 'Hm' }))).toBe(false)
		expect(streaming(reply({ type: 'source-url', sourceId: 's', url: 'https://example.org' }))).toBe(false)
	})

	it('looks only at the current step', () => {
		const first: UIMessage['parts'] = [
			{ type: 'step-start' },
			{ type: 'text', text: 'Reading' },
			{ type: 'step-start' },
		]
		expect(streaming(reply(...first))).toBe(true)
		expect(streaming(reply(...first, { type: 'text', text: 'Done' }))).toBe(false)
	})
})
