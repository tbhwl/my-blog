---
name: WE Learn 听力答案助手
tagline: 在课件中显示参考选项，方便逐题复习和核对。
description: 面向 Edge 的 Manifest V3 扩展，标记 WE Learn 课件中已经提供的参考选项，支持显示开关与题目匹配统计。
status: completed
cover: /images/world/headset.svg
repoKey: weLearnHelper
repoLinkLabel: 查看仓库
tech:
  - JavaScript
  - CSS
  - Edge Manifest V3
features:
  - 标记课件中已提供的参考选项，支持逐题核对
  - 显示题目识别数、匹配数和读取状态
  - 网页面板与工具栏弹窗共享显示开关
  - 支持已验证结构的单选、多选和判断题
screenshots: []
order: 30
---

这是一个针对 WE Learn 课件参考选项核对的 Edge 浏览器扩展。它显示课件已经提供的数据，帮助复习时逐题核对，并提供题目识别数量、匹配数量和显示开关。

请遵守课程和考试规则。扩展不会自动选择选项、提交答案或修改学习记录。其他课程的适用范围取决于其课件结构及已提供的数据。

## 版本与项目资料

仓库提供 v1.0.1 的扩展源码和使用说明，使用 MIT 许可证。该版本修复了不同大小写的课程页面入口导致扩展不显示的问题。

<a href="https://github.com/tbhwl/welearn-" target="_blank" rel="noopener noreferrer">查看项目仓库与安装说明</a>。

## 技术说明

扩展采用 Manifest V3，通过内容脚本处理已加载的课件数据。它通过题目结构与选项信息进行匹配，遇到无法可靠识别的结构就跳过。项目说明记录的参考页面共识别并匹配 25 道题，其中听力部分为 10 道。

唯一额外 API 权限为 `storage`，用于保存本地显示开关。根据项目文档，扩展无需后台服务，不上传题目或答案数据。

详细介绍见[项目日志](/posts/welearn-helper-showcase/)。
