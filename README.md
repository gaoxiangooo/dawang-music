# 大王的音乐站

个人自用音乐搜索与播放页面。

## 当前功能

- 单页音乐搜索与播放，支持五个音源并行搜索、收藏、最近播放、播放模式和下载入口；搜索结果跨音源去重，腾讯分页有最大请求量限制。
- 当前代码接入五个搜索服务：酷我（oiapi.net）、落月/腾讯音乐（vkeys.cn）、QQ（tang.api.s01s.cn）、千千（music.91q.com）和 JOOX（apicx.asia）。第三方服务由各自提供方维护，可用性、接口格式和访问策略可能变化。
- 收藏数据可通过 JSON 导出/导入，并可使用 GitHub 或 NAS 文件进行同步。
- `playlists.json` 使用 `favorites`、`playlists`、`deletedPlaylists`、`deletedFavorites` 等字段保存同步数据。当前页面的主要管理界面仍以收藏列表为主；保留歌单数据不代表页面已经提供完整的歌单编辑功能。

## 同步与数据安全

- GitHub/NAS 拉取会在覆盖本机数据前提示确认，并先在浏览器 `localStorage` 创建本地备份；备份最多保留最近 5 份。清理浏览器站点数据前，请先导出 JSON。
- GitHub 推送会先读取远端文件并保留歌单、删除标记及其他已有字段，再更新收藏数据。推送仍依赖 GitHub Contents API 的文件 SHA；发生并发修改或权限错误时应停止并重新读取，不要反复覆盖。
- GitHub 同步令牌优先保存在当前浏览器会话的 `sessionStorage`；旧版 `localStorage` 令牌会在首次同步时迁移并清除旧存储。建议使用仅授权本仓库、仅授予 `Contents: Read and write` 的 Fine-grained Personal Access Token，并设置有效期。任何能在本网站同源环境执行的脚本都可能读取浏览器会话中的令牌。
- JOOX 请求参数中包含前端可见的访问 token。该值已在公开仓库历史中出现，必须视为已公开；如果它是私密凭证，应在服务提供方处轮换。静态前端无法保密第三方凭证，彻底整改需要部署带服务端密钥的代理（例如 Cloudflare Worker）并将凭证配置为服务端 Secret。当前仓库尚未绑定该代理，因此本项仍是待部署的安全事项。
- 仓库为公开仓库，`playlists.json` 的收藏与歌单数据可被任何人读取。不要同步不希望公开的数据。


## 搜索与播放可靠性

- 搜索请求使用统一超时处理；单个音源失败不会阻断其他音源。
- 腾讯搜索最多请求 30 页，并限制最多收集 500 条结果；跨音源按规范化后的歌曲名和歌手去重。
- 收藏歌曲播放时并行获取候选播放地址，优先尝试无损候选，播放失败后依次尝试备用音源。
- 播放按钮状态由 audio 元素的播放、暂停、错误事件同步。最近播放记录仅保存在当前浏览器，最多保留 50 首，不会自动上传到 GitHub/NAS。
- 页面适配动态视口和 iPhone 安全区域；触控按钮设置了基本触控尺寸。
- 提供 Web App Manifest、SVG 图标和 Service Worker，可在支持的 HTTPS 静态托管环境安装，并缓存页面外壳供离线打开。离线状态下音乐搜索、播放地址获取和音频播放仍需要网络；本功能不缓存音频文件。
- CI 只检查静态约束和脚本语法，不代替实际音源播放测试或 iOS 主屏幕安装验证。

## 项目结构

- 页面结构与交互逻辑位于 `index.html`，样式独立维护在 `styles.css`；PWA 文件为 `manifest.webmanifest`、`sw.js` 和 `icon.svg`。

## 开发检查

GitHub Actions 会检查内联 JavaScript 语法、静态 HTML ID、关键播放器/搜索约束，以及同步数据 JSON 的基本结构。CI 通过只表示这些自动化检查通过，不等于已完成真实音源、移动端 Safari 或后台播放的端到端测试。

## 来源与许可

- 接口逻辑借鉴 [CharlesPikachu/musicsquare](https://github.com/CharlesPikachu/musicsquare)。请同时遵守该项目的 Apache License 2.0；本仓库附带相应 LICENSE 文件。
- 页面布局与交互为本项目实现。第三方音乐服务及其数据、商标和内容分别受其服务条款及权利人规则约束。
