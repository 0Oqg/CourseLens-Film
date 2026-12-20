# CourseLens 拟音来源与剪辑记录

10 条声音均来自 Freesound 的 CC0 1.0 高质量 MP3 预览。原始下载文件与许可核验记录保存在同级的 sfx 目录。此处的 WAV 为加工后的工作文件。

所有工作文件保留原声道布局，统一为 48 kHz、24 位 PCM，样本峰值为 −2 dBFS。键盘取 0.080 至 1.585 秒的连续敲击，划线取 0.200 至 0.510 秒的第一笔，两处均作短淡入淡出。其余声音完整保留。

每 10 毫秒计算一次所有声道的均方根。峰位取最大能量窗的中心，打字声单独用首次按键的起音对齐。下列帧数按每秒 30 帧换算，输出编码的延时另行测量。

|工作文件|Freesound 来源|作者|时长（秒）|能量峰（帧）|对齐点（帧）|播放窗口（帧）|
|---|---|---|---:|---:|---:|---:|
|click.wav|[Mouse 2 Button Fast Click](https://freesound.org/people/aphom000/sounds/687107/)|aphom000|0.240917|4.350|4.350|8|
|click2.wav|[AA Foley Mouse Click Central.wav](https://freesound.org/people/Pepe827/sounds/596879/)|Pepe827|0.334146|1.350|1.350|11|
|air.wav|[UI Hover Micro Swish](https://freesound.org/people/Qvantor/sounds/878248/)|Qvantor|0.215938|1.050|1.050|7|
|keys.wav|[keyboard typing](https://freesound.org/people/miyuki.y/sounds/786019/)|miyuki.y|1.505000|16.650|1.410|46|
|paper.wav|[Turning a page in a book](https://freesound.org/people/pierreluclandry/sounds/840192/)|pierreluclandry|2.368438|10.650|10.650|72|
|page.wav|[Single Page Turn](https://freesound.org/people/esperantist/sounds/885858/)|esperantist|1.114562|27.750|27.750|34|
|pencil.wav|[Underlining Stroke on Paper](https://freesound.org/people/zembacraftworks/sounds/428338/)|zembacraftworks|0.310000|6.450|6.450|10|
|rise.wav|[Cinematic Riser #3 subtle](https://freesound.org/people/BeaconStudio/sounds/859482/)|BeaconStudio|3.000000|68.550|68.550|90|
|hit.wav|[Sound Design Elements Impact SFX PS 084](https://freesound.org/people/AudioPapkin/sounds/812750/)|AudioPapkin|1.760000|5.250|5.250|53|
|glass.wav|[UI Hover Glass Ping](https://freesound.org/people/Qvantor/sounds/878247/)|Qvantor|0.404646|0.150|0.150|13|

每项的授权链接、处理区间、增益、处理前后 SHA-256 及重新解码的测量值见 audio-manifest.json。离线重建请运行 `python scripts/tutor-foley.py`。
