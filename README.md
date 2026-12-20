# CourseLens · 一次登录，两张图

**从读懂这一页，到掌握整门课。**

## 从私有仓库获取工程

请先安装 Git LFS，再用有仓库读取权限的 GitHub 账号克隆。两版 MP4 和配乐母带由 Git LFS 保存。若已克隆但大文件仍是文本指针，在工程根目录执行 `git lfs pull`。

```powershell
git lfs install
git clone https://github.com/0Oqg/CourseLens-Film.git
cd CourseLens-Film
git lfs pull
```

仓库包含已拍摄的课件画面与评语，请保持私有。整套 PDF、隔离复拍目录、依赖、缓存和交付 ZIP 仅保留在本机。克隆后可直接放映，修改工程需按下方说明安装依赖。

用 Chrome 或 Edge 双击打开 `out/放映.html`。页面从同一目录读取两个 MP4 与封面，点击章节可以跳转，切换声音会保留播放位置。建议全屏横向播放。放映无需启动应用或服务器。单独播放时用 `out/CourseLens.mp4`，需要重新配乐时用 `out/CourseLens-SFX.mp4`。

| 时间 | 画面 |
|---|---|
| 00:00 | 同一个问题先问组件图，再问动态图。回到第 27 页，最初的讨论还在。 |
| 01:19 | 老师在 Review 中提出“从学习者角度”的意见。配乐在这里收起节律。 |
| 01:43 | 学生把讲解改写成自己的笔记，安排复习，做错一道题，再翻回第 28 页核对。 |
| 03:26 | 从最近阅读回到完整工作台。04:00 出现片尾品牌。 |

## 剪辑

本机工程在 `D:/CourseLens-Film`。默认工作台为 http://localhost:5198/ ，画面、转场、文字、音乐和拟音分轨。重新打开时运行工程中的 `打开工作台.cmd`，右上角语言可切换为中文。首次打开会导入本片。先用“导出 JSON”留一份可恢复的编辑记录，再用“导出成片”保存调整后的影片。预览时间线末端有 1 秒编辑余量，实际内容 7410 帧。可以调整字卡文案、位置、颜色、时长和音量。页面截图本身的文字需在演示数据或真实组件里改，再复拍。

移机时解压 `CourseLens-Project.zip`，以 Node.js 22 和 npm 为例。在解压后的工程根目录执行以下命令。

```powershell
npm ci
npm run check
npm run dev
```

打开 Remotion Studio 中的 CourseLens 合成即可预览。首次安装会下载公开依赖与渲染浏览器。已有 Chrome Headless Shell 可通过环境变量 `REMOTION_BROWSER_EXECUTABLE` 指向本地可执行文件。若使用图形工作台，还需本地安装 video-shotcraft。直接用 Remotion 渲染无需另装该 Skill。

- `npm run render` 输出到 `out/promo.mp4`，适合先检查改动。
- `npm run render:pair` 用同一个 bundle 完整渲染两次，覆盖两个标准片名。第二次传入 `props-nobgm.json` 关闭音乐，再无损封装同一视频流和第二次渲染的 AAC 音轨。若已调整原版，请先留存。
- `npm run cues` 从当前轨道导出 `design/tracks.json`、`design/决定版剪辑表.md` 和坐标总表。时码格式为分、秒、帧。

## 文件位置

| 要调整的部分 | 入口 |
|---|---|
| 31 段顺序、起始帧和时长 | `src/timeline.json`。每段的 from 是绝对帧，改变时长后同步后续起点。 |
| 页面切换、鼠标、拉近、局部聚焦与旁题 | `src/direction.ts`。相机参数是段内帧、中心 x、中心 y、倍率和可选旋转角。旁题中成对的星号表示强调色。 |
| 纸页、视差、评语、反思、闭环与片尾 | `src/Scenes.tsx`、`src/optics.tsx`、`src/PageCam.tsx` |
| 画面层次、过渡、音轨 | `src/Film.tsx`、`src/foley.json` 与工作台映射 `src/workbench.ts` |
| 原始 UI 及切片 | `public/textures/` 与 `layout-*.json`。图像以两倍像素采集，交互坐标按 1920 × 1080 视口计算。 |
| 中文及拉丁字形 | `public/fonts/`。中文为子集。新增汉字可在有 Noto Sans SC、Noto Serif SC 可变字体的 Windows 安装 fonttools 和 brotli，执行 `python scripts/fonts.py` 重建。 |
| 原创配乐《留一个问题》 | `public/audio/score.wav`、`scripts/score/RoomForAQuestion.mid`、`scripts/score/arrangement.py` 及乐器采样。改编与重渲说明见 `design/配乐.md`。 |
| 拟音与来源 | `public/audio/foley/` 和 `public/audio/sfx/` 各含详细音频清单及许可。工作文件为处理后的 WAV，音源为 CC0 的 Freesound 高清 MP3 预览。 |
| 复核依据 | `design/独立终检.md`、`design/自检.md`、`design/决定版剪辑表.md` 与 `out/qa/`。设计稿和拍摄计划保存在 `design/`。 |

## 数据边界

课程名为“系统分析与设计”。主课件来自用户选定的 `5. Moving into Design.pdf`，原排版由 PDF.js 读取。教材栏使用同课配套讲义 `OOAD, UP and UML`，展示第 33、73 页。原文核验另经项目本地逻辑核对。教师评语截图原始尺寸为 305 × 137，原图保留班组标识，旁边另排大字。面向公众发布前请核实课件、配套讲义和评语的使用授权。

真实 React 组件在本地隔离演示环境中采集，镜头通过截图、切片、光标动画和相机运动剪辑。课程列表、对话、工具轨迹、模型配置、识别结果、学习记录、试题和答卷为固定演示数据。画面没有调用真实付费模型或外部搜索，不代表实时响应速度、模型效果或个人真实学习成绩。原课件、个人数据库和密钥均未发送给外部服务。

可编辑包自带重渲所需的全部图像和声音，以及展示页与验收资料。成片 MP4 独立交付，移机放映时将两部影片放在解压后的 out 目录。为避免夹带整套原件，`capture-kit/` 仅保留在拍摄机的工程目录。若确需重新采集，按该目录的 README 使用 `scripts/rebuild-kit.cmd`。复拍会另建目录。请勿将含课程页面的工程、源课件或审查帧上传至公共仓库。

