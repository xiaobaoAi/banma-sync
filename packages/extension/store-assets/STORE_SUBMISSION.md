# 斑马速客同步助手 · Chrome Web Store 提交文案

> 用途：开发者后台逐项复制填写。所有文案与扩展实际行为一致，可公开核实。
> 隐私政策地址：<https://sync.zhongke.co/privacy>
> 准备好后提交包：`banma-sync-extension-2.0.9.5.zip`（见 `web/downloads/`）

---

## 一、基础信息

| 字段 | 填写内容 |
|---|---|
| 名称 Name | 斑马速客同步助手 |
| 简短描述 Short description（≤132 字符） | 一键把文章同步到微信公众号、知乎、CSDN 等 34 个平台的草稿箱；默认存草稿，账号只留在你的浏览器。 |
| 类别 Category | Productivity（生产力） |
| 语言 Languages | 简体中文 |
| 隐私政策 URL | https://sync.zhongke.co/privacy |
| 官网 URL | https://sync.zhongke.co |
| 支持邮箱 | yun@zhongke.co |

### 详细说明 Detailed description（可直接粘贴）

```
斑马速客同步助手是一款帮助内容创作者把一篇文章分发到多个平台的浏览器扩展。

【它能做什么】
· 覆盖微信公众号、知乎、CSDN、掘金、B站、小红书、博客园、WordPress 等 34 个平台与自建站点
· 在浏览器里完成同步，无需向任何第三方提交平台账号密码
· 默认把文章存入各平台草稿箱，由你核对后再发布
· 逐平台记录同步结果，失败的可以单独重试
· 支持多用户、多设备，连接码互相隔离

【权限为什么需要】
扩展需要读取你已在目标平台登录的会话（cookies），才能在你主动发起同步时把文章写入草稿箱；需要访问目标平台网页与调整请求头，才能适配不同平台的草稿接口。所有登录态只留在你的浏览器，不上传服务器。

【隐私承诺】
· 连接码在服务端只保存不可逆的 SHA-256 哈希，不保存明文
· 文章正文与封面不落盘
· 不含第三方广告或统计 SDK
· 完整隐私政策：https://sync.zhongke.co/privacy

【使用方式】
1. 安装扩展，在扩展内复制连接码
2. 打开 sync.zhongke.co/console 填入连接码，粘贴标题与正文
3. 勾选目标平台，点击「发起同步」，到各平台草稿箱核对后发布
```

---

## 二、权限用途说明（Permission Justifications）

> 在后台「Privacy & permissions → Permission justifications」中逐条填写。
> 中文用于中国区展示，英文用于审核团队理解，内容一致。

### 1. `cookies`

**中文**：仅在你主动发起同步时，读取你已登录的微信公众号、知乎、CSDN 等目标平台的会话状态，用于把文章写入该平台草稿箱。Cookie 只在本机浏览器内使用，不会上传或存储到我们的服务器，不用于追踪。

**English**: Used only after the user explicitly starts a sync, to read the login session of the platforms the user selected, so the article can be saved to their draft box. Cookie values stay in the local browser and are never uploaded to our servers or used for tracking.

### 2. `http://*/*`, `https://*/*`

**中文**：只有在你勾选平台并点击「发起同步」后，扩展才会访问这些目标平台的网页，用于提交草稿。不会采集页面内容用于画像，也不记录你的浏览历史。

**English**: Target platform pages are accessed only after the user explicitly selects platforms and starts a sync, for the sole purpose of saving a draft. The extension does not collect page content for profiling and does not record browsing history.

### 3. `declarativeNetRequest`, `declarativeNetRequestWithHostAccess`

**中文**：各平台的草稿接口对请求头有不同要求，扩展内置少量规则用于适配这些请求，保证草稿能正常写入。规则完全内置于扩展，不会上传你的请求内容。

**English**: A small set of bundled rules adjusts request headers required by each supported platform's draft endpoint so drafts can be saved correctly. The rules are entirely local; no request content is uploaded.

### 4. `scripting`

**中文**：在你选定的平台页面注入扩展自带的同步脚本，完成草稿保存与结果回传。只注入随扩展分发的本地脚本，不加载任何远程代码。

**English**: Injects the extension's own bundled script into the selected platform page to save a draft and return the result. Only local scripts shipped with the extension are injected; no remote code is loaded.

### 5. `tabs`

**中文**：仅读取当前标签页的网址，用于判断当前页面是否属于支持的平台，从而在扩展里提供对应的同步入口。不上传网址，不收集浏览历史。

