# 小狐练习

[打开网站](https://www.msdabc.com/) · [旧站资料](https://www.msdabc.com/archive.html)

纯静态小学数学练习应用。直接从仓库根目录发布到 GitHub Pages，保留 CNAME 和原有 docs 等目录。开发时在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 http://127.0.0.1:8000/ 。

- `practice/math.js` 定义 32 个知识点、精选教材映射、题型与本地贝叶斯知识追踪模型。模型参数为启发式设定，尚无大样本校准。教材对应范围按年级和主题组织，包含复习内容。
- `practice/app.js` 管理练习、浏览器内的家长视图和记录。练习页不调用云端模型或分析接口。练习记录保存在浏览器 localStorage，家长码仅用于防误操作。
- `practice/app.css` 包含移动端及 A4 打印样式。打印对话框选用 A4 纵向，关闭页眉页脚。
- `practice/icons.js` 使用 Lucide 图标，授权见同目录 lucide-LICENSE.txt。

发布时同步更新变更资源的版本参数，并在桌面和手机宽度测试答题、刷新、提示、家长设置和两页 PDF。原站发布提交为 `3c1190e`。
