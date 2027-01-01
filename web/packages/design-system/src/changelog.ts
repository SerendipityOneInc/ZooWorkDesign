export { DESIGN_SYSTEM_VERSION } from './version'

export type ChangelogCategory = 'added' | 'changed' | 'removed' | 'fixed' | 'deprecated'

export interface ChangelogLink {
  label: string
  href: string
}

export interface ChangelogEntry {
  version: string
  date: string
  pr: ChangelogLink | null
  revision: ChangelogLink | null
  changes: Partial<Record<ChangelogCategory, readonly string[]>>
}

export const CHANGELOG_ENTRIES: readonly ChangelogEntry[] = [
  {
    version: 'Unreleased',
    date: '2027-01-01',
    pr: null,
    revision: null,
    changes: {
      changed: [
        '首页新增全屏短片和三段随滚动播放的分镜，点击画面即可暂停。重新排版组件入口、对话演示、设计资源和页脚，在接入指南中集中展示安装命令和代码示例',
      ],
    },
  },
  {
    version: '3.0.110',
    date: '2026-12-17',
    pr: null,
    revision: {
      label: 'GitHub Release',
      href: 'https://github.com/SerendipityOneInc/ZooWorkDesign/releases/tag/v3.0.110',
    },
    changes: {
      added: [
        '基础组件 3.0.110 与 Chat UI 1.0.49 已配套发布，可通过 npm 一起安装',
        'Chat UI 包内补齐完整会话接入说明，并增加真实安装包的会话与选择器验收',
        '开放 ZooWorkDesign 基础组件与 Chat UI 源码，采用独立公开包名',
        '新增面向工具和 Agent 构建者的首页，提供可交互示例、接入说明与组件目录入口',
        '提供 20 个常用组件示例、主题指南与可交互组件组合',
        '提供 Apache 2.0 代码许可、第三方署名及范围明确的 CC BY 4.0 原创素材',
      ],
      changed: [
        '官网支持独立域名，正式版来自 main，每个 PR 使用独立预览链接',
        '官网和文档可直接打开 ZooWorkDesign 的 Figma Community 文件',
        '官网与接入文档改用正式 npm 安装，汇总发布入口并说明配套版本与 Figma 独立发布状态',
        'npm 包改用 Trusted Publishing 发布并附带 provenance 来源证明，可在 npm 页面核对每个版本对应的源码提交与构建流程',
        '公开 npm 包名改为 @zoowork/design-system 与 @zoowork/chat-ui（发布到公开组织 zoowork）；基础包版本延续此前私有包的编号，从 3.0.61 之后继续递增',
        '账户与提及演示改用虚构身份，公开说明保留通用接入与发布信息',
        '补齐官网 Figma 资源与接入文档入口，统一预览和自动发布交接说明',
        '精简稳定版 Chat 的重复状态标识与验收说明，统一目录和首页表达',
        'Chat UI 1.0 已稳定发布，预览版本保留提示',
        '公开包与预览使用同次构建版本，安装无需组织权限',
      ],
      fixed: [
        '从首页浏览组件时，默认打开组件目录顶部的介绍',
        '修复窄屏目录、连接卡片与 Chat 提示条溢出，并在官网页面之间保留主题选择',
        '更新记录只显示已有的 PR 和发布链接',
        '修复模型说明退场期间第一次 Esc 无法关闭选择器的问题',
        '修复 Chat UI 上传中发送、禁用附件后仍能粘贴或拖入文件、只读状态下仍能编辑的问题',
        '修复 Safari 下首页移动导航的 Esc 关闭与焦点返回',
      ],
    },
  },
]