**English**: The active tab URL is read only to detect whether the current page is a supported platform and to offer the matching sync action. URLs are not uploaded and browsing history is not collected.

### 6. `storage`, `unlimitedStorage`

**中文**：在你的浏览器本地保存连接码、同步设置和连接状态，方便下次使用。这些数据只存在本机，不会同步到云端或服务器。

**English**: Stores the user's connection code, settings and sync status locally in the browser for reuse. These values never leave the device and are not synced to any cloud or server.

### 7. `downloads`

**中文**：仅当你选择 Hexo 或 Hugo 作为目标时，用于把本地生成的 Markdown 文件包保存到你的电脑。文件由浏览器生成，不经过我们的服务器。

**English**: Used only when the user selects Hexo or Hugo as a target, to save a locally generated Markdown bundle to the user's computer. Files are generated in the browser and never pass through our servers.

### 8. `alarms`

**中文**：用于定时检查扩展与本地桥接服务的连接状态，保证同步通道可用。只在本机执行，不传输任何数据。

**English**: Used to periodically check the local bridge connection status so the sync channel stays available. It runs entirely on the device and transmits no data.

### 9. `contextMenus`

**中文**：在浏览器右键菜单提供「同步到多平台」快捷入口，方便从当前文章页面直接发起同步。不收集任何数据。

**English**: Adds a right-click shortcut to start a multi-platform sync from the current article page. No data is collected.

### 10. `http://*/*`, `https://*/*` 中的全站访问（若后台单独列出 host permissions）

**中文**：这是为了支持 34 个不同域名的平台而必需的。实际访问范围限于用户在界面中勾选的平台，且只在用户点击同步后发生。我们不会访问其他网站，也不会把访问结果用于广告或分析。

**English**: Broad host access is required to support 33 different platform domains. In practice, only platforms explicitly selected by the user are accessed, and only after the user starts a sync. No other sites are visited and no data is used for advertising or analytics.

---

## 三、单一用途声明（Single Purpose）

**中文**：本扩展只有一个用途——把用户撰写的文章，在用户明确确认后，保存到其已登录的多个内容平台的草稿箱。所有权限都服务于这一用途，不用于任何其他目的。

**English**: This extension has a single purpose: saving an article written by the user to draft boxes on multiple content platforms where the user is already logged in, after explicit user confirmation. Every requested permission serves only this purpose and is not used for anything else.

---

## 四、商店素材对应

| 后台字段 | 文件 | 尺寸 |
|---|---|---|
| 图标 Icon | `store-icon-128.png` | 128×128 |
| 截图 1 | `store-screenshot-1.png` | 1280×800 |
| 截图 2 | `store-screenshot-2.png` | 1280×800 |
| 宣传图（可选） | `store-promo.png` | 1280×800 |

> 截图展示的是产品实际功能界面示意，未包含真实用户数据或平台账号信息。

---

## 五、审核风险点与应答口径

| 审核可能关注 | 应答 |
|---|---|
| 与上游 WechatSync 重复 | 本扩展由中科云创维护，使用自有连接码桥接、多用户多槽位隔离、自有官网与反馈服务；目标用户与发布主体不同，非同一开发者的重复提交。源码与改动按 GPL-3.0 公开：https://github.com/xiaobaoAi/banma-sync |
| 全站访问权限过宽 | 34 个平台分布在不同域名，无法逐个硬编码；实际访问限于用户勾选的平台且仅在用户发起同步后发生。 |
| 远程配置是否执行远程代码 | 扩展只从自有域名拉取一个静态 JSON（`{"banners":[]}`），不执行远程脚本；不含 `eval` 或远程代码加载。 |
| 默认直接发布 | 不存在。服务端拦截 `direct=true`，所有同步默认只存草稿，由用户人工核对后发布。 |
| 隐私政策 | 已提供可公开访问的 https://sync.zhongke.co/privacy ，逐条对应权限说明。 |
| 权限用途说明 | 见上文第二部分，后台逐条填写即可。 |

---

## 六、提交前核对清单

- [ ] 上传 `banma-sync-extension-2.0.9.5.zip`
- [ ] 填写隐私政策 URL
- [ ] 逐条填写 10 项权限用途说明
- [ ] 上传图标与两张截图
- [ ] 详细描述中不要出现「自动发布」「无人值守」等表述
- [ ] 确认无上游 GitHub / 官网 / 反馈链接残留（打包脚本已自动校验）
