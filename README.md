# 鸢见夜樱 | 个人网站

![鸢见夜樱个人网站](websrc/og-cover.jpg)

一个记录 Android 折腾、设备收藏与个人项目的静态个人主页。

- **在线访问**：<https://ljy330104.github.io/>
- **我的项目**：<https://ljy330104.github.io/HTMLvocab/>

## 功能

- **个人主页**：首页、关于、折腾历程、设备、项目、友链、联系。
- **学术档案页**：`academic.html`，红色调的新拟物页面，包含教育经历、学科专长、AP 科目、成绩、活动与学术邮箱；首页右侧固定「我的学术」按钮，点击时红色波纹转场进入。 明暗主题与主页共用同一个 `theme` 存档，跨页跳转时会把当前主题写进 `?theme=`（存档被隐私模式挡住也能保持一致），两个标签页之间的切换也会实时同步；右上角暗色模式按钮左侧有语言按钮，可在简体中文、繁體中文（香港）、English (US) 之间循环切换（含页面标题与 meta，选择记在 localStorage）。 点「返回主页」时绿色波纹盖满后跳回首页，首页再从 logo 旁绿点的位置把绿波收进去；学术页顶栏标题紧跟「返回主页」左对齐，进场红波则收进标题旁那颗红点；明暗切换用 View Transitions 从按钮位置圆形揭示新主题（不支持的浏览器回退为新主题底色的色块波纹）。
- **生活页 / 我正在做**：`now.html`，Classic Blue（PANTONE 19-4052）蓝调的新拟物页面，写"正在进行时"——最近在忙什么、手上在用的设备、在读在看、桌面装备、想做的事；首页右侧、紧贴「我的学术」正上方固定「我正在做」按钮进入，蓝色波纹转场，回首页走绿色波纹。内容只做简中，`待补` 处等待后续填写。
- **星际日志 / 博客**：`blog.html`，深空紫的太空风新拟物页面，只有深色（页内没有明暗切换），三层纯 CSS 星尘视差、右侧一颗 5°/s 自转的地球（贴图在 `websrc/earth.svg`，72s 一圈，外圈两条环线保留），日志卡片点开就地展开全文（`grid-template-rows` 0fr → 1fr），支持关键词搜索与标签筛选，`#p-xxx` 可以直接定位到某一篇。入口在首页顶栏主题按钮左侧：点击后先把全站切到深色，再走一段《星球大战》式的跃迁（canvas 画的星场从中心往外加速拉成星线，最后压一片白光遮住跳转），落地时白光散开、星线往中心收；返回首页照旧是绿色波纹。样式和脚本拆到 `blog.css` / `blog.js`（可被缓存），正文也从 HTML 里拆出去：卡片元数据在 `content/posts.js`，正文是 `content/posts/` 下的小脚本，点开哪篇才加载哪篇（鼠标悬停时会预取），首屏不再背着全部正文。内容走普通的 `<script>` 而不是 `fetch`，所以直接双击 `blog.html`（`file://`）也能读；新增文章照 `content/posts/_template.js` 写正文、再往 `posts.js` 里加一条记录即可。
- **Material You 主题**：亮色 / 暗色模式，默认跟随系统，也可手动切换并记住选择。顶栏的明暗按钮为新版单标签日/夜场景（纯 CSS 的太阳、月亮、云朵与星星），由 `theme-switch.css` / `theme-switch.js` 在页面加载完成后替换旧按钮外观；新版外观下点击会直接整页换色，避免圆形扩散时半页停留旧主题；旧版按钮、样式和渐变动画全部保留。
- **新扁平化 + 轻新拟物视觉**：统一的圆角、阴影、配色与悬停反馈。
- **响应式布局**：适配桌面、平板与手机；移动端导航支持横向滚动。
- **滚动入场动画**：使用 `IntersectionObserver`，并提供降级与兜底处理。
- **折叠时间线**：默认展示前 3 条历程，可展开全部或收起。
- **横向设备墙**：设备卡片单行横向滚动，左右边缘渐隐，可一键回到最左；包含设备状态、Root 与双系统等标签。
- **项目展示**：外链到 HTMLvocab 通用词汇复习项目（兼容任意单词与自定义词书）和 TecChess 科技象棋（可融合棋子的象棋变体）。
- **互动细节**：点击兴趣标签展开详情，连点版本号可触发隐藏的「病娇」彩蛋；点击出现的「病娇」标签关闭。
- **PWA**：支持安装到桌面 / 主屏幕，首次访问后可离线浏览。
- **SEO 与分享**：Canonical、Open Graph、Twitter Card、`robots.txt`、`sitemap.xml` 和自定义 404 页面。

## 技术栈

