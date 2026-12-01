/**
 * 腾讯云开发者社区适配器
 * https://cloud.tencent.com/developer/article/write-new
 *
 * 接口契约（浏览器登录态，复用网页接口，非官方投稿 API）：
 * - 登录检测：POST /developer/api/user/session（空 body）；失败回退 GET /developer/creator HTML
 * - 外链图：POST /developer/api/tools/save-http-image
 * - 草稿：POST /developer/api/article/addArticleDraft（Markdown 用社区标记包裹）
 *
 * 说明：
 * - Service Worker fetch 常丢 SameSite Cookie，因此用 cookies.get 收集登录相关 Cookie，
 *   经 DNR headerRules 注入到 API 请求（与抖音适配器同构）。
 * - 社区 CDN 图片（qcloudimg / myqcloud）为已托管地址，跳过二次转存。
 * - 本地 data/blob 图片不上传，正文剥离，避免 base64 撑爆请求体；由用户在编辑器补图。
 * - 本适配器只保存草稿，不直接发布。
 */
import { CodeAdapter } from '../code-adapter'
import type { AuthResult, SyncResult, PlatformMeta, HeaderRule } from '../../types'
import type { Article, PublishOptions } from '../types'

const BASE = 'https://cloud.tencent.com'
const API = `${BASE}/developer/api`
const SESSION_URL = `${API}/user/session`
const WRITE_NEW_URL = `${BASE}/developer/article/write-new`
const CREATOR_URL = `${BASE}/developer/creator`
const AUTH_REFERER = `${BASE}/developer/`

const COOKIE_DOMAINS = ['cloud.tencent.com', 'tencent.com']
const COOKIE_NAME_ALLOW =
  /^(qcommunity_|qcloud_|qcmain|uin|skey|tinyid|loginType|refreshSession|ewpUid|intl|lastLoginIdentity|nick)/i
const SKIP_IMAGE_HOSTS = [
  'developer.qcloudimg.com',
  'ask.qcloudimg.com',
  'qcloudimg.com',
  'myqcloud.com',
]
const PLAIN_MAX = 4000
const PAYLOAD_MAX = 900_000

function stripDataImages(markdown: string): string {
  return (markdown || '')
    .replace(/!\[[^\]]*\]\(data:[^)]+\)/gi, '')
    .replace(/<[^>]*\bsrc=["']data:[^"']+["'][^>]*>/gi, '')
}

function buildPlainText(markdown: string): string {
  return (markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/[*_~]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * 用官方编辑器约定的社区标记包裹 Markdown 内容。
 * 站点以 /<!--markdown-->\n([\s\S]*?)\n<!--\/markdown-->/ 识别 Markdown 草稿，
 * 服务端据此记录 contentType=markdown：打开草稿直接进入 Markdown 编辑器，
 * 且优先于账号的编辑器偏好（editMode），不会落入富文本模式显示成纯文本。
 */
function wrapMarkdownContent(markdown: string): string {
  return `<!--markdown-->\n${markdown}\n<!--/markdown-->`
}

function authFromSessionJson(raw: unknown): AuthResult | null {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as Record<string, unknown>
  const code = data.code ?? data.retcode ?? data.retCode ?? data.status
  if (typeof code === 'number' && code !== 0) return null
  if (typeof code === 'string' && code !== '0' && code.toLowerCase() !== 'ok') return null
  const nested =
    (data.data && typeof data.data === 'object' ? (data.data as Record<string, unknown>) : null) ||
    (data.result && typeof data.result === 'object' ? (data.result as Record<string, unknown>) : null) ||
    (data.user && typeof data.user === 'object' ? (data.user as Record<string, unknown>) : null) ||
    data
  const isLogin = nested.isLogin ?? nested.login ?? nested.is_login ?? data.isLogin
  if (isLogin === false || isLogin === 0 || isLogin === 'false') return null
  const userId = String(
    nested.userId ?? nested.user_id ?? nested.uid ?? nested.id ?? nested.UserId ?? ''
  ).trim()
  const username = String(
    nested.nickName ?? nested.nickname ?? nested.nick ?? nested.userName ?? nested.name ?? nested.displayName ?? ''
  ).trim()
  const avatar = String(nested.avatarUrl ?? nested.avatar ?? nested.headUrl ?? '').trim()
  if (!userId && !username) {
    if (code === 0 || code === '0' || nested.session || nested.token) {
      return { isAuthenticated: true, username: '' }
    }
    return null
  }
  return {
    isAuthenticated: true,
    userId: userId || undefined,
    username: username || undefined,
    avatar: avatar || undefined,
  }
}

function authFromCreatorHtml(html: string, finalUrl: string): AuthResult | null {
  if (!finalUrl.includes('/creator')) return null
  if (
    html.includes('登录/注册') ||
    html.includes('"isLogin":false') ||
    html.includes('"login":false')
  ) {
    return null
  }
  let nickname = ''
  const patterns = [
    /"userInfo"\s*:\s*\{[^}]*"nickname"\s*:\s*"([^"]+)"[^}]*\}/,
    /"creatorInfo"\s*:\s*\{[^}]*"nickname"\s*:\s*"([^"]+)"[^}]*\}/,
    /"currentUser"\s*:\s*\{[^}]*"nickname"\s*:\s*"([^"]+)"[^}]*\}/,
  ]
  for (const re of patterns) {
    const m = html.match(re)
    if (m?.[1]) {
      nickname = m[1]
      break
    }
  }
  if (!nickname) return null
  return { isAuthenticated: true, username: nickname }
}

