# ZhongYuToolBox · Windows / Android / iOS aoki edition

> [!IMPORTANT]
> **本仓库已停更。** 最新版本请见 [Loshop-Studio/ZhongYuToolBox_Next](https://github.com/Loshop-Studio/ZhongYuToolBox_Next)。

基于 [Loshop-Studio/ZhongYuToolBox_Web](https://github.com/Loshop-Studio/ZhongYuToolBox_Web) 的独立 Windows / Android / iOS 改造版。原作者 **Loshop**；新增 co-author **aoki**。感谢原作者及所有贡献者，保留原有“支持作者”入口与捐赠对象。本 fork 不代表中育官方或原作者发布。

## **如何在应用内反馈问题**

### **桌面端：左侧菜单「关于应用」→「问题反馈」**
### **iPhone / iPad / Android：底部「我的」→「关于应用」→「问题反馈」**

1. **按上面的路径打开应用里的「问题反馈」页面。**
2. **填写「操作步骤」「预期结果」和「实际结果 / 报错」，准备好报错截图。**
3. **点击「复制反馈信息」，将反馈内容和截图发送到页面显示的 QQ 交流群；也可点击「在 GitHub 提交问题」，补充内容后提交 Issue。**

反馈入口已包含在 Windows / Android 1.1.15 正式版与 iOS 1.1.15 Beta 3 中。反馈页面会自动带上应用版本、运行平台和系统 / 浏览器信息，不自动提交账号或学习资料。页面显示的 QQ 交流群为 `1067807011`。

<p><img src="docs/screenshots/iphone-feedback-beta2.png" alt="1.1.14 Beta 2 实际 iPhone 应用内问题反馈入口" width="300"></p>

**Android 滚动修复（2026-10-06）**：1.1.14 正式页的 APK 已替换，版本号保持不变，请重新下载安装。「关于应用」的检查更新、问题反馈、使用说明与致谢现在可正常上下滑动，反馈页底部的「复制反馈信息」可完整显示；其他个人工具页面也恢复外层滚动。笔记预览、画板与选课仍保留自己的工作区布局，作者统计保持开启。

**Android 上传修复（同日追加）**：修复 OSS 返回 `403 / OSS authentication requires a valid Date`。Chromium 会从 `Request` 中删除 `Date` 请求头，原生网络桥现在保留与签名完全一致的日期。正式 APK 已再次替换，仍为 1.1.14，需重新下载覆盖安装；滚动修复保留。

**Android 加密 PDF 上传修复（同日追加）**：带加密标记但不需要打开密码的 PDF，改为在本机逐页渲染成未加密的兼容 PDF 后上传，修复 `PDFDocument.load is encrypted`。保留完整可见页面，竖页逆时针旋转 90°，原文件不变；此兼容流程会将页面栅格化，普通 PDF 仍保留矢量处理方式。需要打开密码的文件会提示先在阅读器中打开并另存为无需打开密码的副本。APK 仍为 1.1.14，请重新下载安装。

**加密 PDF 回归截图**：独立原生 Android 测试包使用合成文件，验证 RC4、AES-128、AES-256 的四页内容、方向、四角完整性与原文件不变，并核查需要密码时的中文提示。下方两张页面分别是加密原文旋转后的画面与转换结果，无真实账号或云端写入；正式 APK 不包含测试页及样本。

<p><img src="docs/screenshots/android-encrypted-pdf-qa.png" alt="原生 Android 加密 PDF 转换回归全部通过，合成测试页面完整且未裁切" width="300"></p>

**Android PDF 兼容修复（2026-10-07）**：修复较旧 Android WebView 提示 `Promise.withResolvers is not a function`、导致 PDF 预览或本地处理失败的问题。PDF.js 主包与独立解析 worker 统一使用官方 legacy 兼容版。现有 1.1.14 APK 已再次替换，请重新下载覆盖安装；此前的加密 PDF、OSS 日期与滚动修复保留，作者统计继续开启。

**缺失 API 回归截图**：独立原生 Android 测试包在页面和真正的模块 worker 中主动移除 `Promise.withResolvers`，验证兼容包恢复该 API 后仍可转换、渲染三类加密 PDF。截图使用合成页面，不含真实账号或云端写入；这是缺失 API 的模拟测试，不等于已测试所有旧版 WebView。

<p><img src="docs/screenshots/android-pdf-webview-qa.png" alt="Android 主线程与独立 worker 缺少 Promise.withResolvers 时，PDF 本地转换回归全部通过" width="300"></p>

下面是在 Android 模拟器中安装本次正式签名 APK 后的实际截图：左侧为反馈页顶部，右侧为滑动到末尾后的复制按钮，无需登录。

<p><img src="docs/screenshots/android-feedback-scroll-top.png" alt="Android 1.1.14 正式 APK 的问题反馈页顶部" width="260"> <img src="docs/screenshots/android-feedback-scroll-bottom.png" alt="Android 1.1.14 正式 APK 滑动到反馈页末尾，复制反馈信息按钮完整显示在底栏上方" width="260"></p>

**上传回归测试截图**：以下为独立 Android 测试包的诊断页，不是业务界面。通过真实 WebView 与原生 HTTP 连接本机模拟 OSS；左侧旧桥复现缺失 Date 的 403，右侧修复后验证 ZIP、JPEG、WebP 的签名、日期及完整 600 KB 文件内容。使用测试凭据，无真实云端写入；正式 APK 不包含这些测试页或测试服务器配置。

<p><img src="docs/screenshots/android-oss-date-before.png" alt="Android 旧网络桥在本机模拟 OSS 复现 Date 缺失导致的 403，独立测试包" width="260"> <img src="docs/screenshots/android-oss-date-after.png" alt="Android 修复后的网络桥通过三种文件的日期、签名及字节校验，独立测试包" width="260"></p>

## 下载与安装

[Windows / Android 最新正式版](https://github.com/nickfox395/ZhongYuToolBox_Web/releases/latest) · [开发中的三端源码](https://github.com/nickfox395/ZhongYuToolBox_Web/tree/feature/ios-liquid-glass-1.1.9) · [原作者项目](https://github.com/Loshop-Studio/ZhongYuToolBox_Web)

当前 Windows / Android 正式版为 **1.1.15-aoki**；iOS 同为 **1.1.15**，独立 **Beta 内测**发布。Windows 提供安装程序和便携包，Android 提供 APK，iPhone / iPad 的未签名 IPA 仅放在 [iOS 1.1.15 Beta 3 内测页](https://github.com/nickfox395/ZhongYuToolBox_Web/releases/tag/v1.1.15-ios-beta3)，不放入正式版下载。保留云笔记高清矢量 PDF、SVG / ZIP 导出与所有既有功能。

| 平台 | 下载文件 | 安装方式 |
| --- | --- | --- |
| Windows 10/11 x64 | `Windows-x64-Setup.exe` 或便携 ZIP | 运行安装程序；便携版完整解压后打开 exe，需要系统 WebView2 Runtime |
| Android 8.0+ | `Android.apk` | 在 Android 设备打开 APK，按系统提示安装，需要较新的系统 WebView |
| iPhone / iPad · iOS 16+ | `1.1.15-iOS-beta3-unsigned.ipa` | 未签名包需自行签名（如爱思助手）后安装，并在设备设置中完成信任；iOS 26 使用系统 Liquid Glass 导航 |

安装包不包含账号、密码、Token 或个人笔记。Windows 同一系统用户的不同便携版本复用 `%LOCALAPPDATA%\ZhongYuToolbox-aoki-WebView2` 的既有登录缓存；自动登录不等于账号被打进安装包。

## Windows 自定义主题（2026-11-28）

Windows 版新增「自定义主题」：左侧菜单「自定义主题」，或点顶栏右侧的画笔按钮进入。

- **界面字体**：中文与英文可分别设置。读取本机已安装字体（WebView2 原生 `listFonts` 字体集合，无需联网或额外权限），可搜索选择，也可直接输入任意已安装字体名称；英文优先渲染 Latin 字符，中文渲染汉字，未安装时自动回退到系统字体。
- **背景与文字颜色**：取色器或 `#RGB` / `#RRGGBB` 输入，卡片、输入框、菜单和弹窗会在所选颜色上自动派生明暗层次，并显示 WCAG 对比度等级。
- **立即生效、本机保存**：修改后立刻应用并写入本机 `localStorage`，刷新或重启仍保留；关闭开关恢复浅色 / 深色外观，「恢复默认外观」清除自定义设置。
- 设置只影响本机界面，不写入账号、不同步其他设备，也不会修改笔记内容。

<p><img src="docs/screenshots/windows-custom-theme.png" alt="Windows 版自定义主题页面：选择已安装字体，深色背景与浅色文字实时生效" width="640"></p>
<p><img src="docs/screenshots/windows-custom-theme-colors.png" alt="自定义主题的快速配色、对比度提示与界面预览" width="640"></p>

验证：WebView2 壳构建时 `--self-test` 覆盖原生字体枚举；主题页在 Edge（与 WebView2 同内核）加载 WebView2 构建产物完成 20 项交互回归，证据见 [功能核查记录](docs/FEATURE_VERIFICATION.md) 与 [windows-custom-theme-20261128.json](docs/verification/windows-custom-theme-20261128.json)。

## 2026-10-18 · 退登、相册与上传修复

**Windows / Android 正式版仍为 1.1.15，请重新下载附件覆盖安装；iOS 独立发布 [1.1.15 Beta 3](https://github.com/nickfox395/ZhongYuToolBox_Web/releases/tag/v1.1.15-ios-beta3)，内部构建号 10115.3，继续作为 Pre-release 内测。**

- 三端云笔记 PDF、图片及批量队列上传进度保留一位小数。
- 修复退出后旧刷新、自动登录和迟到请求恢复旧会话的问题；退出清理页面缓存，主动记住的密码仍可填入登录表单。
- iOS 恢复 WebKit 系统照片／文件选择器；先复制所选文件再清空输入框，避免文件引用失效；原生上传桥直接分块读取 Blob/File，处理 Request 正文流的 NotFoundError。
- Windows 提供安装程序／便携包，Android 沿用原签名；iOS IPA 仍需自行重新签名。作者统计保持开启，本地错题分类体验功能不在发行包内。

安装包来源、文件摘要见 Release 附件的 BUILD_INFO 与 SHA256SUMS；本次源码为 [3860024](https://github.com/nickfox395/ZhongYuToolBox_Web/commit/3860024925407373f423f905b6cbedbbe31e059a)。

**iPad 相册入口实装截图**：在 iOS 26 模拟器运行 Beta 3，点击图片上传区域后显示系统「Photo Library / Choose Files」菜单，进度显示为一位小数。相册入口、上传转换及横屏回归通过；退登后切换底栏的原生用例尚未通过，iOS 仍为 Beta，不代表真机上传已全面验证。

<p><img src="docs/screenshots/ipad-photo-library-1.1.15-beta3.png" alt="1.1.15 Beta 3 在 iPad 模拟器中打开系统照片图库选择菜单" width="520"></p>

## 1.1.15 · 高清笔记修复（2026-10-07 追加）

Windows 安装程序、便携包和 Android APK 已重新打包替换，**版本号保持 1.1.15，请重新下载安装**；iOS 下载更新后的 **1.1.15 Beta 2**（内部构建号 `10115.2`），继续内测。

整本笔记的 `page_router.bin` 原来指向 UUID 页面目录，但本地虚拟文件系统已改用页码目录，导致高清预览误报「该页缺少 snapshot.bin」。现在按实际目录读取，保留笔迹、文字、图片、MDB 资源及 PDF / SVG 导出；不修改原始云端笔记。

Windows 原生 WebView2 的 183 项检查与 Android WebView 的 23 项笔记检查通过；iPhone 和 iPad 的 iOS 模拟器 WKWebView 回归覆盖高清第一页、翻页和混合页导出，[macOS 构建与模拟器测试记录](https://github.com/nickfox395/ZhongYuToolBox_Web/actions/runs/37569342316)。测试使用合成资料，不向真实账号写入。原有功能和作者统计保留。

**本次 iPad 横屏回归截图**：iOS 26 模拟器安装本次原生测试构建后的实际截图；数据为合成专栏，检查内容区、栏目列表和底部原生导航完整显示。正式 IPA 不包含测试资料。

<p><img src="docs/screenshots/ipad-landscape-column-1.1.15-beta2.png" alt="1.1.15 Beta 2 的 iPad 横屏专栏布局原生回归，合成测试资料" width="860"></p>

## 1.1.15 · 修复凌晨上传 403

- 上传目录原来使用 UTC 日期，北京时间 00:00—08:00 会落在前一天，与官方 STS 授权目录不一致，出现 `AccessDenied / Access denied by authorizer's policy`。现在固定按北京时间（UTC+8）计算授权日期，优先读取 STS 响应的服务端 Date，不受设备所在时区影响。
- 同一份笔记复用一次 STS 临时授权和一个目录；上传跨过午夜时，全部页面与资源仍在同一根地址。临时授权过期则提示重试，不静默切换到另一天的目录。其他单文件上传同样使用北京时间日期。
- OSS 签名请求头的 Date 保持 GMT 协议格式；真实上传返回的学校桶地址继续用于笔记资源引用。作者统计保持开启，两份发行包各自使用对应仓库的更新与反馈入口。
- Windows / Android 发布 1.1.15 正式包，iOS 发布 **1.1.15 Beta 1**（构建号 `10115.1`），保留此前上传、旧 WebView、加密 PDF、滚动及既有功能修复。旧版本凌晨报错的用户需要重新下载安装。

回归包含 Android、iOS、WebView2、H5+ 和浏览器五种路径：00:00 / 08:00、跨午夜、闰日、跨年、三种设备时区、服务端时间与授权过期，共 130 次通过模拟授权策略的上传。测试验证路径、签名和文件字节，不向真实账号写入资料；这不是凌晨真实学校服务的在线联调记录。下方旧截图保留实际拍摄版本，1.1.15 未改变界面布局。

**1.1.15 Android 正式 APK 启动实测**：在 Android 模拟器覆盖安装签名发行包后截取的未登录资源页，非设计稿、不包含测试资料。安装后的 versionName 为 `1.1.15-aoki`、versionCode 为 `1011501`；此图用于确认正式包能启动，不作为凌晨云端上传成功的证据。

<p><img src="docs/screenshots/android-1115-native-launch.png" alt="1.1.15 签名 Android 正式 APK 在模拟器中启动的未登录资源页" width="300"></p>

**1.1.15 iOS Beta 1 原生启动实测**：GitHub macOS / Xcode 构建的应用在 iOS 26 的 iPhone 17 Pro 模拟器中运行，使用 UIKit 原生底栏和 WKWebView，截图为未登录资源页，不包含真实账号。5 项 iPhone 测试与 1 项 iPad 横屏测试全部通过，涵盖上传转换与传输、原生导航、画板编辑、专栏和反馈；[构建与测试记录](https://github.com/nickfox395/ZhongYuToolBox_Web/actions/runs/37557523639)。模拟上传使用合成资料，不能替代凌晨真实学校服务的联调。

<p><img src="docs/screenshots/iphone-1115-beta1-native-launch.png" alt="1.1.15 Beta 1 原生 iPhone 应用在 iOS 26 模拟器中启动的未登录资源页" width="300"></p>

## iOS 1.1.14 Beta 2 · 移动端紧凑布局

主版本保持 **1.1.14**，应用内显示 **1.1.14-ios-beta2**，内部构建号 **10114.3**。Android 1.1.14 正式页的 APK 同步替换为这次移动布局；Windows 附件保留原版本。

- 顶部品牌、大标题和重复说明合并为一行，分类栏与正文的间距缩短；笔记、文章和画板详情页合并重复标题 / 返回栏。
- Android 普通底栏约 55 CSS 像素高；iOS 保留 Apple 原生底栏、搜索与返回，按实际高度避让。主要导航按钮的触摸区域仍至少为 44 像素。
- 云笔记减少列表内边距，长列表最后一项可完整滚动到导航栏上方；专栏、选课与详情使用剩余高度。
- 保留浅色 / 深色 / 跟随系统、作者统计、HTTPS OSS 上传、WebP 本地编码、端口冲突修复、笔记矢量导出与既有功能。

原生 iPhone 测试覆盖专栏内容可见范围、原生导航、文章图片、画板编辑、上传及反馈；iPad 测试覆盖横屏完整尺寸与底栏位置。测试素材为合成内容，云端写入被模拟，未使用真实账号上传或删除资料。

本仓库与上游分别发布 iOS Pre-release；fork 与上游发行包均保留并启用作者统计，并使用各自仓库的更新及反馈入口。两份包保留本版移动 UI，未覆盖上游主分支代码。

## 实际运行界面

以下是实际运行截图，不是设计稿。iPhone / iPad 截图已更新为 **1.1.14 Beta 2**，来自 iOS 26 模拟器中的 **UIKit + WKWebView** 应用；Android 截图为本次 **1.1.14** 原生壳，登录后的列表使用独立 QA 包的离线测试资料，正式 APK 不包含这些资料。Windows 旧截图保留并标明版本。截图不展示真实账号和学习资料。

**移动端工作区**：一行标题、更紧凑的分类与底栏；iPhone 专栏、Android 云笔记浅色与深色。

<p><img src="docs/screenshots/iphone-compact-column-beta2.png" alt="1.1.14 Beta 2 iPhone 原生应用紧凑专栏工作区，离线测试文章" width="260"> <img src="docs/screenshots/android-light.png" alt="1.1.14 Android 原生壳紧凑云笔记工作区，离线测试数据" width="260"> <img src="docs/screenshots/android-dark.png" alt="1.1.14 Android 原生壳深色云笔记" width="260"></p>

**Android 笔记预览**：详情页保留一条操作栏，预览与翻页使用剩余空间；列表末项也可完整显示。

<p><img src="docs/screenshots/android-note-detail-light.png" alt="Android 一条笔记标题操作栏与矢量预览，离线测试笔记" width="260"> <img src="docs/screenshots/android-notes-bottom-light.png" alt="Android 长列表最后一项与操作按钮完整显示在底栏上方" width="260"></p>

**iPhone 未登录首页**：浅色 / 深色与 Apple 原生底栏。

<p><img src="docs/screenshots/iphone-light.png" alt="1.1.14 Beta 2 iPhone 浅色未登录资源页与原生底栏" width="260"> <img src="docs/screenshots/iphone-dark.png" alt="1.1.14 Beta 2 iPhone 跟随系统深色" width="260"></p>

**iPhone 画板回复**：实际输入文字、撤销并重做后的画布，缩放为正数。

<p><img src="docs/screenshots/iphone-board-reply.png" alt="iPhone 实际 WKWebView 画板回复与文字编辑" width="300"></p>

**iPad 竖屏**：完整资源页及 Apple 原生底栏。

<p><img src="docs/screenshots/ipad-light.png" alt="iPad 竖屏资源页" width="620"></p>

**iPad 横屏 · 1.1.14 Beta 2**：截取整个模拟器屏幕，分别核查专栏列表、文章图片和“我的”页面；内容可正常滚动，四个原生标签在屏幕底部。浅色和深色截图独立标注，避免将 Windows 界面误认为 iPad。

<p><img src="docs/screenshots/ipad-landscape-column-light.png" alt="iPad 横屏浅色专栏列表，完整屏幕" width="900"></p>

<p><img src="docs/screenshots/ipad-landscape-article-light.png" alt="iPad 横屏文章及通过原生网络加载的图片" width="900"></p>

<p><img src="docs/screenshots/ipad-landscape-my-light.png" alt="iPad 横屏浅色我的页面，长列表可滚动" width="900"></p>

<p><img src="docs/screenshots/ipad-landscape-my-dark.png" alt="iPad 横屏深色我的页面与原生底栏" width="900"></p>

**Windows**：云笔记与关于应用，重新拍摄完整视口；检查更新截图摄于 1.1.13 正式版；下方新增 1.1.14 笔记导出实测截图。

<p><img src="docs/screenshots/windows-notes.jpg" alt="Windows 云笔记与批量整理入口，离线演示数据" width="900"></p>

<p><img src="docs/screenshots/about-update.jpg" alt="关于应用与 GitHub 检查更新" width="900"></p>

<p><img src="docs/screenshots/note-vector-export.png" alt="1.1.14 云笔记高清预览与 SVG / PDF 导出菜单，离线测试笔记" width="900"></p>

<p><img src="docs/screenshots/remember-password.png" alt="1.1.14 登录页记住密码选项，空表单无真实账号" width="900"></p>

## 移动端导航

底部统一四组：**资源、测评、问答、我的**。资源包含笔记、专栏、课程及选课；测评包含作业与官方错题本；问答进入随身答；我的集中账号、外观、图库、应用下载、其他工具和关于应用。

iPhone / iPad 使用 **Swift + UIKit + WKWebView**。业务前端从包内资源加载，iOS/iPadOS 26 的底栏、搜索与返回控制使用 Apple 原生组件；较旧系统使用兼容导航。Android 使用原生 Android WebView，沿用同一分组 UX，使用普通移动底栏。APK 下载仅用于 Android，不能在 iOS 安装。

`npm run test:ios` 验证桥接与 OSS；`npm run build:ios` 在 macOS / Xcode 26+ 生成未签名 IPA；Windows 可运行 `npm run build:ios -- --web-only` 检查前端。云端构建见 **Build iOS IPA**。完整构建与签名步骤见 [iOS 说明](https://github.com/nickfox395/ZhongYuToolBox_Web/blob/feature/ios-liquid-glass-1.1.9/native-ios/README.md)。

## 1.1.14 新增：云笔记矢量导出

Windows / Android / iPhone / iPad 版本统一为 1.1.14-aoki，源码位于 `feature/ios-liquid-glass-1.1.9`。

- 适配上游 npm `ezy-board-viewer@0.1.2`，替代仓库内嵌源码；安装依赖时自动应用兼容补丁，保留随身答 SVG / MP4 导出、取消和重试能力。
- 云笔记可切换截图预览与高清矢量预览；旧版笔触、新版 MDB、文字与页内图片按需读取。混合笔记保留全部页序，移动端使用一个翻页栏。
- 笔记预览页点击导出按钮（移动端右上角「⋯」），可保存当前页 SVG、全部页面 SVG（ZIP）或高清矢量 PDF。SVG 保留笔迹路径和文字，图片内联以便离线打开；截图页明确标注为位图，混合笔记保留全部页序和原始页面尺寸。
- 新增笔记矢量 PDF 导出，随包提供 HarmonyOS Sans SC 中文字体；不可渲染的矢量页回退到官方截图，缺失整页时明确报错，不静默漏页。
- 登录页新增「记住密码」，仅在成功登录后按勾选状态保存在本机；退出登录清除会话但保留主动记住的凭据，取消勾选立即清除密码。
- 保留 aoki 界面、浅色/深色/跟随系统、三端原生壳及全部既有功能；错题本继续使用思源宋体与原有题目/答案分区排版。
- 从本次 iOS Beta 1 及后续版本起，作者用户量统计默认启用；原接口合约不变，统计失败不影响登录。

## 1.1.13 新增：随身答画板与关于应用

- 在随身答回复下打开「查看 / 导出画板」。静态画板可在本地导出 SVG，多页纵向合并且图片内联；录制可回放，并选择 960p / 1280p / 1920p 长边导出 MP4。录制也可导出最终画面 SVG。
- 沿用原作者 `ezy-board-viewer` 组件，MP4 使用 WebCodecs / H.264，本地处理后进入系统保存流程，不为了导出重新上传 OSS。没有视频编码能力时仍可导出 SVG；没有 AAC 编码能力时会提示视频无音轨。实际音画同步仍取决于原始录制时间轴。
- 导出可取消，离开页面会停止下载与编码；多页不同尺寸会居中留白，编码器在成功、失败和取消后释放。
- 修复 iOS 画板回复出现负缩放值、绘图区只剩横条：有效容器尺寸才参与缩放，画布尺寸同步更新，并提供移动触摸绘图区域；文字编辑与颜色变化进入撤销历史，重做恢复实际内容。
- 桌面「关于应用」合并检查更新、支持作者、使用说明、功能说明与致谢；移动端在「我的 → 关于应用」。保留 Loshop 的支持入口与原有捐赠对象。
- 手动查询本 fork 的 GitHub 最新正式版，显示版本功能说明和对应平台下载文件，跳转 GitHub 完成下载。上游版本查询上游仓库。不会自动下载安装，也不会把学校账号或 Token 发给 GitHub。

## Windows 版本

- 支持导入用户提供的最新 APK / ZIP，按摘要识别 7 个应用，分别展示在线与本地版本，并离线另存为。图库集成在中育桌面。使用方式见 [OFFICIAL_APPS.md](https://github.com/nickfox395/ZhongYuToolBox_Web/blob/feature/ios-liquid-glass-1.1.9/OFFICIAL_APPS.md)。
- 图库支持选中移至官方回收站、恢复及永久删除；请求合约来自中育桌面 APK，删除前确认并重新核对图片状态。
- 新增「中育应用下载」：从当前学校官方 `AppStore/CheckUpdateAsync` 更新接口查询优课畅学等常用学生应用（`appType=0`），无需领创绑定。支持名称筛选、完整包名查询、进度与取消、文件大小 / APK 结构检查及 SHA-256 摘要。APK 从官方地址下载到本机，安装与课程权限由平板和学校控制。此列表不是官方商店的完整目录；摘要用于传输校验，不代替官方签名验证。

- WPF 原生窗口 + 系统 WebView2，发布包不包含 Electron / Node。
- 得意黑字体，灰紫／暖白配色，浅色／深色／跟随系统模式；收起侧栏图标居中；侧栏与页面增加过渡，尊重减少动态效果设置。
- PNG、JPG、WebP 在本地合成 PDF，可重排图片和逐张逆时针旋转；竖版 PDF 自动逆时针 90°，整页保留，不裁切原文件。
- 云笔记重命名、移至官方回收站、查看回收站、单条 / 多选永久删除和批量移动文件夹；移动保留最新名称与版本，逐条反馈结果。
- 一次多选 PDF，每个文件独立命名并按队列上传；失败可单独重试，成功文件不重复提交；新一轮选择自动更新默认名称。
- 新的紫色笔记图标，SVG 源文件及生成 Windows 多尺寸图标的脚本随源码提供。
- 新测评默认打开已完成作业；当前页自动读取题目分析并按学生 ID 识别本人错题，直接在列表显示加入官方错题本按钮；翻页自动继续，读取失败可刷新重试。写入前重新核对官方状态去重。没有独立的本地错题本界面。
- 测评详情只在当前页面加载，离开时取消请求，拒绝无效编号并忽略迟到响应，修复返回列表后的 `id=NaN` 错误。
- 官方错题本可导出选中题目或本科全部题目为 A4 PDF。全部题目连续编号在前，答案与解析另起一页，编号对应；思源宋体约 12 磅，紧凑排版，长题利用剩余空间自动续页。LaTeX 公式用随包 KaTeX 在本地排版，主字号与正文一致，上下标保留数学比例；公式图片带有 LaTeX 源码时重新排版，其他图片保留题目声明的像素或 em 显示尺寸。
- 官方错题本支持单题删除与多选删除，确认后按实际条目 ID 提交，服务端拒绝时保留界面题目。
- 选课嵌入预加载官方加密学生资料，修复初始化竞争；提供重新加载、超时和网络失败提示。
- 登录、文件及测评接口直连官方服务，本 fork 从 iOS Beta 1 及后续版本起默认启用作者统计，移除版本／风控服务依赖；上游 PR 保留并启用作者用户量统计，见 [UPSTREAM_PR.md](https://github.com/nickfox395/ZhongYuToolBox_Web/blob/feature/ios-liquid-glass-1.1.9/UPSTREAM_PR.md)，分享改为本地加密文件。

删除合约来自用户提供的官方 APK，异常与取消路径使用离线模拟验证，没有为测试删除真实账号的错题、笔记或图片。图库回收站合约已从中育桌面确认。最终平板安装与导入等设备行为仍需实际设备确认。云功能仍依赖中育官方学校服务器与 OSS。

## 运行与构建

当前三端代码位于 `feature/ios-liquid-glass-1.1.9`；默认 `main` 的 README 已更新，但仍保留较早代码历史。构建当前版本前请先切换到开发分支。

Windows 10/11 x64，.NET Framework 4.8，Microsoft Edge WebView2 Runtime。解压后在完整目录运行“中育工具箱-aoki.exe”，不要只复制 exe。程序未签名。

账号缓存位于 `%LOCALAPPDATA%\ZhongYuToolbox-aoki-WebView2`，同一 Windows 用户打开不同版本的便携包会复用登录状态。此目录不在发布包内；当前实现会在本地保存 Token 和用于自动重登的账号、密码，用户中心退出登录会移除这些登录凭据。

```powershell
git fetch origin
git checkout feature/ios-liquid-glass-1.1.9
npm ci
npm run test:pdf
npm run test:linspirer
npm run dev:ww2
# 正式构建（与 build:windows 相同）
npm run build:ww2
npm run build:installer
```

构建需要 Windows 内置 C# 编译器，不需要 .NET SDK。缺少 WebView2 SDK 缓存时由脚本从官方 NuGet 下载固定版本。完整验证流程见 WINDOWS_AOKI.txt。保留上游 Android / 5+ Worker 与模板兼容性修复。

## Android 构建

原生 Android WebView 壳沿用这套 aoki 界面与业务功能，保留得意黑、紫白配色、浅色／深色／跟随系统和支持作者入口。使用资源、测评、问答、我的四组导航，适配手机与平板。支持系统文件选择器多选 PDF／图片，以及本地图片转 PDF、旋转和导出“另存为”。学校及 OSS 请求通过受限的本机网络桥处理，不需要作者服务器或电脑代理。

Android 8.0+，需要较新的 Android System WebView／Chrome。包名 `com.aoki.zhongyutoolbox`，可与原作者 APK 共存；仅申请 INTERNET 权限，不打包账号、Token 或用户笔记，也不启用系统数据备份。

```sh
npm run test:android
npm run build:android
```

需要 JDK 17、Gradle 8.14.3、Android SDK 35 / build-tools 35.0.0，详细环境和签名说明见 [native-android/README.md](https://github.com/nickfox395/ZhongYuToolBox_Web/blob/feature/ios-liquid-glass-1.1.9/native-android/README.md)。界面显示版本、Android versionName / versionCode 与包名中的版本统一读取根目录 package.json；Windows 安装版本也读取同一文件。

`dev:ww2` 编译原生窗口后启动仅监听 `127.0.0.1:5174` 的 Vite 服务，窗口加载开发页面，支持 HMR 和 WebView2 开发工具。关闭窗口或按 Ctrl+C 会停止启动器创建的服务。可用 `npm run dev:ww2 -- --port=5175` 换端口；端口被占用时直接报错，不连接其他服务。开发账号缓存单独位于 `%LOCALAPPDATA%\ZhongYuToolbox-aoki-WebView2-dev`，正式版缓存不受影响；开发产物不能打包为安装程序。

1.1.5 修复领创计算器设备号大小写问题：密码计算与联网用户查询统一去除首尾空白并转为小写，空设备号不发请求。回归使用虚构设备与用户资料。

得意黑按 SIL Open Font License 1.1 分发，授权见 public/fonts/OFL.txt。设计参考 Emil Kowalski 的 Design Engineering 和 Wise Design，UI 独立实现。

PDF 正文使用思源宋体 CN Regular（Adobe / Google），按 SIL Open Font License 1.1 原样分发；字体来源及 SHA-256 见 public/fonts/PRINT_FONT.txt，授权见 public/fonts/SourceHanSerif-LICENSE.txt。字体只在导出时载入。

PDF 数学排版使用 KaTeX（Khan Academy and other contributors），渲染代码及数学字体随包分发，无需访问公式或字体 CDN；MIT 授权见 public/fonts/KaTeX-LICENSE.txt。

## 验证范围与依赖

既往功能核查记录包括 160 条真实 Windows WebView2 断言（144 种不同检查），以及 PDF、图库、应用下载、领创、统计开关、Android/iOS 桥接与检查更新的自动化测试；另用合成录制实际编码并解码 MP4，验证多页 SVG。测试不向真实账号新增、删除或发送资料。报告见 [功能核查](docs/FEATURE_VERIFICATION.md)。本次 1.1.15 新增凌晨日期及跨午夜授权回归，验证范围见上方版本说明；不将既往完整功能核查视为本次全部重测。

Windows 安装程序完成首次安装、197 个载荷摘要、覆盖修复和卸载检查。iOS 1.1.14 Beta 2 在 iOS 26 模拟器完成 5 项 iPhone 测试与 1 项 iPad 横屏测试，包含实际 WKWebView 输入、文章图片、原生返回和导航、上传回归及应用内反馈。模拟器验证不等同于所有真机、所有学校接口均已联调。

本地界面、格式转换与导出可在本机运行；云笔记、图库、测评、错题本、随身答和课程仍依赖学校中育服务器与 OSS。GitHub 不可达时检查更新会报错，并保留发布页入口；不影响已安装应用的学习功能。iOS 原生构建由 GitHub macOS 工作流核查，Windows 环境不冒充 iPhone 真机验证。

笔记矢量 PDF 的 HarmonyOS Sans SC Regular 字体沿用上游原始 TTF；来源说明见 public/fonts/HarmonyOS_Sans_LICENSE.txt，按需载入，不改变应用界面或错题本字体。
