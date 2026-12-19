---
title: 小工具记录：TXT 分割 / 合并工具
description: 介绍一个支持智能断点、自动校验、批量分割和合并还原的本地 TXT 文本工具。
pubDate: 2026-12-19
category: deep
tags:
  - 项目
  - Python
  - 文本工具
---

这是最近整理到 GitHub 的一个实用小工具，用来把长 TXT 文件分成多份，也能把多份文本拼接起来。

## 按行分割与智能断点

普通均分按照行数计算每份的目标长度。比如 100 行分为 3 份，结果是 34、33、33 行。如果文本有章节标题、分隔线或空行，智能断点会在目标附近寻找适合切分的位置，让段落尽可能保持完整。

![工具的分割界面](/images/projects/txt-file-splitter/screenshot-split.png)

## 分割之后怎样检查结果

工具在写完分片后会读回文件，核对文本内容、行数以及整体 SHA256。如果出现差异，会报告问题所在的分片或行。若启用了空行整理，则会按相应的整理规则比较结果。

除了分割单个文件，还可以批量处理文件夹、自定义输出文件名，并将分片打包为 ZIP。

## 合并与还原

合并时可以调整文件顺序和输出编码，也可以按分片序号重新拼接之前切开的文本。

![工具的合并界面](/images/projects/txt-file-splitter/screenshot-merge.png)

## 获取程序

项目使用 Python 和 tkinter 编写，GitHub 仓库同时提供源码和 Windows 免安装程序。当前仓库说明的工具版本是 v2.0，发布页的可执行文件为 `TXT.exe`。

- [博客作品详情](/projects/txt-file-splitter/)
- <a href="https://github.com/tbhwl/TXT-file-splitter/releases" target="_blank" rel="noopener noreferrer">下载程序</a>
- <a href="https://github.com/tbhwl/TXT-file-splitter" target="_blank" rel="noopener noreferrer">GitHub 仓库与使用说明</a>
