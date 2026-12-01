import { version } from '../../packages/chat-ui/package.json'

export const CHAT_UI_VERSION = version

/** Build maturity only; registry publication is recorded separately in the release. */
export function chatReleaseCopy(locale: string, buildVersion = CHAT_UI_VERSION) {
  const zh = locale === 'zh'
  if (/^\d+\.\d+\.\d+$/.test(buildVersion)) {
    return { stage: 'ready', label: zh ? '已就绪' : 'Ready', variant: 'secondary', note: zh
      ? '完整会话、输入框和交互状态已完成验收。业务接口、上传与持久化由接入方提供。'
      : 'Conversation, composer and interaction states have passed acceptance. Your app supplies APIs, uploads and persistence.' } as const
  }
  if (/-alpha(?:\.|$)/.test(buildVersion)) {
    return { stage: 'alpha', label: 'Alpha', variant: 'warning', note: zh
      ? '这是较早的 Alpha 构建；请按对应版本说明使用。'
      : 'This is an earlier Alpha build; follow its matching version guidance.' } as const
  }
  return { stage: 'preview', label: zh ? '预览版' : 'Preview', variant: 'outline', note: zh
    ? '这是候选构建，供合并前核对；正式版本以发布公告为准。'
    : 'This candidate build is for review before merging. Use the release announcement for published versions.' } as const
}
