# Ski 101 — Adult Beginner Logical Ski Guide / 大人向けスキー初心者ロジカル図解ガイド

Science-first, bilingual (JP / EN) interactive ski guide designed for adult beginners — published as a zero-dependency static site on GitHub Pages.

科学とバイオメカニクスで論理的に理解する大人向けスキー初心者ガイドです（日英切替対応・静的サイト完結・外部送信なし）。

- **Live Guide (GitHub Pages):** https://n0531m.github.io/ski-101/
- **Repository:** https://github.com/n0531m/ski-101
- **Cross-Platform AI Coach Skill:** [`skills/adult-ski-coach/SKILL.md`](skills/adult-ski-coach/SKILL.md)
- **Skill Setup Guide (Gemini / Claude / ChatGPT / CLI):** [`skills/adult-ski-coach/README.md`](skills/adult-ski-coach/README.md)

## Contents / 収録内容

| Tab | 日本語 | English |
| --- | --- | --- |
| **01** | 重心と滑走の科学（3点管理・重力と水膜・ハの字ブレーキ・サイドカット・カービング vs スキッディング・後傾対策・`F cos θ` & V字スケーティング） | Balance & Science of Gliding (3-point anchor, gravity/melt-water film, wedge braking, sidecut carving, carving vs. skidding, backseat fix, `F cos θ` & V-skating) |
| **02** | 準備・安全・筋肉痛（身長別サイズ計算機・道具とレンタル比較・ストック＆スキー板の持ち方・14時疲労ピーク曲線・飲酒ルール・筋肉痛対策・足裏痛の原因と対策） | Prep, Safety & Soreness (gear size calculator, rental comparison, pole & ski carrying guides, 14:00 fatigue risk curve, alcohol rules, soreness recovery, foot sole pain fixes) |
| **03** | 白馬47（Hakuba47）初心者攻略ルート（Line 8 → R-5 / R-6 → R-7） | Hakuba47 Beginner Route (Line 8 → R-5 / R-6 → R-7) |
| **04** | 写真でフォーム解説（ブラウザ内完結・PNG保存・AIスキル導入ガイド＆ワンクリックコピー） | Photo Form Annotator (100% local HTML5 Canvas, PNG export, interactive AI skill setup & copy/download) |

## Using `adult-ski-coach` (`SKILL.md`)

詳細な導入手順・ZIP 作成コマンド・プロンプト例は **[`skills/adult-ski-coach/README.md`](skills/adult-ski-coach/README.md)** を参照してください。

| Platform | Quick Setup / 登録手順 |
| --- | --- |
| **Gemini Apps / Enterprise** | Skills ページで新規作成して `SKILL.md` を貼り付け（`@adult-ski-coach` で呼出）／Enterprise は **Skills → `+` → Upload skill** |
| **Claude (Web / Projects / Code)** | ZIP 化した `adult-ski-coach/` を **Plugins → Upload plugin**（または **Customize → Skills → Upload a skill**）／Projects の Instructions へ貼付／`.claude/skills/adult-ski-coach/SKILL.md` |
| **ChatGPT** | **Projects** の Instructions へ貼付（推奨）／**Settings → Personalization → Custom instructions**／利用可能環境では Custom GPTs |
| **Antigravity / Gemini CLI** | `~/.gemini/config/skills/adult-ski-coach/SKILL.md`（Antigravity）または `.gemini/skills/adult-ski-coach/SKILL.md`（Gemini CLI） |

Upload a ski photo or video and it will diagnose posture in order (Foot Sole Pressure → Hip Stack → Forward Arm Frame) and return one immediate cue for your next run.

## Local Preview

Open `index.html` directly in any browser — no build step, backend, or API key required.