- 原生 HTML、CSS、JavaScript
- 无框架、无构建步骤、无运行时依赖
- CSS 自定义属性（设计令牌）与 Material You 配色
- `IntersectionObserver`、`Service Worker`、Web App Manifest
- CSS Mask、`@property`、Grid 行高过渡等渐进增强特性
- 字体使用系统字体栈，图片资源存放在 `websrc/`

## 目录结构

```text
.
├── index.html          # 单页站点：结构、样式与交互逻辑
├── academic.html       # 学术档案页（三语）
├── now.html            # 「我正在做」生活页
├── blog.html           # 「星际日志」博客页（只有前端结构，约 6KB）
├── blog.css            # 博客样式
├── blog.js             # 博客交互：读 content/、展开、搜索、筛选
├── theme-switch.css    # 单标签日/夜切换按钮样式（新版外观）
├── theme-switch.js     # 页面加载完成后把旧切换按钮替换为新版外观
├── content/            # 博客内容
│   ├── posts.js        # 文章目录：日期 / 标题 / 摘要 / 标签 / 正文文件
│   └── posts/          # 每篇正文一个小脚本（_template.js 是模板）
├── 404.html            # 自定义 404 页面
├── manifest.json       # PWA 清单
├── sw.js               # Service Worker（离线缓存）
├── robots.txt          # 搜索引擎抓取配置
├── sitemap.xml         # 站点地图
├── websrc/             # 头像、图标、标签详情配图等静态资源
└── README.md
```

## 本地运行

项目没有构建步骤，直接启动一个静态文件服务器即可：

```bash
git clone https://github.com/LJY330104/ljy330104.github.io.git
cd ljy330104.github.io
python3 -m http.server 8080
```

然后打开 <http://localhost:8080/>。

> Service Worker 只在 `http://localhost` 或 HTTPS 环境下生效；直接双击 `index.html` 以 `file://` 打开时不会注册，也无法完整测试 PWA / 离线能力。

## 部署

仓库推送到 GitHub 的 `main` 分支后，由 GitHub Pages 自动发布：

```bash
git add .
git commit -m "docs: update README"
git push origin main
```

由于仓库名是 `ljy330104.github.io`，站点会发布在 <https://ljy330104.github.io/>。

如果 fork 到自己的账号，请同步修改以下位置中的域名和个人信息：

- `index.html` 中的 `canonical`、`og:url`、`og:image`、Twitter Card 等 SEO 信息
- `sitemap.xml` 与 `robots.txt` 中的站点地址
- `manifest.json` 中的应用名称、图标与主题色

## 设计约定（长期有效）

- **只有可点击的凸起块才做悬停动画**：纯展示的凸起元素（卡片、列表项、标签、面板）不要加 hover 的位移 / 凹陷 / 缩放，否则会暗示它可以点。可点击元素才保留 hover 凹陷、箭头位移这类反馈。
- **凸起与凹陷的含义**：可点击元素常态凸起、hover/active 凹陷；不可点击的元素用平铺或凹陷样式。
- **每页一个强调色**：主页青绿、学术页红、生活页 Classic Blue（PANTONE 19-4052）、博客深空紫，只在各自页面内使用。
- **动效必须有降级**：所有动画都尊重 `prefers-reduced-motion`，并给过渡不触发的情况准备兜底。

## 维护提示

- **修改缓存资源后**：更新 `sw.js` 中的 `CACHE_VERSION`，避免老访客继续使用旧缓存。页面导航采用 network-first，HTML 通常能及时拿到新版本。
- **内容有较大更新后**：同步更新 `sitemap.xml` 中的 `<lastmod>`。
- **新增外链时**：保留 `target="_blank"` 与 `rel="noopener noreferrer"`。
- **写新日志时**：照 `content/posts/_template.js` 写一个正文脚本放进 `content/posts/`（HTML 写在反引号里，正文里别出现反引号与 `${`），再到 `content/posts.js` 的 `posts` 里加一条（`id` 唯一，`file` 指向脚本）；标签写在 `tags` 里，想固定筛选顺序就同步填到根部的 `tags`。博客没有构建步骤，也没有后台。
- **调整主题色时**：优先修改 `:root` 与 `[data-theme="dark"]` 中的设计令牌，不要在各组件里硬编码颜色。
- **发布前建议在本地检查**：桌面与移动端布局、亮暗主题、键盘焦点、时间线折叠、设备横向滚动和 PWA 注册。

## 浏览器支持

面向现代浏览器（最新版 Chrome、Edge、Firefox、Safari）。部分视觉效果使用 CSS Mask、`@property` 和 Grid 动画等较新特性，旧浏览器会自动降级，不影响主要内容阅读。站点同时适配 `prefers-reduced-motion`。

## 版权

本站为个人站点。除特别注明外，文字、头像与图片版权归鸢见夜樱所有；仓库未附带开源许可证，请勿直接搬运个人内容与图片。友链内容归各自站点所有。

有建议或想交流，欢迎通过站点「联系我」中的方式找到我。
