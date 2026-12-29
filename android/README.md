# 安卓应用

普通用户可从[发布页](https://github.com/Jjjzzh/theoretical-mechanics-review/releases/latest)获取已签名的安装包。Android 8.0 起可安装，建议使用较新的 Android 系统 WebView。

## 工作方式

[MainActivity](app/src/main/java/cn/mec2201a/review/MainActivity.java) 只加载 APK 内置的本地网页、题图和字体。视频由外部浏览器或哔哩哔哩打开。应用不请求联网和读取整个存储空间的权限。进度保存在本机，JSON 备份与 PDF 通过系统文件选择器读写。[打印适配器](app/src/main/java/cn/mec2201a/review/SheetPrinter.java) 使用固定版式的 A4 原件。

## 自行打包

使用 Windows、Python 3.10 或更新版本，以及带有 javac 和 keytool 的 JDK 17 或 21。请配置 JAVA_HOME 或把这些工具放入 PATH。在仓库根目录执行下列命令。

```powershell
python tools/build_web.py
python android/build_apk.py
```

首次运行从 Google 的安卓仓库下载 SDK Platform 36 和 Build Tools 36.0.0，编译前核对文件校验值。输出保存在 `dist/`。构建完成后会检查签名、对齐、权限、内置资源和 ZIP 文件内容。

首次自行打包时，脚本在当前 Windows 用户的 `%LOCALAPPDATA%\MechanicsReview\signing` 创建或使用本机签名，口令由 Windows DPAPI 保护。请保留本地签名，勿将密钥或受保护的口令放进仓库。后续构建会比对本机生成的 `android/signer.sha256`。自行签名的安装包不能直接覆盖不同签名的应用，卸载前请先导出复习进度。

## 验证

按[测试说明](../tools/README.md)准备 Playwright 和 Edge。运行 `python android/test_assets.py` 与 `node android/test_apk.cjs`，从已签名 APK 提取真实资源并检查网页交互。系统返回、文件选择、应用重启和打印预览可在安卓设备或模拟器中验证。
