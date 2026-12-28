# 林见深 · React 参考成品

## 启动

```bash
npm ci
npm run build
npm run preview
```

- 开发模式：`npm run dev`
- 生产构建：`npm run build`
- 全量测试：`npm test`（自动构建并启动生产预览）
- 指定测试：`npx playwright test -g "BR-03"`

默认测试端口为 8401；需要换端口时使用 `PORT=8402 npm test`。首次运行且无浏览器时执行 `npx playwright install chromium`。

## 实现结构

- `src/components/FlowField.tsx`：固定种子的 Canvas 流场、鼠标视差、暂停、离屏暂停和 reduced-motion 静态帧。
- `src/components/Lightbox.tsx`：原生 `dialog.showModal()`、全视口详情、键盘切换、焦点返回和滚动包含。
- `src/components/ContactForm.tsx`：标签关联、字段错误、首个错误聚焦、提交中与本地成功反馈；不发起网络提交。
- `src/hooks/`：系统动态偏好监听与双主题持久化。
- `src/works.json`：与 `../assets/works.json` 内容一致的作品数据。
- `src/styles.css`：移动优先的响应式视觉系统、双主题和减少动态效果样式。
- `portfolio.spec.ts`：11 项真实 Chromium 验收，覆盖 BR-01—BR-08 和定量帧率。

全部素材由 `public/artworks/` 本地提供；无外链字体、图片、业务 API、账户或环境密钥。构建产物 `dist/` 可部署到任意静态文件服务器。
