# 大王的音乐站

个人自用音乐搜索与播放页面。

## 当前功能

- 单页音乐搜索与播放，支持多音源并行搜索、收藏、播放模式和下载入口。
- 当前代码接入五个搜索服务：酷我（oiapi.net）、落月/腾讯音乐（vkeys.cn）、QQ（tang.api.s01s.cn）、千千（music.91q.com）和 JOOX（apicx.asia）。第三方服务由各自提供方维护，可用性、接口格式和访问策略可能变化。
- 收藏数据可通过 JSON 导出/导入，并可使用 GitHub 或 NAS 文件进行同步。
- `playlists.json` 使用 `favorites`、`playlists`、`deletedPlaylists`、`deletedFavorites` 等字段保存同步数据。当前页面的主要管理界面仍以收藏列表为主；保留歌单数据不代表页面已经提供完整的歌单编辑功能。

## 同步与数据安全

- GitHub/NAS 拉取会在覆盖本机数据前提示确认，并先在浏览器 `localStorage` 创建本地备份；备份最多保留最近 5 份。清理浏览器站点数据前，请先导出 JSON。
- GitHub 推送会先读取远端文件并保留歌单、删除标记及其他已有字段，再更新收藏数据。推送仍依赖 GitHub Contents API 的文件 SHA；发生并发修改或权限错误时应停止并重新读取，不要反复覆盖。
- GitHub 同步令牌保存在浏览器本地。建议使用仅授权本仓库、仅授予 `Contents: Read and write` 的 Fine-grained Personal Access Token，并设置有效期。任何能在本网站同源环境执行的脚本都可能读取浏览器存储中的令牌。
- JOOX 请求参数中包含前端可见的访问 token。公开仓库中的前端参数不能视为秘密；若该 token 属于私密凭证，应在服务提供方处轮换，并改用受控后端代理。仅把 token 移到另一个公开前端文件并不能保护它。
- 仓库为公开仓库，`playlists.json` 的收藏与歌单数据可被任何人读取。不要同步不希望公开的数据。

## 开发检查

GitHub Actions 会检查内联 JavaScript 语法、静态 HTML ID、关键播放器/搜索约束，以及同步数据 JSON 的基本结构。CI 通过只表示这些自动化检查通过，不等于已完成真实音源、移动端 Safari 或后台播放的端到端测试。

## 来源与许可

- 接口逻辑借鉴 [CharlesPikachu/musicsquare](https://github.com/CharlesPikachu/musicsquare)。请同时遵守该项目的 Apache License 2.0；本仓库附带相应 LICENSE 文件。
- 页面布局与交互为本项目实现。第三方音乐服务及其数据、商标和内容分别受其服务条款及权利人规则约束。
