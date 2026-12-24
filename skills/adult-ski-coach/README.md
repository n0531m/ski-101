# `adult-ski-coach` スキル導入ガイド / Setup Guide

`SKILL.md` を各 AI プラットフォームに登録すると、スキーの写真や動画を送るだけで **「①足裏の圧 → ②腰の位置 → ③両手の前方フレーム」の3点** に基づいた論理的フォーム診断と、次の1本で試すべき改善ポイントを返してくれます。

Attach or install [`SKILL.md`](SKILL.md) in any AI platform below to get concise, science-first ski coaching grounded in the 3-point Center of Gravity anchor.

---

## 0. いちばん手軽な方法（設定不要） / Quickest Zero-Setup Method

**JP:** 登録作業なしで今すぐ試す場合は、チャットの新規会話で [`SKILL.md`](SKILL.md) を添付するか本文を貼り付け、同じメッセージにスキーの写真・動画を添えて質問してください。

**EN:** Start a new chat, attach [`SKILL.md`](SKILL.md) (or paste its contents into the first message), and upload your ski photo or video right alongside your question.

---

## 1. Gemini Apps（Web / モバイル）& Gemini Enterprise

### Gemini Apps (Skills)
1. Gemini の **Skills（スキル）** ページを開き、新規スキルを作成します。
2. 以下を入力して保存します。
   - **Name / 名前:** `adult-ski-coach`
   - **Description / 説明:** `Logical, science-first ski coach for adult beginners (Japanese and English).`（`SKILL.md` フロントマターの `description` をそのまま貼り付けてもOK）
   - **Instructions / 指示:** [`SKILL.md`](SKILL.md) の本文を貼り付けます。
3. スキルを有効化しておくと関連する質問や写真アップロード時に自動で呼び出されます。明示的に呼び出したいときはチャット欄で `@adult-ski-coach` と入力して選択します。

### Gemini Enterprise (Web)
1. 左ナビゲーションの **Skills** を開きます。
2. **`+`** → **Upload skill** を選択し、`SKILL.md`（または後述の ZIP ファイル）をアップロードして **Import** をクリックします（`name` と `description` は自動抽出されます）。

> **EN:** In **Gemini Apps**, open the **Skills** page, create a new skill named `adult-ski-coach`, paste `SKILL.md` into **Instructions**, and save (invoke anytime with `@adult-ski-coach`, or let Gemini auto-apply it when relevant). In **Gemini Enterprise**, open **Skills → `+` → Upload skill**, drop `SKILL.md` (or the ZIP), and click **Import**.

---

## 2. Claude（Claude.ai Skills / Projects / Claude Code）

### Claude.ai（Custom Skills / Plugins）
> [!IMPORTANT]
> フォルダ名と `SKILL.md` 内の `name:` は **必ず完全一致**（`adult-ski-coach`・小文字ハイフン区切り）にしてから ZIP 化してください。

