<div align="center">

# 🎨 CodeRio

AI 驱动的设计稿转代码工具，实现高保真 UI 还原

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0%20%3C23.0.0-brightgreen)](https://nodejs.org/) [![npm version](https://img.shields.io/npm/v/coderio.svg)](https://www.npmjs.com/package/coderio) [![Contributors](https://img.shields.io/github/contributors/MigoXLab/coderio)](https://github.com/MigoXLab/coderio/graphs/contributors)

💬 联系我们: <a href="https://aicarrier.feishu.cn/docx/KTZCddG2VoarFExTqBEcS55QnRd" target="_blank">微信群</a> | <a href="mailto:coderio&#64;pjlab&#46;org&#46;cn">邮箱</a>

[English](README_en.md) | [简体中文](README.md)

</div>

---

## 📑 目录

- [什么是 CodeRio？](#什么是-coderio)
- [示例展示](#-示例展示)
- [快速开始](#-快速开始)
- [所有命令](#-所有命令)
- [核心特性](#-核心特性)
- [工作原理](#-工作原理)
- [路线图](#-路线图)
- [贡献指南](#-贡献指南)
- [许可证](#-许可证)

---

## 什么是 CodeRio？

CodeRio 是一个智能的 **Figma 转代码** 自动化工具，能够将设计稿转化为可直接用于生产的 React 代码。与传统转换器不同，CodeRio 采用多智能体系统，验证视觉准确性并迭代修正偏差，追求高保真 UI 还原和**面向开发者的生产级代码结构**。

https://github.com/user-attachments/assets/a0bc1b1c-6aaa-4fbb-a2d8-18aeba70759b

**适合人群：**

- 🎯 希望精确实现设计稿的前端开发者
- 🚀 希望加速开发流程的团队
- 💎 希望设计稿在代码中被精确还原的设计师

## ✨ 示例展示

### 案例：CLI --mode full 模式

安装 CodeRio 后，可以直接在命令行执行命令。CodeRio 擅长还原复杂的落地页样式，处理复杂布局，识别和下载多种图片资源，并封装组件结构。选择"FULL"模式后，完成时会生成视觉保真度评估报告。该报告通过标注和叠加两种模式展示设计稿与网页之间的偏差，为工程师后续开发提供有效指导。本示例展示了从 Figma 转换的落地页（[设计稿链接](https://www.figma.com/design/c0UBII8lURfxZIY8W6tSDR/Top-16-Websites-of-2024---Awwwards--Community-?node-id=1-1482&t=FB3Hohq2nsH7ZFts-4)）。

https://github.com/user-attachments/assets/bd0c3f18-e98a-4050-bf22-46b198fadac2

<a href="https://static.openxlab.org.cn/coderio/report.html" target="_blank">📊 查看交互式验证报告</a>

### 案例：使用 Cursor Skill 开发

CodeRio 可以无缝集成到 Cursor 中作为 Skill 使用。只需输入类似 **"创建一个 React 项目并高保真还原这个设计稿"** 的提示词，加上输出目录、Figma URL（[设计稿链接](https://www.figma.com/design/c0UBII8lURfxZIY8W6tSDR/Top-16-Websites-of-2024---Awwwards--Community-?node-id=30-8264&t=FB3Hohq2nsH7ZFts-4)）和 Token。Agent 将逐步引导你完成页面生成过程。对于落地页，能实现**高保真还原**，精确复现图片和样式。它还会自动封装可复用组件（如卡片），严格遵循**前端开发最佳实践**。

https://github.com/user-attachments/assets/43817e97-ffd2-40e3-9d33-78ee55b2ec2d

## 🚀 快速开始

### 方式一：CLI（推荐 👍🏻）

适合一键生成。

#### 1. 前置条件

- Node.js >= 18.0.0 (< 25.0.0)
- [Figma 个人访问令牌](https://www.figma.com/developers/api#access-tokens)
- **Figma 链接**：在 Figma 中选择一个 Frame 或 Component，右键选择 **Copy link to selection**（[参考](docs/figma-link.jpg)）
- LLM API Key（[Anthropic](https://console.anthropic.com/) | [OpenAI](https://platform.openai.com/) | [Google](https://aistudio.google.com/)）

#### 2. 安装

```bash
# 全局安装（推荐）
npm install -g coderio

# 或使用 pnpm
pnpm add -g coderio
```

> **pnpm v9+ 用户注意**：如果看到 "Ignored build scripts" 警告，请运行：`pnpm approve-builds` 以允许原生依赖（better-sqlite3）正确编译。
>
> **注意**：验证功能（如 `d2c --mode full`）需要可选依赖 `playwright` 和 `sharp`。为保持安装轻量，它们默认不包含在 coderio 中。请提前全局安装以确保顺利执行：
>
> ```bash
> npm install -g playwright sharp
> npx playwright install chromium
> ```

#### 3. 配置

> **重要**：需要一个**多模态（视觉）**模型（推荐：`gemini-3-pro-preview`）。

在 `~/.coderio/config.yaml`（Windows: `%USERPROFILE%\.coderio\config.yaml`）创建配置文件：

```yaml
model:
    provider: openai # anthropic | openai | google
    model: gemini-3-pro-preview
    baseUrl: https://api.anthropic.com
    apiKey: your-api-key-here

figma:
    token: your-figma-token-here

debug:
    enabled: false # 设为 'true' 可保存模型和请求信息
```

#### 4. 使用

```bash
# 将 Figma 设计稿转为代码（默认模式：仅生成代码）
coderio d2c -s 'https://www.figma.com/design/your-file-id/...'

# 完整模式：生成代码 + 视觉验证 + 自动修正
coderio d2c -s 'https://www.figma.com/design/your-file-id/...' -m full
```

#### 5. 运行项目

```bash
# 进入生成的项目目录
cd coderio/<design-name_node-id>/my-app

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 🎉 打开 http://localhost:5173
```

#### 6. 查看验证报告

报告路径：coderio/<design-name_node-id>/process/validation/index.html

#### 📖 所有命令

| 命令              | 别名  | 描述                                                |
| ----------------- | ----- | --------------------------------------------------- |
| `design2code`     | `d2c` | 完整流程：Figma → 协议 → 代码 → 验证               |
| `design2protocol` | `d2p` | 仅提取设计协议                                      |
| `protocol2code`   | `p2c` | 从已有协议生成代码                                  |
| `validate`        | `val` | 对生成的代码运行验证                                |
| `images`          | -     | 下载和处理 Figma 资源                               |

### 方式二：Docker

适合无需安装 Node.js 的便携环境。

#### 1. 前置条件

- [Docker](https://docs.docker.com/get-docker/)
- [Figma 个人访问令牌](https://www.figma.com/developers/api#access-tokens)
- LLM API Key（[Anthropic](https://console.anthropic.com/) | [OpenAI](https://platform.openai.com/) | [Google](https://aistudio.google.com/)）

> **Windows 用户注意：** 以下命令使用 bash 语法（heredoc、`${PWD}`、`--network=host` 等），与 CMD 或 PowerShell 不兼容。请使用 **WSL2** 运行：
>
> 1. 安装 [WSL2](https://learn.microsoft.com/en-us/windows/wsl/install) 和 Linux 发行版（如 Ubuntu）
> 2. 安装 [Docker Desktop](https://docs.docker.com/desktop/install/windows-install/) 并在设置 → 资源 → WSL Integration 中启用 **WSL2 集成**
> 3. 打开 WSL2 终端（在 CMD/PowerShell 中运行 `wsl`，或从开始菜单打开 Ubuntu）
> 4. 在 WSL2 终端中运行以下所有命令

#### 2. 安装

```bash
docker pull crpi-p4hwwrt00km3axuk.cn-shanghai.personal.cr.aliyuncs.com/coderio/coderio
```

#### 3. 配置

创建工作目录和 `config.yaml`：

```bash
mkdir -p ./coderio-app && cd ./coderio-app
cat > config.yaml << 'EOF'
model:
  provider: openai          # anthropic | openai | google
  model: gemini-3-pro-preview
  baseUrl: https://api.anthropic.com
  apiKey: your-api-key-here

figma:
  token: your-figma-token-here

debug:
  enabled: false
EOF
```

#### 4. 使用

```bash
docker run -ti --rm \
  --network=host \
  -v ${PWD}:/app \
  -v ./config.yaml:/root/.coderio/config.yaml \
  crpi-p4hwwrt00km3axuk.cn-shanghai.personal.cr.aliyuncs.com/coderio/coderio bash
```

进入容器后，使用 CodeRio 命令：

```bash
# 将 Figma 设计稿转为代码（默认模式：仅生成代码）
coderio d2c -s 'https://www.figma.com/design/your-file-id/...'

# 完整模式：生成代码 + 视觉验证 + 自动修正
coderio d2c -s 'https://www.figma.com/design/your-file-id/...' -m full
```

#### 5. 运行项目

```bash
# 进入生成的项目目录
cd coderio/<design-name_node-id>/my-app

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 🎉 打开 http://localhost:5173
```

#### 6. 查看验证报告

生成的文件已挂载到宿主机。在浏览器中打开验证报告：

```
./coderio/<design-name_node-id>/process/validation/index.html
```

### 方式三：Skill（可移植的嵌入式工作流）

适合使用 AI Agent 进行精细控制。

**前置条件**：
将 Skill 文件复制到 Cursor 配置目录：

将 `skills\design-to-code` 文件夹复制到 `~\.cursor\skills`（Windows: `%USERPROFILE%\.cursor\skills`）

**在 Cursor 中使用**：

1. 打开 Cursor Chat。
2. 输入：**"使用 design-to-code skill 转换这个设计稿：[你的 Figma URL]"**
3. Agent 将逐步引导你完成协议提取和代码生成。

**在 Claude Code 中使用**：

1. 启动 Claude Code。
2. 输入：**"阅读 docs/skills/SKILL.md 并执行设计转换：[你的 Figma URL]"**

## 💎 核心特性

### 1. 智能设计协议生成

生成涵盖页面组件结构、CSS 代码和静态资源的综合前端协议：

- **组件层级结构**：自动识别组件结构和数据状态，形成符合前端开发实践的组件层级骨架
- **样式提取**：将 Figma JSON 转换为 CSS 属性，包括颜色、间距、阴影、动画等
- **资源优化**：自动识别和处理图片节点

```typescript
interface Protocol {
    id: string; // 组件标识符（如 "Header"、"Hero"）
    data: {
        name: string; // 组件名称
        purpose: string; // 语义描述
        elements: FigmaFrameInfo[]; // 原始 Figma 节点数据
        layout?: LayoutInfo; // 位置、尺寸、间距、方向
        componentName?: string; // 可复用组件标识符
        props?: PropDefinition[]; // 组件 props 定义
        states?: StateData[]; // 组件状态变体
    };
    children?: Protocol[]; // 嵌套子组件
}
```

### 2. 视觉验证与校准

通过自动化视觉测试确保像素级精确度：

- **位置校准**：使用计算机视觉精确测量元素定位
- **视觉差异报告**：交互式 HTML 报告，包含热力图和并排对比
- **自动修正**：迭代修复偏差直到达到精度阈值
- **可量化指标**：MAE、视觉图像辅助

**视觉报告功能：**

- 标注截图，高亮显示偏差位置
- 热力图叠加，展示像素差异
- 组件级精度细分

### 3. 断点续传

内置中断恢复系统：

- **自动保存检查点**：每个主要操作后保存状态
- **任意位置恢复**：从中断处精确续传
- **崩溃恢复**：处理网络故障、API 超时、进程中断

### 4. 生产级代码结构

除视觉保真度外，生成的代码也为长期维护而构建：

- **组件化架构**：自动拆解语义化组件（Header、Footer、Hero 等），避免意大利面代码。
- **科学布局**：优先使用 Flexbox/Grid 布局而非固定绝对定位，确保不同屏幕尺寸下的响应性。
- **现代技术栈**：默认使用 React + TypeScript + Tailwind CSS，保证类型安全和可扩展性。
- **清晰文件结构**：自动组织 `components/`、`assets/`、`utils/` 目录，遵循行业最佳实践。

## 🗺️ 路线图

- [ ] 支持增量开发
- [ ] 样式和内容验证
- [ ] 组件库集成
- [ ] Vue.js 和 Svelte 支持
- [ ] 自定义设计系统集成

### 🤝 贡献者

欢迎贡献。感谢所有贡献者！🎉

## 📄 许可证

Apache-2.0 © CodeRio Contributors
