# iOS 文件导入、退登与进度修复

版本保持 1.1.15-aoki；仅更新 fork 的 feature/ios-liquid-glass-1.1.9 分支，不创建 Release，也不提交到上游。作者统计继续开启。本地错题内容分类／空头题来源清单未包含在此次提交中。

## 修复

1. 移除强制使用 UIDocumentPicker(.item) 的 WKUIDelegate 自定义上传面板，恢复 iOS WebKit 的照片图库、相机及文件入口；导出保存仍使用原来的系统文件面板。
2. iOS 在重置或移除 file input 前复制所选文件，避免文件引用过早失效。iCloud 尚未下载或不可读取时明确提示。HEIC 等系统能解码的照片在本机转为 JPG，原照片不修改。
3. 远程 Blob/File 上传直接读取原始对象并分为最多 192 KiB 的数据块，避免读取 Request.body 时的 NotFoundError；保留 MIME、Date、取消及原生主机限制。
4. 认证操作按会话代次隔离，退出取消旧请求及旧认证结果；记住密码仍用于手动登录表单。退出清理保活页面。
5. 忽略 iOS 已关闭 guest 的迟到导航失败和正常取消，加载成功恢复主网页。上传进度只在显示时保留一位小数。

## 回归

- npm run test:login：记住密码与 9 项会话／进度回归。
- npm run test:ios：31 项网络桥检查、3 项导入生命周期检查，以及 OSS／图库／发行配置检查。
- vue-tsc --noEmit -p tsconfig.json：类型检查。
- 前一轮编译后 Windows WebView2 215 项回归通过；本轮 iOS 原生选择器、HEIC 解码及真机上传需由 macOS/Xcode 或真机验证。
- 新增 XCTest：testLogoutKeepsLoginFormAndGuestNavigationUsable、testNoteImageUploadOffersSystemPhotoLibrary；纳入 iPhone 与 iPad 模拟器列表。

恢复系统选择器的依据：[Apple WKUIDelegate 文档](https://developer.apple.com/documentation/webkit/wkuidelegate/webview(_:runopenpanelwith:initiatedbyframe:completionhandler:))。文档说明 iOS 不实现此自定义方法时默认启用文件上传；WebKit 源码注明其行为与 Safari 一致。

手动测试：资源 → 笔记 → 图片上传 → 选择图片 → 照片图库，多选后应出现图片列表；PDF 上传选择文件后旋转、预览并上传，不应再显示 The object can not be found here。