1. `adult-ski-coach/SKILL.md` を含む ZIP ファイルを作成します（コマンド例は[下部](#zip-helper)を参照）。
2. **`claude.ai/plugins`**（サイドバーの **Plugins**）を開き、**Add → Upload plugin** から ZIP をアップロードします。
   - サイドバーに **Customize** が表示されている環境では、**Customize → Skills → `+` → `+ Create skill` → Upload a skill** からアップロードします。

### Claude Projects
1. 新規 Project（例：`Ski 101 Coach`）を作成します。
2. **Project Instructions** に [`SKILL.md`](SKILL.md) の内容を貼り付けます（または **Project Knowledge** にファイルとしてアップロードします）。

### Claude Code
```bash
# プロジェクト限定 / Project-scoped
mkdir -p .claude/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md .claude/skills/adult-ski-coach/SKILL.md

# 全プロジェクト共通 / Global
mkdir -p ~/.claude/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md ~/.claude/skills/adult-ski-coach/SKILL.md
```
関連する質問で自動起動するほか、`/adult-ski-coach` で明示的に呼び出せます。

> **EN:** For **Claude.ai**, zip the `adult-ski-coach/` folder (folder name must match `name: adult-ski-coach`) and upload via **Plugins → Add → Upload plugin** (`claude.ai/plugins`) or **Customize → Skills → `+ Create skill` → Upload a skill**. For **Claude Projects**, paste `SKILL.md` into **Project Instructions**. For **Claude Code**, place it at `.claude/skills/adult-ski-coach/SKILL.md` or `~/.claude/skills/adult-ski-coach/SKILL.md` and invoke with `/adult-ski-coach`.

---

## 3. ChatGPT（Projects / Custom Instructions / Custom GPTs）

### ChatGPT Projects（推奨）
1. 新しい Project（例：`Ski 101 Coach`）を作成します。
2. **Project Instructions** に [`SKILL.md`](SKILL.md) の本文を貼り付けます（またはプロジェクトファイルとして添付します）。

### Custom Instructions（アカウント全体へ適用）
1. **Settings（設定） → Personalization（パーソナライズ） → Custom instructions** を開きます。
2. コーチング指示を貼り付けて **Save（保存）** します（スキー期間中だけ有効にする場合はオン/オフ切替が便利です）。

### Custom GPTs（利用可能なプラン・環境のみ）
1. **Explore GPTs → `+ Create` → Configure** を開きます。
2. Name に `Adult Ski Coach` を入力し、**Instructions** 欄に [`SKILL.md`](SKILL.md) の本文を貼り付けて保存します。
   - ※ OpenAI は各プランで Custom GPTs から Projects 等への移行を進めているため、新規作成・長期運用は **Projects** を推奨します。

> **EN:** **ChatGPT Projects** (recommended): create a Project (e.g., `Ski 101 Coach`) and paste `SKILL.md` into **Project Instructions**. Alternatively use **Settings → Personalization → Custom instructions**. On plans where **Custom GPTs** are still available, open **Explore GPTs → `+ Create` → Configure** and paste into **Instructions** (note OpenAI is retiring Custom GPTs in favor of newer workflows).

---

## 4. Google Antigravity & Gemini CLI

### Google Antigravity
```bash
# 全ワークスペース共通 / Global
mkdir -p ~/.gemini/config/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md ~/.gemini/config/skills/adult-ski-coach/SKILL.md

# ワークスペース限定 / Workspace
mkdir -p .agents/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md .agents/skills/adult-ski-coach/SKILL.md
```

### Gemini CLI
```bash
# ワークスペース限定 / Workspace
mkdir -p .gemini/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md .gemini/skills/adult-ski-coach/SKILL.md

# 全ワークスペース共通 / Global
mkdir -p ~/.gemini/skills/adult-ski-coach
cp skills/adult-ski-coach/SKILL.md ~/.gemini/skills/adult-ski-coach/SKILL.md
```

---

<a id="zip-helper"></a>
## 5. ZIP パッケージ作成コマンド（Claude.ai / Gemini Enterprise 用）

リポジトリのルートディレクトリから以下を実行すると、正しい階層構造の ZIP（`adult-ski-coach/SKILL.md`）が作成されます。

```bash
cd skills && zip -r adult-ski-coach.zip adult-ski-coach/SKILL.md
```

---

## 6. すぐ試せるプロンプト例 / Sample Test Prompts

### 写真・動画のフォーム診断 / Photo & Video Diagnosis
- **JP:** 「この滑走写真を `adult-ski-coach` の手順（足裏→腰→両手）で診断して、次の1本で意識するポイントを1つだけ教えてください。」
- **EN:** "Diagnose this ski photo using the 3-point balance anchor (foot sole → hip stack → forward arm frame) and give me just one cue for my next run."

### 科学・理論の質問 / Science & Theory Questions
- **JP:** 「緩やかな連絡コースで止まらないようにするストックの角度と体重の掛け方を科学的に説明してください。」
- **EN:** "Explain the science behind how pole angle `θ` affects thrust on a flat cat-track and when to keep poles upright."

### 道具・筋肉痛・白馬47 / Gear, Soreness & Hakuba47
- **JP:** 「身長170cm・靴26.0cmの大人初心者です。レンタルで申告すべきサイズと、翌日の太ももの筋肉痛を防ぐ滑り方・アフターケアをまとめて。」
- **EN:** "I'm a 170 cm adult beginner (26.0 cm shoes). What rental sizes should I request, and how do I minimize next-day quad soreness?"

---

## 関連リンク / Links
- ガイド本体（GitHub Pages）: https://n0531m.github.io/ski-101/
- スキル定義本体: [`SKILL.md`](SKILL.md)
- リポジトリ: https://github.com/n0531m/ski-101
