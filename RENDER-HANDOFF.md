# CourseLens 换机渲染交接

此分支 wip/learning-flow-297s 保存的是已剪辑、尚待完整渲染及验收的 4 分 57 秒版本。请保留现有设计、节奏、字体、配乐和真实 UI。不要把主分支合入本分支。原 out 下的 MP4、放映页、校验文件、质检报告和 design/独立终检.md 属于之前版本，不能据此判定本版已完成。

## 新机器操作

使用 Node.js 22、Git、Git LFS。新克隆可在已获授权的账号下执行以下命令。已有此分支的独立工作区可从 git lfs pull 开始。

~~~sh
git lfs install
git clone --single-branch --branch wip/learning-flow-297s https://github.com/0Oqg/CourseLens-Film.git CourseLens-Film-297
cd CourseLens-Film-297
git lfs pull
node scripts/preflight.cjs
npm ci
npm run check
npm run render:pair
~~~

Windows PowerShell 如果拦截 npm.ps1，可使用 npm.cmd。每一步通过再继续。首次安装依赖和 Remotion 浏览器可能需要联网。不要沿用原电脑的 REMOTION_BROWSER_EXECUTABLE、FFMPEG 路径或 build 缓存。无需原始 PDF、业务应用、模型密钥、video-shotcraft 安装目录或人工重建素材。不要外发课程资料或调用付费模型。

渲染脚本先检查素材，再从 src/index.ts 重新打包一次，顺序渲染 CourseLens 的两种音轨，最终以主片视频流和独立纯拟音音轨无损封装第二版。默认并发 4。内存紧张时在 remotion.config.ts 减少并发，保留 scale=1 和原画质。脚本会覆盖 out/297s 下的同名输出。不要使用旧批处理、补帧、低分辨率中间片或旧版片尾。

## 验收

- 用 ffprobe 核对 out/297s/CourseLens.mp4 与 out/297s/CourseLens-SFX.mp4 均为 H.264、1920×1080、30 fps、8910 帧、画面 297 秒，音轨为立体声 AAC。编码填充可能略微延长音轨。检查两版视频流哈希一致，主片有配乐与拟音，纯拟音版保留操作声，无旁白。
- 依据 src/timeline.json、src/direction.ts 和 design/决定版剪辑表.md 抽查动作前后、字体、字幕裁切、光标、片尾及音画同步。不要套用旧版固定帧号。新时间轴含 34 镜头、86 条拟音。
- 重点连看 02:05–04:16。跟随同一条《一次登录，两张图》，看清助教草稿、个人编辑、关联第 27–28 页、保存、02:40 列表展开、02:47 从笔记加入复习并选日期、02:59 侧边栏本页复习、03:09 复习中心里的同一笔记、03:25 从该笔记进入自测、配置、作答、交卷、解析和 04:09 回到课件。保持动作连续，别缩短为功能快剪。
- 交付前在 out/297s 内用新版时间轴更新放映页与章节、封面及 SHA256，保留旧文件作对照。报告本机文件路径、实际参数和未验项。未经要求不要上传成片、推送主分支或合并分支。

本地图片为真实 CourseLens 前端采集，模型回答、识别、题目与学习记录为离线演示数据。评语截图带班组标识，按课程授权范围使用。
