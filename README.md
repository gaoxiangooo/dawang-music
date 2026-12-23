# 音乐站

个人自用音乐搜索播放页。

- 接口逻辑借鉴 [CharlesPikachu/musicsquare](https://github.com/CharlesPikachu/musicsquare)，该项目采用 Apache License 2.0，本仓库附带其 LICENSE 全文。
- 界面风格借鉴 QQ音乐 的简洁排版（白底、绿色主色、底部播放栏），未使用其代码与素材。
- 与原项目的区别：重写为单文件简洁界面，去掉粒子/霓虹等装饰；当前接入三个搜索源：酷我、腾讯音乐（页面标记为“落月”）和 JOOX；保留无损优先、收藏/自建歌单、歌单导入导出，并增加歌单备份提醒。
- 歌单数据保存在浏览器 localStorage，导出 JSON 可备份，格式与原站兼容。
