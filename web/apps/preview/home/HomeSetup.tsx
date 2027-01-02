import { useEffect, useRef, useState } from 'react'
import { ArrowUpRightIcon, CheckIcon, Square2StackIcon } from '@heroicons/react/24/outline'
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@zoowork/design-system'
import { useChatCopy } from '../chat-ui/shared'
import { previewAsset } from '../preview-assets'
import { repository } from './links'
import './home-setup.css'

const install = 'npm install @zoowork/design-system @zoowork/chat-ui'
const styles = `@import 'tailwindcss';
@import '@zoowork/design-system/tailwind.css';
@import '@zoowork/design-system/brand.css';
@import '@zoowork/chat-ui/tailwind.css';`

// Highlight just the literals and keywords in the two fixed examples. Copy
// always uses the unformatted string, including the original line breaks.
function highlight(code: string) {
  return code.split(/('[^']*'|@import|\b(?:import|from|export|function|const|return)\b)/g)
    .map((part, index) => index % 2 === 0 ? part :
      <span key={index} className={part.startsWith("'") ? 'setup-literal' : 'setup-keyword'}>{part}</span>)
}

function CopyCode({ code, label, command = false }: { code: string; label: string; command?: boolean }) {
  const { c } = useChatCopy()
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setStatus('copied') } catch { setStatus('failed') }
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 3000)
  }
  return <div className={command ? 'setup-command' : 'setup-example'}>
    <div className="setup-code-heading">
      <span>{label}</span>
      <span role="status">{status === 'copied' ? c('Copied', '已复制') : status === 'failed' ? c('Select and copy', '请手动复制') : ''}</span>
      <Button variant="ghost" size="icon-sm" aria-label={c(`Copy ${label}`, `复制 ${label}`)} onClick={() => void copy()}>
        {status === 'copied' ? <CheckIcon /> : <Square2StackIcon />}
      </Button>
    </div>
    <pre tabIndex={0} aria-label={label}><code>{command ? code : highlight(code)}</code></pre>
  </div>
}

export function HomeSetup() {
  const { c } = useChatCopy()
  const example = `'use client'

import { useState } from 'react'
import { Button } from '@zoowork/design-system'

export function MyTool() {
  const [count, setCount] = useState(0)
  return (
    <Button onClick={() => setCount(count + 1)}>
      ${c('Tasks created', '已创建任务')} · {count}
    </Button>
  )
}`
  return <section className="home-start" id="get-started" aria-labelledby="home-start-title">
    <div className="setup-body">
      <div className="setup-intro">
        <h2 id="home-start-title">{c('Get started', '接入指南')}</h2>
        <p>{c('Add ZooWorkDesign components and Chat UI to your React project.', '把 ZooWorkDesign 组件和 Chat UI 接入你的 React 项目。')}</p>
        <a href={`${repository}/blob/main/docs/CONSUMING.md`} target="_blank" rel="noopener noreferrer">
          {c('Read the integration guide', '阅读完整接入指南')}<ArrowUpRightIcon />
        </a>
        <img src={previewAsset('assets/home/room-for-you-loops.jpg')} loading="lazy" decoding="async"
          width="1920" height="1080" alt="" className="setup-art" />
      </div>
      <div className="setup-code">
        <CopyCode label={c('Install from npm', 'npm 安装')} code={install} command />
        <Tabs defaultValue="react">
          <TabsList variant="line" aria-label={c('Integration examples', '接入示例')}>
            <TabsTrigger value="react">React</TabsTrigger>
            <TabsTrigger value="css">CSS</TabsTrigger>
          </TabsList>
          <TabsContent value="react">
            <CopyCode label="MyTool.tsx" code={example} />
            <p>{c('Chat UI requires matching React and React DOM versions (19.2.7 or later in the 19.x series).', '使用 Chat UI 时，React 和 React DOM 需采用相同的 19.x 版本，且至少为 19.2.7。')}</p>
          </TabsContent>
          <TabsContent value="css">
            <CopyCode label="globals.css" code={styles} />
            <p>{c('Configure the Tailwind CSS 4 plugin for Vite or PostCSS. Set data-brand-theme="paper-focus" on the html element.', '配置 Tailwind CSS 4 的 Vite 或 PostCSS 插件，并在 html 元素上设置 data-brand-theme="paper-focus"。')}</p>
          </TabsContent>
        </Tabs>
      </div>
      <div className="setup-links">
        <span>React 19 / Tailwind CSS 4 / Apache 2.0</span>
        <a href="https://www.npmjs.com/package/@zoowork/design-system" target="_blank" rel="noopener noreferrer">@zoowork/design-system<ArrowUpRightIcon /></a>
        <a href="https://www.npmjs.com/package/@zoowork/chat-ui" target="_blank" rel="noopener noreferrer">@zoowork/chat-ui<ArrowUpRightIcon /></a>
      </div>
    </div>
  </section>
}
