# chat-divider-win

用 mods（function hooks）在 Claude Code 的 transcript 裡直接畫出帶時間戳的分隔線。

| 名稱 | 英文代號 | 位置 | 樣式 |
|---|---|---|---|
| **回覆線** | reply | 每回合最後一則回覆的下方，回覆結束當下出現（時間＝回合結束時間） | `└ ◆━━━  ⏱ HH:MM:SS`（線為藍色） |
| **提案線** | ask | `AskUserQuestion` 選項卡片上方，卡片顯示當下就看得到 | `└ ◇━━━  ⏱ HH:MM:SS`（線為黃色） |

## Windows 版

程式碼與 macOS 版相同（沒有平台相依的部分），只是改由這個公開 repo 發佈，Windows 可以用 `irm` 一鍵安裝。

## 安裝／移除（Windows）

需求：Windows 10 x64 以上、[Claude Code](https://docs.claude.com/en/docs/claude-code)。

一鍵安裝：

```powershell
irm https://raw.githubusercontent.com/ayii0111/chat-divider-win/main/install.ps1 | iex
```

或先下載、檢視內容後再執行：

```powershell
irm https://raw.githubusercontent.com/ayii0111/chat-divider-win/main/install.ps1 -OutFile install.ps1
# 使用者自行檢視內容
.\install.ps1
```

也可以在 Claude Code 中直接安裝：`/plugin install chat-divider --marketplace ayii0111/chat-divider-win`

安裝後重開 Claude Code，或在其中執行 `/reload-plugins`。重新執行安裝指令即可更新。

移除：

```powershell
irm https://raw.githubusercontent.com/ayii0111/chat-divider-win/main/uninstall.ps1 | iex
```

不要和 macOS 版（`chat-divider@custom-tools`）同時安裝。

## 開發

```bash
claude --plugin-dir ~/projects/cc-tools/custom-tools/chat-divider   # 載入本 mod 啟動
claude plugin validate .                                            # 驗證
claude plugin test .                                                # 測試
npx -p typescript tsc -p .                                          # 型別檢查（型別由引擎寫入 .claude-plugin/types/）
```
