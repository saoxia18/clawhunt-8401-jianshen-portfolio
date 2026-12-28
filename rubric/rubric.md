# 林见深个人作品集 · 验收 Rubric

## 使用方法

在 `reference/` 中执行 `npm ci && npm test`，或在题包根目录执行 `python3 verification/audit_delivery.py`。每条只有“是 / 否”两种结果：满足整句通过标准记“是”，任一条件不满足记“否”。自动测量值和对应截图见 `verification/`；不得以代码存在代替运行结果。

| ID | 维度 | 判定项 | 检查方法 | 通过标准（是 / 否） |
|---|---|---|---|---|
| V-01 | 视觉 | 首屏全宽 Canvas 流场与上层标题 | `npm test -- -g "BR-01/02"`，查看 `desktop-dark.png` | Canvas 覆盖首屏；标题和 CTA 位于流场上层且无遮挡 → 是 / 否 |
| V-02 | 视觉 | 浅色主题精确色值与正文对比度 | `npm test -- -g "BR-05"`；读取 `contrast.json` | 背景 `rgb(250,250,247)`、正文 `rgb(20,20,20)`，对比度 ≥4.5:1 → 是 / 否 |
| V-03 | 视觉 | 深色主题精确色值 | `npm test -- -g "BR-01/02"` | 背景 `rgb(18,19,16)`、正文 `rgb(238,239,230)` → 是 / 否 |
| V-04 | 视觉 | 12 件作品的构图与尺寸 | 查看 `artwork-contact-sheet.png`；`python3 verification/audit_delivery.py` | 12 个不同 id、12 张不同图片、每张 1200×900，均有对应 SVG 和种子 → 是 / 否 |
| V-05 | 视觉 | 桌面与移动布局 | 查看 `responsive-1024.png`、`responsive-768.png`、`mobile-light.png` | 桌面画廊为多列、390px 为单列；文字和控件无裁切、无页面横溢 → 是 / 否 |
| V-06 | 视觉 | Lightbox 全视口详情 | `npm test -- -g "BR-03"`，查看 `lightbox-desktop.png` | 详情层覆盖全视口，作品图、双标题、媒介、年份、种子和说明均可见 → 是 / 否 |
| V-07 | 视觉 | 焦点、标签和可访问名称 | `npm test -- -g "BR-08"`；键盘 Tab 复核 | 可见 `:focus-visible`；一个 main 与一个 h1；表单控件有 label；导航有可访问名称 → 是 / 否 |
| F-01 | 功能 | 媒介 + 年份双维过滤 | `npm test -- -g "BR-02"` | “装置 + 2025”只显示 `coordinates-of-wind`、`silent-magnetic-field`，数量为 2 → 是 / 否 |
| F-02 | 功能 | 空状态和恢复 | 同上 | “装置 + 2024”显示空状态；点击重置后恢复 12 件 → 是 / 否 |
| F-03 | 功能 | Lightbox 键盘与焦点管理 | `npm test -- -g "BR-03"` | 首件打开后右方向键两次到第三件、左键回第二件、Escape 关闭并回到触发按钮；背景滚动位置不变 → 是 / 否 |
| F-04 | 功能 | 暂停、继续与离屏暂停 | `npm test -- -g "pause/resume"` | 暂停后 `data-raf-active=false`；继续后恢复 true；首屏离屏后为 false → 是 / 否 |
| F-05 | 功能 | reduced-motion 静态降级 | `npm test -- -g "reduced-motion"` | 静态帧两次截图一致，按钮禁用，无持续动画循环 → 是 / 否 |
| F-06 | 功能 | 主题持久化与初始化 | `npm test -- -g "BR-05"` | 浅色选择写入 localStorage；刷新后 html data-theme 和页面主题保持浅色 → 是 / 否 |
| F-07 | 功能 | 展览时间轴展开/收起 | `npm test -- -g "BR-04"` | 鼠标和 Space 均能切换 details open 状态，对应展览说明随之显示/隐藏 → 是 / 否 |
| F-08 | 功能 | 联系表单全状态与诚实反馈 | `npm test -- -g "BR-06"`，查看 `contact-success.png` | 空表单有 3 项错误且聚焦首项；非法邮箱有错误；合法输入经历 submitting 到 success；无非 GET 请求且明示未发送 → 是 / 否 |
| F-09 | 功能 | 导航与页内链接 | `npm test -- -g "BR-08"` | 所有 `href="#id"` 均有目标；作品、展览、联系和 CTA 均到达真实区块，无死按钮 → 是 / 否 |
| Q-01 | 定量 | 桌面 Canvas 5 秒平均帧率 | `npm test -- -g "QUANT-01"`；读取 `performance.json` | 真实 rAF 连续采样 ≥5000ms，平均 FPS ≥50 → 是 / 否 |
| Q-02 | 定量 | 筛选 DOM 更新耗时 | `npm test -- -g "BR-02"`；读取 `filter-metrics.json` | 点击筛选后至连续两帧完成的实测时间 <100ms → 是 / 否 |
| Q-03 | 定量 | 作品图片请求与解码 | `npm test -- -g "BR-01/02"` | 12 个不同 URL 均返回成功、naturalWidth=1200、naturalHeight=900；图片 404 数为 0 → 是 / 否 |
| Q-04 | 定量 | 四档页面横向溢出 | `npm test -- -g "BR-07"`；读取 `responsive.json` | 1440/1024/768/390 四档的 document 和 body scrollWidth 均 ≤ innerWidth → 是 / 否 |
| Q-05 | 定量 | 可见控件触控尺寸 | 同上 | 四档可见 button/a/select 的宽和高均 ≥44 CSS px → 是 / 否 |
| Q-06 | 定量 | 干净环境构建与生产复跑 | 在无 node_modules/dist 的副本运行 `cd reference && npm ci && npm run build && npm test` | 安装、TS/Vite 构建、preview 启动和全部 Playwright 用例退出码均为 0 → 是 / 否 |
| Q-07 | 定量 | 静态独立运行与无外部业务请求 | 断网复核；`python3 verification/audit_delivery.py` | 构建产物仅需静态服务器；源码无外链图片、字体、业务 API、环境密钥或数据库依赖 → 是 / 否 |
| Q-08 | 定量 | 四件套、验证与授权完整性 | `ls brief assets reference rubric verification LICENSE_SOURCES.md`；运行审计脚本 | 必需目录和文件齐全、素材与 JSON 哈希匹配、依赖许可如实列明，审计退出码为 0 → 是 / 否 |
