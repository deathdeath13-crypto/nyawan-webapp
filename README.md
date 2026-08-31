# ニャワン Webアプリ

犬か猫かわからない、子ども向けのしゃべるペット「ニャワン」です。外部AI・外部API・バックエンド・解析タグを使わず、同梱の `data/nyawan_conversation_data.json` を正本として会話します。文字入力、ハンズフリー音声会話、高めの声での読み上げ、端末内の短い記憶、なかよし度、なぞなぞ・クイズ・じゃんけん・しりとり、オフライン起動に対応しています。

## 起動

`file://` ではなくHTTP(S)で開いてください。

```powershell
python -m http.server 8080
```

PCでは `http://localhost:8080/` を開きます。音声認識の実機確認にはHTTPS環境を推奨します。マイクを最初に1回タップすると、停止するまで「聞く→返事→聞き直す」を繰り返します。ブラウザの権限制約により初回操作は省略できません。文字入力は「文字で話す」から常に利用できます。

## テスト

Node.js 22以降を用意し、プロジェクト直下で次を実行します。

```powershell
node --test
node --check src/app.js
node --check sw.js
```

実装完了時の結果：19テスト中19件成功、失敗0件。正規化、DB整合性、Safety優先、主要ジャンル、個別キャラ優先、返答クールダウン、記憶、未知質問、全ミニゲームを検証しています。

## GitHub Pagesへの公開

1. このフォルダ一式をGitHub repositoryへcommitします。
2. repositoryの Settings → Pages を開きます。
3. Deploy from a branchを選び、公開するbranchのrootを指定します。
4. 発行されたHTTPS URLをiPhone Safariで開きます。
5. 必要ならSafariの共有メニューから「ホーム画面に追加」を選びます。

ビルド工程は不要です。Service Worker更新時は `sw.js` のキャッシュ名も更新してください。

## iPhone実機確認手順

### Safari通常タブ

- HTTPS URLを縦画面で開き、初回案内とニックネーム任意入力を確認する。
- 「文字で話す」から「おはよう」を送り、必ず返答が表示されることを確認する。
- マイクを押した時だけ権限要求が出ることを確認する。
- 「おはよう」が認識され、日本語で返事が読み上げられ、口が動くことを確認する。
- 読み上げ終了後にもう一度マイクを押し、再認識できることを確認する。
- 10回ほど会話して固まらず、マイク表示が録音中のまま残らないことを確認する。
- 画面ロック後に復帰して操作できることを確認する。
- ノッチ、Dynamic Island、ホームインジケータにUIが重ならないことを確認する。
- ニャワン本体をタップし、連打しても音声が大量に溜まらないことを確認する。
- 歯車を1.5秒長押しし、読み上げ・速度・高さ・文字入力常時表示・記憶消去・診断を確認する。

### ホーム画面Webアプリ

- 共有メニューからホーム画面へ追加し、専用アイコンとstandalone表示を確認する。
- マイク認識、読み上げ、連続会話を確認する。
- 好きなものを話した後にアプリを終了・再起動し、設定の記憶表示に残ることを確認する。
- 一度オンライン起動した後に機内モードにし、画面、文字会話、ミニゲームが起動することを確認する（音声認識のオフライン動作は保証外）。

### 音声認識失敗時

- マイク権限を拒否し、文字入力が自動表示されることを確認する。
- 無言または通信状態の悪い環境でも約8秒でタイムアウトし、UIが固まらないことを確認する。
- マイクを再タップしてキャンセルでき、録音中表示が解除されることを確認する。

## 最終ファイルツリー

```text
.
├─ index.html
├─ manifest.webmanifest
├─ sw.js
├─ package.json
├─ README.md
├─ NYAWAN_CODEX_IMPLEMENTATION_SPEC.md
├─ assets/
│  ├─ nyawan.svg
│  ├─ favicon.svg
│  ├─ icon-180.png
│  ├─ icon-192.png
│  └─ icon-512.png
├─ data/
│  └─ nyawan_conversation_data.json
├─ reference/
│  └─ nyawan_reference.png
├─ src/
│  ├─ app.js
│  ├─ state.js
│  ├─ conversation-engine.js
│  ├─ normalizer.js
│  ├─ memory.js
│  ├─ speech-recognition.js
│  ├─ speech-synthesis.js
│  ├─ animation.js
│  ├─ minigames.js
│  ├─ storage.js
│  ├─ ui.js
│  └─ utils.js
├─ styles/
│  ├─ base.css
│  ├─ layout.css
│  └─ animations.css
└─ tests/
   ├─ helpers.mjs
   ├─ conversation-engine.test.mjs
   ├─ normalizer.test.mjs
   ├─ memory.test.mjs
   ├─ minigames.test.mjs
   └─ data-integrity.test.mjs
```

## プライバシー

子どもの音声・会話全文は保存しません。記憶するのはニックネーム、好きなもの、なかよし度などの少量データだけで、端末の `localStorage` 内に保存されます。設定からすべて消去できます。
