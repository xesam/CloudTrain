# 云间列车 · 文档索引

[项目总纲 · 旅行的平静](design/README.md)

[游戏介绍与玩法](../README.md) · [版本记录](../README.md#版本记录) · [运行与试玩](../README.md#运行) · [美术风格](design/art.md) · [世界与场景设计](design/world.md)

## 知乐的旅行手记

| 季别 | 进度 | 从这里读起 |
| --- | --- | --- |
| [第一季 · 知乐的旅行手记](seasons/season-01/README.md) | 已记录 v1.0.0 至 v2.9.0 | [已走过的路](seasons/season-01/README.md#已走过的路) · [家人的故事](seasons/season-01/README.md#家人的故事) · [隐藏彩蛋](seasons/season-01/README.md#隐藏彩蛋) |
| [第二季 · 知乐开火车看世界](seasons/season-02/README.md) | [v3.3.0 尼罗河畔已通车](seasons/season-02/README.md#风把船帆吹起来了) | [首站烟雨江南](seasons/season-02/README.md#小河边的红风车) · [新车和货物](seasons/season-02/README.md#出发前) · [小河边的一年](seasons/season-02/README.md#银杏树的一年) · [山和它的倒影](seasons/season-02/README.md#山和它的倒影) · [开火车看世界](seasons/season-02/README.md#开火车看世界) · [后续计划](seasons/season-02/README.md#先修哪一段路) |

## 新内容放在哪里

| 要记录的内容 | 位置 | 写法 |
| --- | --- | --- |
| 玩家现在能体验的玩法 | [项目 README](../README.md) | 说明怎样操作、能看到什么，附代表性截图或试玩片段。 |
| 跨季沿用的设计原则 | `design/` | 按主题记录。已有[美术风格](design/art.md)和[世界与场景设计](design/world.md)，产品定位、交互和声音设计可按需补充。 |
| 某一季的旅行计划和试玩故事 | `seasons/season-01/README.md` 等 | 保留旅行手记的口吻，分开写已经开通的旅程、待尝试的想法和实际试玩反应。 |
| 多季共用的游戏内容清单 | `content/` | 需要跨季查阅时，按机车、货物、天气、目的地或角色建档，标出首次登场的季别和版本。 |
| 截图和试玩视频 | `assets/season-01/` 等 | 按素材首次收录的季别归档，分别放入 [images/](assets/season-01/images/) 和 [videos/](assets/season-01/videos/)。 |
| 第三方许可证 | [licenses/](licenses/) | 保留原文件名和路径，[构建配置](../vite.config.ts)会从这里读取许可文本。 |

## 维护约定

- **命名**　目录和文档名用小写英文，多词用连字符，目录入口统一为 `README.md`。季别用两位数字，如 `season-02`。图片与视频保留便于辨认的中文名称。
- **开新一季**　在 `seasons/` 下新建当季目录和手记，在上表补充入口与进度。季别按旅程主题划分，版本号沿用项目的 Git 标签。其他目录和文件随首份内容一起创建。
- **更新进度**　计划先写在当季手记。玩法完成后，在项目 README 更新操作说明和版本记录，在手记里补上版本、试玩片段与观察。设计原则或内容清单只维护一份，其他文档链接到对应章节。
- **复用素材**　跨季使用同一张图时直接引用原文件。例如，第二季手记引用第一季的[闪电号](assets/season-01/images/闪电号.jpg)，相对路径为 `../../assets/season-01/images/闪电号.jpg`。
- **移动或改名**　同步检查项目 README、文档索引、各季手记和设计文档的相对链接。标题变更时一并检查章节锚点，预览图片并确认视频链接能打开。
