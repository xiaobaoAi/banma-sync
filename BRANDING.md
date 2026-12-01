# 斑马速客同步助手 · 源码（GPL-3.0）

基于上游 Wechatsync v2（https://github.com/wechatsync/Wechatsync），原作者 fun。
本修改版由中科云创 / 销豹维护。改动限于两类：品牌化与入口替换（名称、图标、仓库/官网/反馈/更新日志地址、API 白名单、版本检查源），以及平台清单对齐（新增阿里云开发者社区、腾讯云开发者社区适配器，将上游笼统的 Markdown 压缩包拆为 Hexo / Hugo 两个独立文件包适配器）；其余同步逻辑沿用上游，逐行差异见 BRANDING.patch。

修改明细见 BRANDING.patch；对应发布包：https://sync.zhongke.co/downloads/banma-sync-extension-2.0.9.9.zip
对应源码即本仓库（v2.0.9.9）；随发布包另附一份源码压缩包，两者内容一致。
本项目仓库：https://github.com/xiaobaoAi/banma-sync
