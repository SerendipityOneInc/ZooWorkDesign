'use client'

import { useRef, useState } from 'react'
import { Button } from '@zooclaw/zooworkdesign'
import {
  ChatComposer, ChatShell, ChatThread, ComposerEffortPanel, ModelPicker,
  type ChatUiAttachment, type ChatUiMessage, type ComposerEffortLevel,
} from '@zooclaw/zooworkdesign-chat'

const models = [
  { id: 'auto', label: 'Automatic', description: 'Host-selected model' },
  { id: 'reasoning', label: 'Reasoning model', description: 'Supports configurable thinking effort' },
]

/** Host-owned state using only installed public APIs. No workspace or preview imports. */
export function ChatSessionExample() {
  const sequence = useRef(0)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<ChatUiMessage[]>([])
  const [attachments, setAttachments] = useState<ChatUiAttachment[]>([])
  const [generating, setGenerating] = useState(false)
  const [readOnly, setReadOnly] = useState(false)
  const [attachDisabled, setAttachDisabled] = useState(false)
  const [model, setModel] = useState('auto')
  const [effort, setEffort] = useState<ComposerEffortLevel>('medium')
  const [saveFails, setSaveFails] = useState(false)
  const [saveAttempts, setSaveAttempts] = useState(0)
  const [saveResult, setSaveResult] = useState('none')

  function updateResponse(status: 'streaming' | 'complete' | 'error', content: string) {
    setMessages(current => current.map((message, index) => index === current.length - 1 && message.role === 'assistant'
      ? { ...message, status, content } : message))
    setGenerating(status === 'streaming')
  }

  return <section aria-label="Installed chat session" className="mx-auto max-w-3xl">
    <h2>Chat integration acceptance</h2>
    <p>Local simulated responses and uploads. Production hosts supply the same callbacks.</p>
    <div className="flex flex-wrap gap-2">
      <Button onClick={() => setReadOnly(value => !value)} aria-pressed={readOnly}>Read only</Button>
      <Button onClick={() => setAttachDisabled(value => !value)} aria-pressed={attachDisabled}>Disable attachments</Button>
      <Button onClick={() => setSaveFails(value => !value)} aria-pressed={saveFails}>Fail effort save</Button>
      <Button onClick={() => setAttachments(current => current.map(file => ({ ...file, status: 'ready' })))}>Complete upload</Button>
      <Button onClick={() => setAttachments(current => current.map(file => ({ ...file, status: 'error', canRetry: true })))}>Fail upload</Button>
      <Button disabled={!generating} onClick={() => updateResponse('streaming', 'Receiving the response…')}>Stream response</Button>
      <Button disabled={!generating} onClick={() => updateResponse('complete', 'Response complete.')}>Complete response</Button>
      <Button disabled={!generating} onClick={() => updateResponse('error', 'Connection lost. Retry the response.')}>Fail response</Button>
      <Button disabled={messages.at(-1)?.status !== 'error'} onClick={() => updateResponse('streaming', 'Retrying the response…')}>Retry response</Button>
    </div>
    <p data-testid="installed-chat-settings">{model} / {effort}</p>
    <p data-testid="installed-effort-save">{saveAttempts} / {saveResult}</p>
    <ChatShell className="h-[520px]" thread={<ChatThread messages={messages} isLoading={generating} />}
      composer={<ChatComposer value={draft} onChange={setDraft} inputAriaLabel="Session message"
        disabled={readOnly} attachDisabled={attachDisabled} acceptFileTypes="image/*,.pdf,text/plain"
        attachments={attachments} isGenerating={generating}
        submitDisabled={(!draft.trim() && !attachments.length) || attachments.some(file => file.status === 'error')}
        onAttachFiles={files => setAttachments(current => [...current, ...files.map(file => ({
          id: `file-${++sequence.current}`, name: file.name, size: file.size, status: 'uploading' as const,
        }))])}
        onRemoveAttachment={id => setAttachments(current => current.filter(file => file.id !== id))}
        onRetryAttachment={id => setAttachments(current => current.map(file => file.id === id ? { ...file, status: 'uploading' } : file))}
        onSubmit={({ value }) => {
          setMessages(current => [...current,
            { id: `user-${++sequence.current}`, role: 'user', content: value, attachments, status: 'complete' },
            { id: `assistant-${++sequence.current}`, role: 'assistant', content: 'Working…', status: 'streaming' },
          ])
          setDraft(''); setAttachments([]); setGenerating(true)
        }}
        onStop={() => updateResponse('complete', 'Response stopped.')}
        toolbarEndAction={<ModelPicker options={models} value={model} onValueChange={setModel} disabled={readOnly || generating}
          modelSettings={{ triggerLabel: 'Choose model', available: id => id === 'reasoning',
            render: (selected, onBack) => <ComposerEffortPanel model={selected} value={effort}
              levels={['low', 'medium', 'high']} onBack={onBack}
              onSave={async next => {
                setSaveAttempts(count => count + 1)
                if (saveFails) { setSaveResult('failed'); return false }
                setEffort(next)
                setSaveResult('saved')
                return true
              }} />,
          }} />}
      />} />
  </section>
}