export class TencentCloudAdapter extends CodeAdapter {
  readonly meta: PlatformMeta = {
    id: 'tencentcloud',
    name: '腾讯云开发者社区',
    icon: `${BASE}/favicon.ico`,
    homepage: WRITE_NEW_URL,
    capabilities: ['article', 'draft', 'image_upload'],
  }
  readonly preprocessConfig = { outputFormat: 'markdown' as const }

  private async collectCookieHeader(): Promise<string> {
    const map = new Map<string, string>()
    for (const domain of COOKIE_DOMAINS) {
      try {
        const list = await this.runtime.cookies.get(domain)
        for (const c of list) {
          if (!c.name || map.has(c.name)) continue
          if (!COOKIE_NAME_ALLOW.test(c.name)) continue
          map.set(c.name, c.value)
        }
      } catch {
        // 域取不到时忽略，继续尝试其它域
      }
    }
    return [...map.entries()].map(([k, v]) => `${k}=${v}`).join('; ')
  }

  private sessionRules(cookieHeader: string): HeaderRule[] {
    const headers: Record<string, string> = {
      Origin: BASE,
      Referer: AUTH_REFERER,
    }
    if (cookieHeader) headers.Cookie = cookieHeader
    return [
      {
        urlFilter: '*://cloud.tencent.com/developer/*',
        headers,
        resourceTypes: ['xmlhttprequest', 'other'],
      },
      {
        urlFilter: '*://*.myqcloud.com/*',
        headers: { Origin: BASE, Referer: WRITE_NEW_URL },
        resourceTypes: ['xmlhttprequest', 'other'],
      },
    ]
  }

  async checkAuth(): Promise<AuthResult> {
    const cookieHeader = await this.collectCookieHeader()
    try {
      const viaSession = await this.detectViaSession(cookieHeader)
      if (viaSession) return viaSession
    } catch {
      // 落到 creator HTML 回退
    }
    try {
      const viaCreator = await this.detectViaCreator(cookieHeader)
      if (viaCreator) return viaCreator
    } catch {
      // 落到未登录
    }
    if (cookieHeader.includes('qcommunity_session=')) {
      return {
        isAuthenticated: false,
        error: '会话 Cookie 存在但未识别；请打开 https://cloud.tencent.com/developer/creator 后重新检测',
      }
    }
    return {
      isAuthenticated: false,
      error: '未登录腾讯云开发者社区，请先打开并登录 https://cloud.tencent.com/developer/creator',
    }
  }

