---
title: 浏览器扩展记录：WE Learn 听力答案助手
description: 记录一个使用 Manifest V3 的 Edge 扩展，以及课件参考选项的显示和匹配功能。
pubDate: 2026-12-19
category: deep
tags:
  - 项目
  - JavaScript
  - 浏览器扩展
---

这个项目是一个 Edge 浏览器扩展，帮助复习时核对 WE Learn 课件已经提供的参考选项。源码、使用说明及测试记录都已放在 GitHub。

## 目前实现的功能

- 逐题标记课件中的参考选项，并统计匹配结果。
- 网页面板和工具栏弹窗共用显示开关，可以隐藏标记。
- 对已经验证的题目结构进行匹配，遇到数据缺失或结构异常的题目则跳过。

请在符合课程要求的复习场景中使用。扩展不自动作答、提交或修改学习记录。

## v1.0.1 修复记录

旧版本的页面匹配规则只覆盖课程入口的一种大小写形式，造成另一种入口无法显示面板。新版已覆盖这两种形式，仓库记录了两种入口的回归检查。

项目 README 记录的参考页面共匹配 25 道题，其中听力部分为 10 道。这些数字仅代表文档所述参考页，其他课程的覆盖范围需以实际课件结构为准。

## 项目资料

扩展采用 Manifest V3，使用 JavaScript 和 CSS。它只申请用于保存显示开关的 `storage` API 权限，项目采用 MIT 许可证。

- [博客作品详情](/projects/welearn-helper/)
- <a href="https://github.com/tbhwl/welearn-" target="_blank" rel="noopener noreferrer">GitHub 仓库与项目说明</a>
