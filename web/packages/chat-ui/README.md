# @zoowork/zooworkdesign-chat

**Ready · 1.0 稳定版源码**。Chat UI 的功能、真实安装包和设计呈现已完成验收，源码基线为 `1.0.0`。正式构建使用 `latest`；PR 候选使用 `preview`，不会占用稳定渠道。公开 npm 首发仍由发布负责人完成；当前可从源码打包接入，不把源码 Ready 等同于 npm 已发布。

ZooWork 聊天输入、Mention、消息、附件、活动状态、选择器和交互卡片。与设计系统共享基础组件，宿主注入业务数据和操作。

需要 React/React DOM >=19.2.7、Tailwind CSS 4 和 `@zoowork/zooworkdesign`。

```css
@import 'tailwindcss';
@import '@zoowork/zooworkdesign/tailwind.css';
@import '@zoowork/zooworkdesign-chat/tailwind.css';
```

通过 `ChatUiProvider` 注入翻译和渲染能力。`ChatComposer` 的 `onSubmit` 由宿主连接真实消息接口。

## 最小完整会话

下例直接使用包公共入口，可放进 React 客户端组件。点击「完成回复」模拟后端返回；实际应用将它替换为自己的请求/流式事件，并在 `onStop` 中取消请求。组件不包含模型服务或鉴权。

```tsx
'use client'

import { useRef, useState } from 'react'
import { ChatComposer, ChatShell, ChatThread, ChatUiProvider, type ChatUiMessage } from '@zoowork/zooworkdesign-chat'

export function Conversation() {
  const sequence = useRef(0)
  const [value, setValue] = useState('')
  const [messages, setMessages] = useState<ChatUiMessage[]>([])
  const [running, setRunning] = useState(false)

  function finish(content: string) {
    setMessages(items => items.map((item, index) => index === items.length - 1
      ? { ...item, content, status: 'complete' } : item))
    setRunning(false)
  }

  return <ChatUiProvider>
    <ChatShell
      header={<button disabled={!running} onClick={() => finish('回复已完成。')}>完成回复</button>}
      thread={<ChatThread messages={messages} isLoading={running} />}
      composer={<ChatComposer value={value} onChange={setValue}
        inputAriaLabel="消息" isGenerating={running}
        onSubmit={({ value: text }) => {
          setMessages(items => [...items,
            { id: `user-${++sequence.current}`, role: 'user', content: text, status: 'complete' },
            { id: `assistant-${++sequence.current}`, role: 'assistant', content: '正在处理…', status: 'streaming' },
          ])
          setValue('')
          setRunning(true)
        }}
        onStop={() => finish('已停止。')}
      />}
    />
  </ChatUiProvider>
}
```

## 交互与接入约定

| 场景 | 组件行为 / 宿主职责 |
| --- | --- |
| 发送 | `value` / `onChange` 由宿主控制；`onSubmit` 返回去掉首尾空白的 `value`，组件不自动清空草稿。Enter 发送，Shift+Enter 换行，中文输入法确认不发送。宿主在接收提交后及时置 `isGenerating`，并处理请求去重。 |
| 生成与停止 | `isGenerating` 禁止再次发送，保留下一条草稿；提供 `onStop` 后显示停止按钮。宿主负责中断请求、忽略迟到的响应、更新消息状态。 |
| 上传 | `isUploading` 或 `attachments` 中任一项为 `uploading` 时禁止发送及添加文件；行内 `uploading:` 占位由宿主用 `isUploading` 标记。状态为 `ready` 后恢复。上传、格式/大小校验、URL 生命周期均由宿主处理。 |
| 仅附件发送 | 默认无文字时禁发；宿主可用 `submitDisabled={false}` 允许纯附件消息，但不能绕过上传/生成/禁用限制。附件不在 `onSubmit` 的 payload 中，宿主从自身状态读取。 |
| 上传失败 | 用 `status: 'error'` 和 `onRetryAttachment` 展示失败/重试；宿主决定是否允许忽略失败附件发送正文，并用 `submitDisabled` 控制。 |
| 附件禁用 / 只读 | `attachDisabled` 同时限制文件选择、粘贴和拖放，仍可输入文字；`disabled` 关闭编辑、发送、附件移除/重试和清除引用，仍允许查看已有内容及停止生成。自行传入的工具栏节点需同步自己的 `disabled`。 |
| 消息与布局 | `ChatShell` 组合 header/thread/composer/aside；`ChatThread` 支持空状态、加载及自定义消息渲染。历史分页、自动滚动策略和重试请求由宿主实现。 |
| Mention | `renderEditor={props => <ChatMentionsInput {...props} ... />}` 接入，保留传入的禁用/提交/附件处理；宿主提供候选项、结构化 `MentionsValue` 及搜索/错误状态。 |
| 文本与主题 | 共享设计系统语义颜色；`labels` 覆盖输入框及消息文案，`ChatUiProvider` 提供翻译与 Markdown 渲染。无渲染器时使用默认文本呈现；第三方 Markdown 渲染器的链接和 HTML 安全由接入方负责。 |

