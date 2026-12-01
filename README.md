# 斑马速客同步助手（Banma Sync）

多平台文章同步组件，基于上游开源项目 [Wechatsync](https://github.com/wechatsync/Wechatsync) v2.0.9（GPL-3.0）。

本仓库为该 GPL 项目的**修改版源码**，由**中科云创 / 销豹**维护。改动分两类，全部在 [BRANDING.patch](BRANDING.patch) 中逐行可查：

1. **品牌化与入口替换**：名称、图标、GitHub 地址、官网、反馈、更新日志、API 白名单、版本检查源；
2. **平台清单对齐**：新增阿里云开发者社区、腾讯云开发者社区适配器，把上游笼统的「Markdown 压缩包」拆为 Hexo / Hugo 两个独立文件包适配器（与官网 34 项平台口径一致）。

另有少量缺陷修复（不改变同步逻辑）：腾讯云社区草稿改为官方 `<!--markdown-->` 标记包裹，确保打开即进入 Markdown 编辑器；扩展默认连接地址改为云端 `wss://sync.zhongke.co/ws`，连接码自动注入。

其余同步逻辑沿用上游，未做改写。

- 品牌扩展下载：https://sync.zhongke.co/downloads/banma-sync-extension-2.0.9.9.zip
- **对应源码**：即本仓库（发布版 v2.0.9.9 的完整源码）
- 在线安装与说明：https://sync.zhongke.co/
- 问题反馈：https://sync.zhongke.co/feedback

## 合规声明

- 源码遵循 **GPL-3.0**，详见 [LICENSE](LICENSE)。
- 上游版权归原作者 fun / Wechatsync 所有，本修改版保留原作者署名并补充「销豹维护」。
- 完整修改明细见 [BRANDING.patch](BRANDING.patch) 与 [BRANDING.md](BRANDING.md)。

## 目录结构

- `packages/extension/` — 浏览器扩展源码（popup / background / content adapters）
- `packages/` — 上游配套 CLI / MCP 等源码（保留原样，属上游版权）
- `BRANDING.patch` — 品牌化改动完整 diff
- `BRANDING.md` — 修改版说明
- `LICENSE` — GPL-3.0 全文
