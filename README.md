# CourseLens 产品宣传片

这是 CourseLens 的本地产品宣传片工程，使用 Remotion 和 video-shotcraft 制作。全片无旁白，以真实软件界面、真实课程课件、动态排版、原创配乐和拟音完成叙事。

## 当前成片

- 画面为 1920×1080，30 fps
- 当前版本约 4 分 57 秒，新增了从笔记保存到复习中心再到自测的完整中间过程
- out/CourseLens.mp4 是配乐与拟音版本
- out/CourseLens-SFX.mp4 是纯拟音版本
- out/qa/ 保存抽帧与检查结果

## 学习闭环镜头

学习过程围绕课程《系统分析与设计》和课件 5. Moving into Design 展开。

1. AI 助教整理当前讨论，生成结构化笔记草稿
2. 学习者编辑标题、正文、公式和关联页，并保存到课程笔记
3. 从已保存的笔记卡片打开“加入复习中心”，确认复习日期
4. 当前课件侧边栏出现复习标记，复习中心的课程列表和日历同步出现同一条笔记
5. 从复习中心选中这条笔记进入自测，设置题量与难度，独立作答并查看解析
6. 答错后回到笔记与课件原页，形成可追溯的学习闭环

这些状态全部来自本地隔离采集的真实 UI 页面。课件页面保留原始排版，视频没有制作模拟课件。

## 编辑与渲染

~~~powershell
npm ci
node_modules/.bin/tsc.cmd --noEmit
node scripts/render-stills-fast.mjs src/index.ts CourseLens out/qa/check 2940:note.png 3540:review.png 4140:quiz.png
node_modules/.bin/remotion.cmd render build CourseLens out/CourseLens.mp4 --concurrency=2 --overwrite
node_modules/.bin/remotion.cmd render build CourseLens out/CourseLens-SFX.mp4 --props=props-nobgm.json --concurrency=2 --overwrite
~~~

主要时间线在 src/timeline.json，镜头实现位于 src/Scenes.tsx，声音事件位于 src/Film.tsx。build/ 是渲染缓存，node_modules/ 是本地依赖，二者没有纳入仓库。

## 数据与隐私

课程 PDF、个人数据库、API 密钥和原始采集运行目录没有纳入仓库。capture-kit/ 也被 Git 忽略。片中模型响应、识别结果、题组和学习记录使用冻结的离线演示数据。教师评语原图带有课程环境中的班组标识，成片只适合在得到课程授权的范围内展示。

视频工程依赖本地素材目录 public/，仓库中保留用于离线复现的已采集画面和声音素材。发布前请再次确认课件原件、截图和音频素材的使用范围。
