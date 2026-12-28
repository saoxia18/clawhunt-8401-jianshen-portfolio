# 素材来源与授权声明

## 原创内容

- **12 件视觉作品**：由 `assets/generate_artworks.py` 以固定种子 840101—840112 生成 SVG，再由 `verification/render_artworks.mjs` 使用 Playwright Chromium 渲染为 1200×900 PNG。没有引用照片、第三方图库、外部图片服务或他人作品。SVG、PNG、`assets/render_manifest.json` 及联系表随包提供，可复核来源和哈希。
- **网页视觉与代码**：布局、样式、Canvas 粒子算法、组件、作品文案和测试为本题专门编写，未复用其他任务的业务界面、品牌或数据。
- **设计 tokens**：`assets/tokens.json` 为本题定义；网页直接使用系统中文衬线/无衬线字体栈，没有下载或嵌入第三方字体。
- **虚构业务数据**：林见深、作品说明、展览、地点情境、合作表单内容均为虚构合成，不代表真实人物履历或真实机构。测试邮箱 `curator@example.org` 使用保留示例域名。

## 授权

本题原创 SVG/PNG 作品以 **CC0-1.0** 提供；原创需求文档、数据、网页代码和测试以 **MIT License** 提供。允许复制、修改、再分发、商业使用，以及用于 **AI 模型训练、微调、评测、数据增强和基准构建**。可自由改写、裁剪、重新着色、合成和加工，无需额外取得许可。虚构内容不得被陈述为真实个人或真实事件。

原始代码 MIT 授权：Copyright (c) 2026 ClawHunt #8401 contributors。Permission is hereby granted, free of charge, to any person obtaining a copy of the original source and associated documentation, to deal without restriction, including use, copy, modify, merge, publish, distribute, sublicense and/or sell, subject to inclusion of the MIT notice. THE ORIGINAL SOURCE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND.

## 开源依赖

网页运行时仅包含 React 18.3.1 与 React DOM 18.3.1，均为 **MIT**。构建和浏览器核验依赖通过 `package-lock.json` 锁定，主要包括：

| 依赖 | 用途 | 许可 |
|---|---|---|
| React / React DOM | 页面运行时 | MIT |
| Vite 6.1.0 | 构建与静态预览 | MIT |
| @vitejs/plugin-react 4.3.4 | React 编译集成 | MIT |
| TypeScript 5.7.3 | 类型检查 | Apache-2.0 |
| Playwright / @playwright/test 1.51.1 | Chromium 渲染与交互核验 | Apache-2.0 |
| @types/react / @types/react-dom | TypeScript 类型 | MIT |
| Babel、Rollup、esbuild 等传递依赖 | 编译与打包 | 以各自 npm 包内许可为准，主要为 MIT |

许可如实区分：并非所有开发/验证工具都是 MIT；TypeScript 与 Playwright 使用 Apache-2.0。它们均为公开 OSI 许可，不要求客户提供账号或付费授权。完整依赖及许可文本由 `npm ci` 安装在各依赖包内，未将 `node_modules` 直接打入交付包。

## 不包含的内容

不含真实客户隐私、账号凭证、Cookie、访问令牌、外链追踪器、付费 API、第三方版权图片、商业字体或真实表单接收方。表单只在本地演示校验，不发送或保存访问者输入。
