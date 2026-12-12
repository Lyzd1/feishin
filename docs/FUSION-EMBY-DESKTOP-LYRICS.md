# Feishin 融合版：Emby 服务器 + 桌面歌词

本仓库的这个分支（`emby-desktop-lyrics`）是**两个社区特性合并后的版本**，用于在 Emby 音乐库上获得桌面歌词浮窗。

## 一、融合了什么

| 特性 | 来源 | 合并方式 |
|---|---|---|
| Emby 服务器支持 | [`CTZZG/feishin`](https://github.com/CTZZG/feishin) 分支 `emby`（v1.15.1-emby） | 取其相对上游基点 `b3932f42` 的净补丁：35 文件 +4011/−48 |
| 桌面歌词浮窗（置顶/透明/双语/锁定穿透） | [`XiaoHuiHui233/feishin`](https://github.com/XiaoHuiHui233/feishin) 分支 `development`，对应上游 PR [jeffvli/feishin#2612](https://github.com/jeffvli/feishin/pull/2612) 的提交 `6b1481ca` | cherry-pick 单个特性提交 |

## 二、以哪个版本为底座，为什么

**底座 = 上游 `jeffvli/feishin` 的 `development` 分支最新提交 `6945af69`（2026-12-09，即 v1.17.0 之后）。**

判断依据（均为实测）：

1. **两特性改动的文件交集为 0**（Emby 净改动 35 文件，歌词净改动 27 文件），谁先谁后都不产生交叉冲突，所以底座只取决于"哪边离上游最近"。
2. **歌词特性只剩 1 个提交不在上游历史里**（`6b1481ca`），其父提交已在上游；而 Emby 分支停在 2026-08-26。以 8 月版为底座要额外吞下上游 8 月→12 月的 **166 个提交 / 349 文件 / +23207−6981**。
3. **歌词依赖 9 月才进上游的 API**：`PlayerLyricsFetchedEventPayload` 在 8 月基线的 `events.ts` 里根本不存在，往回移植不是解冲突能解决的。
4. **Emby 改动天然模块化**：新增 `src/renderer/api/emby/*`、`src/shared/api/emby/*` 两个目录 + 24 处 1~8 行的接入点，往前移植成本低；`git merge-tree` 实测只有 3 个文件冲突。

反向（以 Emby 分支为底座）需要：先合并 349 个文件的上游漂移 → 再把面向 10 月代码写的歌词补丁落到 8 月 API 上 → 重做 39 个语言文件的合并。**返工量远大于本方案。**

## 三、合并过程

```
6945af69  上游 development（2026-12-09）
  ├─ 2eceabec  feat(lyrics): add desktop lyrics overlay        (+12578/−405，含 39 个 locale)
  ├─ 6437e1fc  feat(servers): add Emby server support          (+4011/−48)
  ├─ 758de906  chore(ci): 保持 fork 原有 workflow 集合不变
  ├─ d5d5173a  fix(emby): 归一化输出对齐当前 domain 类型
  ├─ 46afb925  fix(emby): 随机歌曲列表改用 genre id
  └─ f75d3f00  style(lyrics): 修 prettier 格式
```

冲突处理原则：**保留上游新版代码结构，只补回另一特性需要的属性/分支**。

- 3 处代码冲突（`single-feature-carousel.tsx`、`left-controls.tsx`、`mobile-playerbar.tsx`）都是 Emby 的 `src=`/`serverId` 与上游同期新增的 `blurHash`/`thumbHash`/radio 逻辑撞在同一 hunk，两边全部保留。
- 2 处 locale 冲突（`sv.json`、`th.json`）把双方新增的顶层键全并入并保持合法 JSON。
- Emby 的 8 月代码与 12 月类型面不匹配（`Song`/`Album`/`AlbumArtist` 新增 blurHash、codec、folderId、libraryId、dominantColor、missing、ratedAt 等字段；`query.genre` 由字符串改对象），已按其对应 Jellyfin 实现的取值方式补齐。

## 四、验证状态

- GitHub Actions `Test`（typecheck + eslint --max-warnings=0 + stylelint）在 `f75d3f00` 上 **通过**。
- 尚未做运行期验证（桌面歌词窗口、Emby 登录/播放/scrobble 需实机点一遍）。限时清单见下。

## 五、已知限制

1. 桌面歌词在原生 Wayland 下无法保证窗口置顶（作者原实现即有此限制）。
2. 上游 `#2456` 引入了"全局歌词延迟偏移"，与桌面歌词自带的 offset 设置可能叠加，实际使用若发现歌词与声音错位，调整其中一处即可。
3. Emby 不返回 blurHash/thumbHash/dominantColor，封面渐变色取不到，统一按 `null` 处理（与 Jellyfin 无数据时一致）。
4. Web 版不含桌面歌词功能（仅 Electron 桌面端）。
5. 本版本未做 Windows 自动更新配置，安装包仅供本地安装使用。

## 六、自己构建

```bash
pnpm install
pnpm build            # electron-vite 构建
pnpm package:win      # Linux/macOS 上产出 Windows 包需 wine；或直接用 GitHub Actions
```

CI 打包：仓库已带 `.github/workflows/publish-windows.yml`（`workflow_dispatch` 手动触发，`pnpm run publish:win` 产出并发布安装包）。
