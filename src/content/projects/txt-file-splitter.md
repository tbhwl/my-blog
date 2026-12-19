---
name: TXT 分割 / 合并工具
tagline: 把长文本拆成合适的小份，也能把分片拼回完整文件。
description: 本地 TXT 文本处理工具，支持按行均分、智能断点、批量分割、自动校验与多文件合并，提供 Windows 免安装程序和源码。
status: completed
repoKey: txtFileSplitter
tech:
  - Python
  - tkinter
  - PyInstaller
features:
  - 按行均分，支持章节标题、分隔线和空行智能断点
  - 批量分割、自定义命名及 ZIP 导出
  - 写入后校验行数、内容和 SHA256
  - 调整顺序合并文件，支持按分片序号还原
  - 支持编码、换行符与空行处理以及记忆设置
cover: /images/projects/txt-file-splitter/screenshot-split.png
screenshots:
  - /images/projects/txt-file-splitter/screenshot-split.png
  - /images/projects/txt-file-splitter/screenshot-merge.png
order: 20
---

这是一个用于整理 TXT 文本的本地桌面工具，可将小说、剧情文本和其他长文本按行分割，也可以合并多个 TXT 文件。分割时可以优先在章节标题、分隔线或空行附近切分，尽量保留段落完整性。

## 下载与运行

仓库的 README 将当前工具标记为 v2.0。GitHub Releases 的标签为 `1.0`，发布附件为 `TXT.exe`。免安装版本可以在 Windows 上直接运行，源码方式则需要 Python 3.9+ 和 tkinter。

- <a href="https://github.com/tbhwl/TXT-file-splitter/releases" target="_blank" rel="noopener noreferrer">下载程序</a>
- <a href="https://github.com/tbhwl/TXT-file-splitter" target="_blank" rel="noopener noreferrer">查看源码与完整使用说明（MIT）</a>

## 使用方法

在分割页添加文件或文件夹，选择分割份数、命名方式及输出位置。可以开启智能断点和自动校验，按需将结果导出为 ZIP 压缩包。

在合并页添加多个文件并调整顺序，设置输出文件的编码、换行符和文件间的分隔方式。需要还原先前分割的文本时，可以使用按分片序号还原功能。

## 技术说明

严格校验模式会在文件写入后重新读取分片文本，检查内容与原文件是否一致，并核对整个拼接结果的 SHA256 和行数。选择空行整理选项时，工具会按照相同的规则规范化文本后再检查。拖拽功能依赖可选的 tkinterdnd2，普通文件选择功能不依赖它。

详细介绍见[项目日志](/posts/txt-file-splitter-showcase/)。
