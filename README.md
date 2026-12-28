# ClawHunt #8401 · 林见深个人作品集

一套“个人作品集 · Visual Coding 网站开发 · 专家”完整评测题包。包含虚构艺术家的三轮需求演进、12 件原创生成艺术、React 参考成品、可判 yes/no 的 rubric 和真实浏览器核验记录。

## 目录

- `brief/brief.md`：最终委托需求及 V1→V4 三轮修改记录。
- `assets/`：12 张 1200×900 PNG、对应 SVG、固定随机种子、作品 JSON、设计 tokens、生成与渲染清单。
- `reference/`：React 18 + TypeScript + Vite 源码、锁文件和 Playwright 测试。
- `rubric/`：内容同步的 `rubric.md` 与 `rubric.json`。
- `verification/`：生产构建测试报告、桌面/移动/Lightbox/表单截图、性能与响应式 JSON、交互 trace、干净复跑日志和素材审计。
- `LICENSE_SOURCES.md`：原创素材、虚构数据、开源依赖及 AI 训练/评测/改写授权。

## 运行参考成品

要求 Node 20 LTS（或兼容的更新版本）和 npm，无需环境变量、账号、数据库或后端。

```bash
cd reference
npm ci
npm run build
npm run preview
```

打开终端输出的本地地址。执行全部生产页面测试：

```bash
npm test
```

`npm test` 会先构建，再自动启动 preview、执行 11 项 Playwright 测试并关闭测试服务器。首次在本机运行测试时，如尚无 Chromium，可执行 `npx playwright install chromium`。

若 npm 全局配置强制 `omit=dev`，可在命令前设置空的 `npm_config_omit=` 以按锁文件安装开发依赖；常规 Node 20 环境和 GitHub Actions 不需要此项。

## 素材复现

在 `reference/` 安装依赖后，从 `reference/` 执行：

```bash
python3 ../assets/generate_artworks.py
node ../verification/render_artworks.mjs
```

Python 生成器只使用标准库；渲染脚本使用锁定的 Playwright Chromium。12 张 PNG 会同时写入 `assets/` 和 `reference/public/artworks/`。

## 验收与边界

逐条标准见 `rubric/rubric.md`。作品、人物、展览与联系方式均为虚构合成。联系表单只在本机校验和演示状态，不发送邮件、不保存个人信息。本包不包含真实部署、付费图库、第三方字体或后端服务。
