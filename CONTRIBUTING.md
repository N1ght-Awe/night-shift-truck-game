# 一起开发《夜路快递》

## 先确定改动落在哪

| 玩家感知到的变化 | 常用入口 |
| --- | --- |
| 转向、漂移、刹车、轮胎和路况 | `game/drive.js`、`gearbox.js`、`contact.js`、`edge.js`，以及 `game/ramble/miles.cjs`、`night-miles.js` |
| 身体、抓取、绳索和货物 | `game/physics.js`、`ragdoll.js`、`elastic.js`、`glove.js`，以及 `game/ramble/traction.js`、`control-hands.js` |
| 人数、换驾驶、公共工具 | `game/ramble/lineup.js`、`free-roster.cjs`、`shared-tools.cjs`、`public-kit.js`、`small-team.cjs` |
| 手册、操作提示和画面 | `game/ramble/shortcuts.js`、`art.js`、`art.css`、`free-roster.css`、`dialogue.cjs` |
| 货站、中途站、路上订单 | `game/dispatch/` 和 `game/ramble/` 下的 `bazaar.js`、`routes.js`、`promenade.js`、`warehouse.js` |
| 单件成色、补封、车库和委托 | `game/ramble/shift.cjs`、`run-sheet.js`、`shift-desk.js`、`night-contract.js`、`shift.css` |
| 抛投、小院、手势和灯线 | `game/ramble/drop-ring.js`、`courtyard.js`、`shift-art.js`、`weather-front.js` |
| 联机货损、接线、动作与账单 | `game/ramble/fleet-bill.js`、`night-miles.js`、`shift.cjs` |
| 房间、对端同步和异地连接 | `game/ramble/car-link.js`、`room-sim.js`、`long-link.js`、`link.cjs` 和 `windows/Room*.cs` |
| Windows 窗口和内嵌页面 | `build.py`、`windows/Program.cs`、`windows/GameWindow.cs` |

## 从源码到页面

`game/ramble/build.cjs` 是当前游戏的组装入口。`base.cjs` 读入核心脚本，随后各个 `.cjs` 模块按序接入功能。部分接入点依赖上游源码的精确文字和换行。改早期函数时，在这些模块中一并查找相关的替换片段。`free-roster.cjs` 接入人数、路况和工具改动，`shift.cjs` 在其后连接发车簿、行车物理和房间协议。

## 送件和账单

- 新的货物记录在出发时和中途站付款时建立。记录跟随原来的货物对象，签收时核对是否仍在车斗。路边邮袋的奖励由 `nightMiles` 累计，长线随中途站入账，直达和联机各有独立的结算入口。
- 投递从世界坐标计算，只有房主或本机模拟可以判中。邮袋状态 0 在台上、1 牵引、2 待投、3 已完成、4 飞行、5 落地，−1 表示错过。补给箱拉上车后直接进入状态 3。
- 联机只将数字、下标与枚举写进新快照。`fleetBill` 负责检查并恢复货物、维修和投掷动作。修改网络结构时记得核对异地和局域网两个版本号。

`node game/ramble/build.cjs --inspect-assembly` 可把组装后的可读代码放到 `qa/assembled.txt`，用于定位最终执行的函数。修改请落在源文件。`bin/`、组装后的 HTML、校验输出、玩家存档和录屏不会进版本库。

## 评审时关心什么

- 角色与座位分开。车上有五个物理槽位，遍历实际参与者用 `lineup.members()`，按位置判断用 `lineup.has(i)`。换驾驶时，身份、携带物和计分要跟着人。角色数和实际操作人数也要区分。
- 房主处理模拟。客户端发送输入，房主广播状态。换人、换场景后需要隔离旧输入，尤其是油门和抓取。改快照时同步检查写入、读取、校验和版本边界。
- 路况与判定来自同一份路线数据。司机松油后应能滑停，自动挡只换挡。反复倒回同一路段不能重复拿钱。
- 区分本机、双人同屏、同机不同窗口、同一局域网和不同网络。描述实际看到的现象，未覆盖的环境直接标明。
- 尽量缩小 PR 范围。如果改到多个功能，在描述里指出影响面、兼容性及尚待确认的地方。没有运行的检查写「未运行」，不要把生成页面或单一快照当成整趟通关。

## 提交方式

从最新的 `main` 创建自己的分支，推送后向 `main` 发起 Pull Request。标题写清改变了什么。对碰撞、交接或联机问题，给出最短复现步骤和预期结果。截图请去掉邀请、回执、IP、房间码和个人信息。讨论较大的结构调整时可以先开草稿 PR。

