# 舒尔特方格 · 趣味启蒙

面向 4 岁儿童的舒尔特方格注意力游戏，用于学习基础汉字与英语字母。纯前端应用，无后端、无网络请求，所有数据保存在浏览器本地。

## 功能特性

- **双玩法**：数字/字母按顺序找（1→9、A→Z）；汉字语音找字模式（语音播报"请找到 大"，孩子点对应格子）
- **难度分级**：2×2 / 3×3 / 4×4 网格；汉字 6 个主题组（大小上下、天空气象、大地山水、我的身体、花鸟虫鱼）+ 混合挑战
- **儿童友好**：超大触点（≥72px）、命中动画、错误仅轻柔摇晃提示、彩带庆祝、1–3 星结算
- **语音提示**：浏览器内置语音合成（中文/英文），无声源时自动降级为视觉提示，iOS 手势解锁
- **家长设置**：首页右上角锁图标长按 3 秒进入，语音/音效开关、清除纪录、中文声源检测提示
- **最佳纪录**：跨会话保留（localStorage，带版本号，私有模式自动内存降级）

## 技术栈

Vite + React 19 + TypeScript + CSS Modules，测试：Vitest + React Testing Library（覆盖率 97%+）。

## 本地开发

```bash
npm install
npm run dev        # 开发服务器 http://localhost:5173
npm test           # 运行测试
npm run coverage   # 测试覆盖率
npm run build      # 生产构建到 dist/
```

## Docker 部署

```bash
# 方式一：docker compose
docker compose up -d --build
# 访问 http://localhost:8080

# 方式二：手动构建
docker build -t shuerte:latest .
docker run -d -p 8080:80 --name shuerte shuerte:latest
```

构建为多阶段镜像：Node 22 构建产物由 nginx 静态托管（gzip + 静态资源长缓存），最终镜像仅含 nginx 与静态文件。

## iOS / 安卓使用建议

- 建议添加到主屏幕（Safari / Chrome 菜单）获得全屏体验
- 首次进入后点击任意按钮会解锁语音合成（iOS Safari 要求用户手势）
- 若无中文语音提示，请在系统设置中安装中文语音包
