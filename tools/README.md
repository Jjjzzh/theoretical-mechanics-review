# 网站构建与测试

在仓库根目录运行下列命令，Python 3.10 或更新版本即可。

```sh
python -m http.server 8000 --directory docs
```

打开 [http://localhost:8000/](http://localhost:8000/) 预览。线上版本从 GitHub Pages 的 `main` 分支和 `/docs` 目录发布，页面使用相对路径，按需加载题图。

## 打包单文件版

```sh
python tools/build_web.py
```

`dist/理论力学复习-分享版.html` 和 `dist/mechanics-web.zip` 包含同一份网页。打包时会把脚本、样式、KaTeX 和数学字体、题图及速记表放入 HTML，保留原有的 JSON 备份格式。

## 修改内容

| 文件 | 用途 |
| --- | --- |
| [notes.js](../docs/app/notes.js) / [videos.js](../docs/app/videos.js) | 考点、作业与视频章节映射 |
| [questions.js](../docs/app/questions.js) / [papers.js](../docs/app/papers.js) | 自测、试卷与解题步骤 |
| [drawings.js](../docs/app/drawings.js) / [mock.js](../docs/app/mock.js) | SVG 图示、交互演示与计时练卷 |
| [site.js](../docs/app/site.js) / [style.css](../docs/app/style.css) | 页面逻辑、进度保存和自适应布局 |
| [resources.js](../docs/app/resources.js) / [figures](../docs/figures) | 图片索引和文件。增删题图时同步更新索引。 |
| [index.html](../docs/index.html) / [offline.tpl](offline.tpl) | 在线入口与离线模板。在线演示的直达链接由 [online.js](../docs/app/online.js) 处理。 |

## 回归测试

测试脚本使用 Node.js 和 Playwright，默认调用系统 Edge。先打包，再运行下面的命令。

```sh
npm install --no-save --package-lock=false playwright
node tools/test_pages.cjs
node tools/test_web.cjs
```

`test_pages.cjs` 自动启动并关闭本地静态服务器。也可在命令后传入完整的线上地址，末尾保留斜杠。测试涵盖交互滑块、页面宽度、PDF 下载、题图加载和视频链接。`test_web.cjs` 断网运行，检查 56 道自测、34 页作业及进度保存。