  private async detectViaSession(cookieHeader: string): Promise<AuthResult | null> {
    return this.withHeaderRules(this.sessionRules(cookieHeader), async () => {
      const response = await this.runtime.fetch(SESSION_URL, {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: '*/*', 'Content-Type': 'application/json' },
        body: '',
      })
      const text = await response.text()
      try {
        return authFromSessionJson(JSON.parse(text))
      } catch {
        return null
      }
    })
  }

  private async detectViaCreator(cookieHeader: string): Promise<AuthResult | null> {
    return this.withHeaderRules(this.sessionRules(cookieHeader), async () => {
      const response = await this.runtime.fetch(CREATOR_URL, {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          Referer: AUTH_REFERER,
        },
        redirect: 'follow',
      })
      return authFromCreatorHtml(await response.text(), response.url || CREATOR_URL)
    })
  }

  async publish(article: Article, _options?: PublishOptions): Promise<SyncResult> {
    const cookieHeader = await this.collectCookieHeader()
    return this.withHeaderRules(this.sessionRules(cookieHeader), async () => {
      const authed =
        (await this.detectViaSession(cookieHeader)) || (await this.detectViaCreator(cookieHeader))
      if (!authed) throw new Error('请先登录腾讯云开发者社区')

      let markdown = stripDataImages((article.markdown || '').trim())
      if (!markdown) throw new Error('文章内容为空（未得到 Markdown），请重试同步')
      if (/(^|\n)\s*>/.test(markdown)) markdown = markdown.replace(/\s*$/, '\n\n')

      // 外链图转存；社区 CDN 图片跳过；失败保留原链，不让整篇失败。
      markdown = await this.processImages(
        markdown,
        async (src) => {
          try {
            return { url: await this.uploadImageByUrl(src) }
          } catch {
            return { url: src }
          }
        },
        { skipPatterns: SKIP_IMAGE_HOSTS }
      )

      const plainFull = buildPlainText(markdown)
      let plain = plainFull.slice(0, PLAIN_MAX)
      const cover =
        article.cover && article.cover !== 'auto' && article.cover !== 'none' ? article.cover : ''
      const tags = article.tags ?? []
      const tagIds = tags.filter((t) => /^\d+$/.test(t)).map(Number)
      const longtailTag = tags.filter((t) => !/^\d+$/.test(t))
      const summary = article.summary ?? plainFull.slice(0, 120)

      const body: Record<string, unknown> = {
        articleId: 0,
        title: article.title,
        content: wrapMarkdownContent(markdown),
        plain,
        sourceType: 0,
        classifyIds: [],
        tagIds,
        longtailTag,
        columnIds: [],
        openComment: 1,
        closeTextLink: 0,
        userSummary: article.summary ?? '',
        pic: cover,
        sourceDetail: {},
        zoneName: '',
        summary,
      }

      let size = JSON.stringify(body).length
      if (size > PAYLOAD_MAX && plain.length > 120) {
        plain = plainFull.slice(0, 120)
        body.plain = plain
        size = JSON.stringify(body).length
      }
      if (size > PAYLOAD_MAX) {
        throw new Error(`草稿过大（约 ${Math.round(size / 1024)} KB），请减少正文或图片后重试`)
      }

      const result = await this.postApi<{ draftId?: number }>('/article/addArticleDraft', body)
      const draftId = String(result?.draftId ?? '')
      if (!/^[1-9]\d*$/.test(draftId)) throw new Error('保存草稿失败：未返回有效 draftId')
      return this.createResult(true, {
        postId: draftId,
        postUrl: `${WRITE_NEW_URL}?draftId=${draftId}`,
        draftOnly: true,
      })
    })
  }

  protected async uploadImageByUrl(src: string): Promise<string> {
    if (SKIP_IMAGE_HOSTS.some((h) => src.includes(h))) return src
    if (src.startsWith('data:') || src.startsWith('blob:')) {
      throw new Error('腾讯云社区暂不支持本地图片，请改用外链或同步后手工补图')
    }
    if (/^https?:\/\//i.test(src)) {
      const data = await this.postApi<{ url?: string }>('/tools/save-http-image', { url: src })
      if (!data?.url) throw new Error('外链图片转存失败')
      return data.url
    }
    throw new Error(`不支持的图片地址: ${src.slice(0, 80)}`)
  }

  private async postApi<T>(path: string, data: Record<string, unknown>): Promise<T> {
    const url = `${API}${path.startsWith('/') ? path : `/${path}`}`
    const response = await this.runtime.fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    const text = await response.text()
    let json: T & { msg?: string; message?: string; code?: number }
    try {
      json = JSON.parse(text) as T & { msg?: string; message?: string; code?: number }
    } catch {
      if (response.status === 413) {
        const kb = Math.round(JSON.stringify(data).length / 1024)
        throw new Error(`草稿过大（HTTP 413，约 ${kb} KB），请减少正文或图片后重试`)
      }
      throw new Error(`接口返回非 JSON: HTTP ${response.status}`)
    }
    if (!response.ok) {
      if (response.status === 401 || json.code === 401) {
        throw new Error(json.msg || '你还未登录，请先登录腾讯云开发者社区')
      }
      if (response.status === 413) {
        const kb = Math.round(JSON.stringify(data).length / 1024)
        throw new Error(`草稿过大（HTTP 413，约 ${kb} KB），请减少正文或图片后重试`)
      }
      throw new Error(json.msg || json.message || `请求失败 HTTP ${response.status}`)
    }
    if (json.msg && (json.code === 400 || json.code === 51 || json.code === 5000001)) {
      throw new Error(json.msg)
    }
    return json
  }
}