## 模型与思考强度

`ModelPicker` 负责模型列表、搜索与展开。通过 `modelSettings` 将选择成功后的第二层面板设为 `ComposerEffortPanel`：

```tsx
<ModelPicker
  options={models}
  value={modelId}
  onValueChange={saveModel}
  modelSettings={{
    triggerLabel: '选择模型',
    available: id => Boolean(capabilities[id]?.levels.length),
    render: (model, onBack) => (
      <ComposerEffortPanel
        key={model.id}
        model={model}
        value={savedEfforts[model.id]}
        levels={capabilities[model.id].levels}
        onBack={onBack}
        onSave={level => saveEffort(model.id, level)}
        onSaveError={showError}
      />
    ),
  }}
/>
```

`models`、`capabilities` 和保存函数由项目提供。保存函数成功后更新传入值，失败返回 `false`；请求抛错也会回退并调用 `onSaveError`。不支持 effort 的自动模式应让 `available` 返回 `false`。`labels` 可覆盖思考强度的中英文文案，组件默认英文。

在 `ChatComposer.toolbarEndAction` 中放入这个选择器即可用于聊天工具栏。Max 效果与减少动态效果适配已包含在共享组件中，无需宿主复制样式。

单独使用滑块时，从 `@zoowork/zooworkdesign` 导入 `EffortSlider`，无需安装或渲染聊天面板。直接展示 `ComposerEffortPanel` 时可省略 `onBack` 并设 `autoFocus={false}`；点击打开的弹出面板仍可自动聚焦。

## 组件范围

- 输入与选择：`ChatComposer`、`RichTextInput`、`ChatMentionsInput`、`ComposerAddMenu`、`AgentPicker`、`ModelPicker`、`ComposerEffortPanel`、`SkillsSubMenu`、`SkillStoreDialog`。
- 消息与内容：`ChatMessage` / `UserMessage` / `AssistantMessage`、附件与音视频、工具执行分组、结构化回复卡片。
- 会话与状态：`ChatShell`、`ChatThread`、`ChatActivity`、加载/模型降级提示；任务起始页是可选组合。
- 支持 React Web；Vite 与 Next.js App Router 通过真实包测试。原生 iOS/macOS、模型 API、文件存储、持久化会话不包含在包中。所有组件的完整属性类型随 `dist/*.d.ts` 交付。

本 README 随安装包分发；完整源码见 [ZooWorkDesign](https://github.com/SerendipityOneInc/ZooWorkDesign)。首发前按 [源码打包接入指南](https://github.com/SerendipityOneInc/ZooWorkDesign/blob/main/docs/CONSUMING.md) 使用配套 tgz；公开 registry 版本与稳定渠道以正式 Release 为准。

## License and attribution

Original component code and CSS: [Apache-2.0](LICENSE). Third-party code and fonts retain their own terms; see [third-party notices](THIRD_PARTY_NOTICES.md) and [licensing scope](LICENSING.md). Visual assets and trademarks are excluded from the code license unless separately stated.
