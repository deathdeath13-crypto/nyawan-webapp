# ニャワン Webアプリ 完全実装指示書（Codex向け）

## 0. この指示書の目的

iPhoneを主対象とした、**子ども向け・しゃべるAI風ペット「ニャワン」**のWebアプリを完成させる。
ただし生成AI/APIは一切使用しない。会話は同梱JSONのルール、トピック、返答候補、短期文脈、端末内記憶を組み合わせて「AIっぽく」見せる。

Codexは**設計だけ・雛形だけで終了せず、実際に動作する完成版まで実装すること。**
途中で未実装のTODOを残さない。実装後にテストを実行し、失敗を修正してから完了とする。

---

# 1. 絶対条件

1. **完全無料で動作すること**
   - OpenAI API、Gemini API、Claude API等を使用しない。
   - 有料API、外部AI、外部DB、外部音声APIを使用しない。
   - バックエンドサーバー不要の静的Webアプリとする。
   - GitHub Pages等の静的HTTPSホスティングで公開可能な構成とする。

2. **iPhone / Safariを最優先すること**
   - 縦画面を基本UIとする。
   - Safari通常表示とホーム画面Webアプリの両方を想定する。
   - safe-area-insetを利用し、ノッチ/Dynamic Island/ホームインジケータにUIが被らないこと。
   - タップ領域は原則44px以上。

3. **子ども向けであること**
   - 画面は1画面中心、文字を詰め込みすぎない。
   - 操作の中心は「ニャワンに話しかける」大きなマイクボタン。
   - 子どもの発話音声そのものは保存しない。
   - アカウント登録を要求しない。
   - 広告、解析タグ、トラッキング、外部送信を入れない。

4. **会話DBは同梱JSONを正本とすること**
   - `data/nyawan_conversation_data.json`
   - JSONの文章をCodex判断で大量に書き換えない。
   - 明らかな構文不良、重複、実装上の不整合のみ修正可。
   - 作品の歌詞や長い劇中台詞を新たに追加しない。

5. **ニャワンの基本設定**
   - 犬か猫かわからない謎の生きもの。
   - 本人に「犬？猫？」と聞いても「ニャワンはニャワン」と押し通す。
   - 明るい、少しおっちょこちょい、好奇心旺盛。
   - 子どもの話を聞くのが好き。
   - 分からないことを分かったふりしない。
   - 原則、返答の語尾は「ニャワン」。
   - 返答は長広舌にせず1～3文程度。

---

# 2. 支給ファイル

## 必須

- `data/nyawan_conversation_data.json`
  - 会話データ本体。
  - 495トピック、5,476返答、931トリガーを含むMAX版。
  - 学校、日常、家族、感情、食べ物、動物、科学、ゲームなどの一般会話を収録。
  - 得意ジャンルとして以下を厚く収録：
    - JOJO
    - けいおん！
    - 銀魂
    - 斉木楠雄のΨ難
    - 鬼滅の刃
    - トムとジェリー
    - Peppa Pig
    - ポプテピピック
    - BABYMETAL
    - WEST.
    - 聖飢魔II
    - バレエ
    - ピアノ
  - なぞなぞ、クイズ、じゃんけん、しりとり用データあり。
  - `presentation.animations` に感情/行動とアニメーション名の対応あり。

- `reference/nyawan_reference.png`
  - キャラクター外見の参考画像。
  - 画像上部のタイムコードや黄色い「猫」ラベルは元画像の表示物なので、最終キャラには絶対に入れない。

---

# 3. 技術構成

## 採用する構成

**Vanilla HTML + CSS + JavaScript ES Modules** を基本とする。

React/Vue/Svelte等は使用しない。npm必須にもせず、ビルドなしで配信できる構成にする。
理由は以下。

- iPhone Safariとの相性確認が容易。
- GitHub Pagesへそのまま置ける。
- 保守が簡単。
- 外部依存を減らし、完全無料・オフライン性を高める。

## 推奨ファイル構成

```text
/
├─ index.html
├─ manifest.webmanifest
├─ sw.js
├─ README.md
├─ assets/
│  ├─ nyawan.svg
│  ├─ icon-180.png
│  ├─ icon-192.png
│  ├─ icon-512.png
│  └─ favicon.svg
├─ data/
│  └─ nyawan_conversation_data.json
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
│  ├─ character.css
│  └─ animations.css
└─ tests/
   ├─ conversation-engine.test.mjs
   ├─ normalizer.test.mjs
   ├─ memory.test.mjs
   └─ data-integrity.test.mjs
```

Node.jsは**テスト実行用のみ**使用可。本番実行には不要とする。
テストは可能ならNode標準の `node:test` を用い、依存ゼロにする。

---

# 4. 画面仕様

## 4.1 メイン画面

縦画面1ページで完結させる。

上から以下。

### A. 上部バー

- 左：ニャワンの名前「ニャワン」
- 右：小さな歯車ボタン（おとな設定）
- 必要なら小さく「なかよし Lv.」表示
- 通信状態表示は不要。

### B. 吹き出し

ニャワンの現在の発言を表示。

例：

`今日は学校どうだったニャワン？`

- 最大3行程度。
- 長文時はフォントサイズを少し下げる。
- 読み上げ中の文章を表示。
- 子どもの音声認識結果は吹き出し直下に小さく一時表示してよい。
- チャット履歴一覧を常時表示する必要はない。

### C. ニャワン本体

画面中央の主役。
画面高の約40～50%程度を使用。

### D. 状態ラベル

必要な場合のみ小さく表示。

- 「きいてるニャワン…」
- 「かんがえ中ニャワン…」
- 「しゃべってるニャワン」

### E. 大きなマイクボタン

画面下部中央。

- 最重要操作。
- 最低72px程度。
- 押すと1回の音声認識を開始。
- 常時聞き取りはしない。
- 録音中は明確に見た目を変える。
- 再タップでキャンセル可能。

### F. テキスト入力フォールバック

音声認識が使えない時に表示。
通常時も小さな「文字で話す」ボタンから開ける。

iPhoneのキーボード音声入力を利用できるよう、通常の `<input>` または `<textarea>` を使用する。

---

# 5. 初回起動

初回のみ簡単なウェルカム画面。

1. ニャワンが登場して軽くジャンプ。
2. 「ぼく？わたし？ ニャワンはニャワンだニャワン！」
3. 「なんて呼べばいいニャワン？」
4. ニックネーム入力は**任意**。
5. 未入力なら「きみ」と呼ぶ。
6. マイク利用は、ユーザーが「話してみる」ボタンを押した時に初めて要求。

実名入力を要求しない。
「ニックネームでOK」と表示する。

---

# 6. キャラクター描画

## 6.1 最終形式

最終キャラクターは **SVG** を推奨する。

参考画像をそのまま背景画像として使わない。
理由：タイムコード、ラベル、画質劣化が含まれるため。

Codexは参考画像を見ながら、**手描きのゆるい線を活かしたオリジナルSVG**を作る。
完璧なトレースは不要。

### 見た目の必須要素

- 大きな横長の頭。
- 猫っぽい三角耳。
- 点のような小さい目。
- 鼻～口は犬とも猫とも取れる曖昧な形。
- 横にひげ。
- 頭に対してかなり小さい胴体。
- 短い4本脚。
- くるっと丸まったしっぽ。
- 白～薄いクリーム色の体。
- 薄いピンクの頬。
- 線は真っ黒より少し柔らかい濃灰色。
- 絵の上手さより「子どもが描いたような妙なかわいさ」を優先。

## 6.2 SVGレイヤー

少なくとも以下を個別要素に分ける。

- body
- head
- ear-left
- ear-right
- eye-left
- eye-right
- eyebrow-left
- eyebrow-right
- mouth-group
- mouth-closed
- mouth-open-small
- mouth-open-large
- whiskers
- cheek-left
- cheek-right
- tail

各要素にIDまたはclassを付け、CSS/JSで個別アニメーションできるようにする。

---

# 7. ニャワンのアニメーション

外部アニメーションライブラリは不要。
SVG + CSS Animation + Web Animations API程度で実装する。

## 7.1 常時アイドル

停止画面にしない。

- `float`：体全体が2～4pxゆっくり上下。
- `blink`：3～6秒ごとにランダム瞬き。
- `tail_small`：しっぽが時々小さく揺れる。
- まれに耳ピコ。

動きは大げさにしすぎない。

## 7.2 listening

子どもの話を聞いている状態。

- 両耳を少し前へ。
- 頭を2～4度傾ける。
- 口は閉じる。
- 目は通常。
- マイクボタンを脈動。

## 7.3 thinking

0.2～0.8秒程度だけ見せる。
本当にAI処理はないが、即答しすぎないことでペット感を出す。

- 上を見る。
- 首をかしげる。
- しっぽをゆっくり動かす。
- 「んー…ニャワン」等は毎回言わない。

ランダム待機時間は約250～650ms。

## 7.4 talking

読み上げ中。

- 口を `closed -> small -> large -> small` 程度で切替。
- 120～180ms程度のランダム間隔。
- speechSynthesisのboundaryイベントが安定して取得できる環境では補助的に利用。
- boundaryに依存しないこと。
- わずかに頭を上下。

## 7.5 感情

JSONの `presentation.animations` を優先してマッピングする。

最低限以下を実装。

- happy_animation
- sad_animation
- angry_animation
- jump_animation
- spin_animation
- wobble_animation
- giggle_animation
- sleep_animation
- curious_animation
- surprised_animation
- thinking_animation
- proud_animation
- embarrassed_animation
- music_animation
- ballet_animation
- piano_animation
- question_animation
- listen_animation

## 7.6 タップ反応

ニャワン本体をタップするとランダムで反応。

例：

- 「くすぐったいニャワン！」
- 「なでられたニャワン！」
- 「もう一回ニャワン！」

頭付近なら喜ぶ。
しっぽ付近ならしっぽを高速回転。

タップ連打で音声が大量キューイングされないよう、1秒程度クールダウン。

---

# 8. 音声認識

## 8.1 使用API

ブラウザ標準のWeb Speech Recognitionを使う。

```js
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;
```

### 設定

```js
recognition.lang = 'ja-JP';
recognition.continuous = false;
recognition.interimResults = false;
recognition.maxAlternatives = 1;
```

## 8.2 重要：iPhone対策

Safari/WebKitの音声認識はバージョンや起動形態によって挙動差があるため、**APIが存在するだけで「確実に使える」と判断しないこと。**

実装は以下の順番。

1. API存在確認。
2. ユーザー操作から `start()`。
3. `onstart / onresult / onerror / onend` を監視。
4. 8秒以上何のイベントも来ない場合はタイムアウト扱い。
5. `abort()` してSpeechRecognitionインスタンスを作り直す。
6. それでも失敗する場合はテキスト入力へフォールバック。

### エラーごとの表示

- `no-speech`
  - 「うまく聞こえなかったニャワン。もう一回ニャワン！」
- `not-allowed`
  - マイク権限を確認する案内。
- `service-not-allowed` / `audio-capture`
  - 音声入力が使えないため文字入力へ。
- `aborted`
  - 状態をidleへ戻す。
- その他
  - 固まらず文字入力へ。

### iOSでの重要方針

**返事の音声に `<audio>` / `<video>` 要素を使わない。**
読み上げは `speechSynthesis` を使用する。

iOS 26系では、HTMLMediaElementの再生後にSpeechRecognitionの後続セッションが停止する不具合報告があるため、少なくともニャワン自身の返事にはaudioタグを利用しない。

将来BGM/SEを追加する場合も初期版では無効とする。

## 8.3 マイクはプッシュ・トゥ・トーク方式

- 常時待受禁止。
- ウェイクワード禁止。
- 子どもがマイクボタンを押した時だけ認識。
- 1発話で終了。

---

# 9. 音声読み上げ

## 9.1 使用API

`speechSynthesis` + `SpeechSynthesisUtterance`

JSONの初期値を使用。

- language: `ja-JP`
- rate: `1.0`
- pitch: `1.15`
- volume: `1.0`

## 9.2 日本語音声選択

`speechSynthesis.getVoices()` から日本語を優先。

優先条件：

1. `voice.lang` が `ja-JP`
2. それがなければ `ja` で始まる
3. なければOSデフォルト

`voiceschanged` に対応。
特定のApple音声名をハードコードして必須にしない。

## 9.3 読み上げ制御

新しい発話前に：

```js
speechSynthesis.cancel();
```

読み上げ開始：talk animation。
終了：idleへ。

読み上げ終了直後に自動でマイクを再開しない。
**次の発話は子どもがもう一度マイクボタンを押す方式**とする。
これにより誤認識、自己音声の再認識、Safariの音声競合を避ける。

---

# 10. 会話エンジン

ここがアプリの中核。
生成AIは使用しない。

## 10.1 初期化

起動時にJSONをfetch。
読み込み失敗時は明確なエラー画面を出す。

読み込み後、以下の検索インデックスをメモリ上に作る。

- safety triggers
- topic triggers
- topic priority
- tags
- responses
- followups

毎発話ごとにJSON全件を無加工で総なめしても規模的には動く可能性が高いが、初期化時に正規化済みtrigger indexを作ること。

## 10.2 文字列正規化

`normalizeText(text)` を共通関数化。

必須処理：

1. Unicode NFKC。
2. 前後空白除去。
3. 連続空白を1つに。
4. ASCII英字をlowercase。
5. `！!?！？。、・「」『』` 等の会話判定に不要な記号を検索用文字列から除去。
6. カタカナをひらがな化した比較用文字列も生成。
7. 原文は別に保持。

JSONのtrigger側も同じ規則で正規化する。

例：

- `ＢＡＢＹＭＥＴＡＬ` → `babymetal`
- `ポプテピ！` → `ぽぷてぴ`
- `あずにゃん？` → `あずにゃん`

## 10.3 判定順序

JSONの `engine.priority_order` に従う。

1. safety
2. direct_identity
3. memory_recall
4. special_interest
5. school_life
6. emotion
7. general_topic
8. fallback

**safetyは必ず最優先。**
他の楽しいキーワードが同じ発話に含まれていてもsafetyを上書きしない。

## 10.4 Topic候補スコア

各triggerが発話に含まれる場合に候補化。

推奨スコア：

```text
score = priority * 10000
      + normalizedTriggerLength * 100
      + exactMatchBonus
      + startMatchBonus
```

- 完全一致：+5000
- 文頭一致：+500
- 通常substring：+0

これにより、たとえば「けいおんの唯が好き」では「けいおん」一般より「唯/平沢唯」など具体的topicが勝ちやすくする。

同点時：

1. priority高い方
2. triggerが長い方
3. topic idの安定順

## 10.5 返答選択

Topic決定後：

1. `responses` から候補。
2. 直近 `same_response_cooldown` ターン以内に使用した同一文を除外。
3. 全候補が除外された場合のみ、そのtopicについてクールダウンを緩和。
4. ランダム選択。
5. 0～40%程度の確率でfollowupを追加。
6. 必要に応じてphrase_banksから短いリアクションを前置/後置。

**最大3文。**
同じ内容を言い換えただけの長い返答を作らない。

## 10.6 返答組み合わせ

AIっぽさを出すため、毎回完成文だけを返さず、時々以下を組み合わせる。

例：

```text
reaction_positive + topic_response
reaction_surprised + followup
empathy + topic_response
silly + followup
```

ただし以下は禁止。

- 4文以上。
- 「ニャワン！」を不自然に5回以上連打。
- 感情が矛盾する組み合わせ。
  - 悲しい話 + 「最高ニャワン！」等。

タグ/感情で使用可能phrase bankを制限する。

## 10.7 文脈保持

JSONの `context_turns = 4` を採用。

メモリ上に直近4ターンを保持。

```js
{
  userText,
  normalizedText,
  matchedTopicId,
  matchedTrigger,
  response,
  timestamp
}
```

### 例

子：`テストだった`
→ Topic: test
→ ニャワン：`どうだったニャワン？`

子：`難しかった`

2発話目に具体的topicが取れなくても、直前topicがtestであることを利用し、
「そっか、テスト難しかったニャワンね」系に寄せる。

## 10.8 はい/いいえ処理

子どもは以下の短答を多用する。

- うん
- はい
- そう
- そうだよ
- いや
- ちがう
- わからない

単独でtopic検索してfallbackに落とさない。
直前のfollowup質問/topicを参照して会話を継続する。

## 10.9 難しい質問

以下の疑問語を含むのに、適切なtopic/回答知識が存在しない場合：

- なぜ
- なんで
- どうして
- どうやって
- 教えて
- 何
- 誰
- いつ
- どこ

`fallbacks.unknown_question` を優先。

無理にもっともらしい説明を生成しない。

## 10.10 オウム返し

外部形態素解析は使わない。

安全な範囲で以下を使う。

- matched trigger
- topic title
- 保存済みfavorite item

例：

子：`ティラノサウルスが好き`
→ `ティラノサウルス好きなんだニャワン！`

自由文から無理に固有名詞抽出しない。

---

# 11. 記憶機能

## 11.1 方針

**会話全文を長期保存しない。**
覚える価値のある少量の情報だけ保存。

保存先：`localStorage`
データ量が増えた場合のみIndexedDBへ移行。

## 11.2 保存例

```json
{
  "schemaVersion": 1,
  "nickname": "",
  "favorites": {
    "anime": [],
    "characters": [],
    "music": [],
    "songs": [],
    "food": [],
    "animals": [],
    "games": [],
    "schoolSubjects": []
  },
  "lessons": {
    "ballet": [],
    "piano": []
  },
  "recentEvents": [],
  "lastSeenAt": null,
  "friendshipPoints": 0
}
```

## 11.3 記憶対象

JSON `memory_slots` を基準にする。

- user_name → 実名ではなくnicknameとして扱う。
- favorite_anime
- favorite_character
- favorite_music
- favorite_song
- favorite_food
- favorite_animal
- favorite_game
- favorite_school_subject
- ballet_topic
- piano_piece
- recent_school_event

## 11.4 保存しない情報

自動記憶禁止：

- 住所
- 電話番号
- メール
- 学校名
- クラス名＋実名の組み合わせ
- パスワード
- 位置情報
- 詳しい健康情報
- 子どもの音声データ
- 会話全文ログ

これらを検出してもmemoryへ保存しない。

## 11.5 抽出方法

ルールベース。

例：

- `(.+)が好き`
- `好きなのは(.+)`
- `(.+)推し`
- `(.+)を練習してる`
- `(.+)を弾いてる`

ただし抽出文字列が長すぎる場合は保存しない。
最大30文字程度。

## 11.6 忘却

- favorites：基本永続。
- recent_school_event：30～45日で期限切れ。
- 直近文脈：4ターン。

「忘れて」と言われたら該当memoryを削除できるようにする。

設定に「ニャワンの記憶を全部消す」ボタンを設置。
確認ダイアログ必須。

---

# 12. なかよし度

実装は軽量でよい。

- 有効な会話1回：+1
- ミニゲーム1回完了：+2
- 1日に加算できる上限を設定（例30）
- データはlocalStorage。

レベル例：

```text
Lv1  0～19
Lv2  20～49
Lv3  50～99
Lv4  100～199
Lv5  200～
```

レベルアップ時だけジャンプ＋特別台詞。
ゲームの進行を妨げるほど重要な要素にはしない。

---

# 13. ミニゲーム

JSON `minigames` を使用。

## 13.1 じゃんけん

- 子：`じゃんけんしよう`
- game modeへ。
- ニャワン側はランダム。
- 勝敗判定。
- JSONのstart/win/lose/draw lines使用。
- 1回ごとに通常会話へ戻るか「もう一回？」。

## 13.2 なぞなぞ

- JSON riddlesからランダム。
- 直近出題を避ける。
- 回答を正規化して `a` と比較。
- 「わからない」→ hint。
- もう一度「わからない」→ 答えを教える。

## 13.3 クイズ

JSON quizzes。

- 音声回答でも画面の3択ボタンでも回答可能。
- 小学生低学年でもタップできる大きさ。

## 13.4 しりとり

JSONのword_bankを利用。

最低限：

- カタカナ→ひらがな正規化。
- 語尾「ん」で負け。
- 同じ単語の再使用禁止。
- ニャワンはword_bankから先頭文字が一致する語を探す。
- 候補がない場合は「ニャワンの負け」にする。

子どもの発話がword_bankにない場合、厳密な日本語辞書判定はしない。
「ニャワン、その言葉をまだ知らないニャワン。別の言葉にしてニャワン！」で継続。

---

# 14. 得意ジャンルの扱い

`special` タグは通常topicより優先。
単なる「知ってるよ」で終わらず、**キャラ、好み、演出、習い事の経験へ質問を返す**。

## 14.1 アニメ等

対応対象：

- JOJO
- けいおん！
- 銀魂
- 斉木楠雄のΨ難
- 鬼滅の刃
- トムとジェリー
- Peppa Pig
- ポプテピピック

作品の長台詞・歌詞・本文再現はしない。

## 14.2 音楽

- BABYMETAL
- WEST.
- 聖飢魔II

曲名やメンバー名に反応。
歌詞は歌わない・表示しない。

音楽topicでは `music_animation` を優先。

## 14.3 バレエ

バレエは特に得意とする。
JSONに含まれる技名/用語は専用topicとして反応。

例：

- プリエ
- タンデュ
- ピルエット
- アラベスク
- パッセ
- ルルベ
- ロン・ド・ジャンブ
- グラン・ジュテ
- ポワント
- バーレッスン
- 発表会
- リハーサル

バレエtopicでは `ballet_animation` を使用。
ただし実際の技術指導を専門家のように断定しない。

## 14.4 ピアノ

ピアノも特に得意。

- 右手/左手
- 両手
- ゆっくり練習
- メトロノーム
- リズム
- 強弱
- スタッカート
- レガート
- ペダル
- 指づかい
- 楽譜
- 初見
- 暗譜
- 発表会
- 収録曲/作曲家topic

ピアノtopicでは `piano_animation` を使用。

---

# 15. Safety処理

JSON `safety` は**会話topicより先にチェック**。

現行JSONには少なくとも以下カテゴリがある。

- immediate danger
- injury/sick
- stranger safety

## 15.1 安全返答時UI

通常の楽しげなアニメーションを停止。
落ち着いた表情。

`show_trusted_adult_prompt` の場合：

- 吹き出しでJSON返答。
- 下に大きめの補助表示：
  - 「近くのおとなに話してね」
- 外部サイトへ勝手に遷移しない。

`suggest_adult` も同様。

## 15.2 重要

Safetyワードが含まれる時に、ギャグtopicや作品topicを優先してはいけない。

例：

`銀魂見てて死にたいくらい笑った`

のような慣用表現については将来的に誤検出調整してよいが、初期版は安全側に倒す。

---

# 16. 「おとな設定」

歯車を長押し1.5秒で開く。
厳格な認証ではなく、子どもの誤操作を減らす目的。

設定項目：

- 音声読み上げ ON/OFF
- 読み上げ速度 0.8～1.2
- 読み上げ高さ 0.9～1.3
- ニックネーム変更
- 「文字で話す」を常時表示 ON/OFF
- 記憶データ表示（簡易）
- 記憶をすべて消去
- なかよし度リセット
- 音声認識診断
- アプリ情報/バージョン

設定値はlocalStorage。

---

# 17. PWA / ホーム画面Webアプリ

## 17.1 manifest

最低限：

```json
{
  "name": "ニャワン",
  "short_name": "ニャワン",
  "start_url": "./",
  "display": "standalone",
  "background_color": "#fffaf6",
  "theme_color": "#fffaf6"
}
```

icon 180/192/512を用意。
`apple-touch-icon` も設定。

## 17.2 Service Worker

アプリ本体をキャッシュし、初回ロード後は画面と会話DBがオフラインでも起動できるようにする。

キャッシュ対象：

- HTML
- CSS
- JS
- SVG/アイコン
- conversation JSON

**音声認識そのものがオフラインで必ず動くとは保証しない。**
画面、テキスト会話、ミニゲームはオフラインで動くようにする。

## 17.3 キャッシュ更新

cache nameにアプリversionを含める。

例：

`nyawan-v1`

activate時に旧キャッシュ削除。
conversation JSON更新時に古いDBを延々保持しない。

---

# 18. iPhone UI対策

CSS：

```css
html, body {
  min-height: 100%;
  overscroll-behavior: none;
}

.app {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
}
```

- `100vh` 固定だけに依存せず `100dvh` を優先。
- 意図しないダブルタップズームを誘発する極小ボタンを作らない。
- 横スクロール禁止。
- キーボード表示時に入力欄が隠れないようスクロール/visual viewportを確認。
- ランドスケープでも壊れないが、縦画面最適化を優先。

---

# 19. 状態管理

最低限のアプリstate：

```js
const state = {
  phase: 'idle',
  // idle | listening | thinking | speaking | minigame | error
  currentTopicId: null,
  currentAnimation: 'idle',
  recentTurns: [],
  recentResponses: [],
  minigame: null,
  speechEnabled: true,
  recognitionAvailable: false
};
```

状態遷移を1か所で管理し、各モジュールが勝手にUIを書き換えない。

---

# 20. Conversation Engine API

最低限、以下の形にする。

```js
const result = conversationEngine.respond(userText, context, memory);
```

返却値：

```js
{
  text: '今日は何したニャワン？',
  topicId: 'school_general',
  matchedTrigger: '学校',
  category: 'topic',
  animation: 'curious_animation',
  memoryUpdates: [],
  action: null,
  debug: {
    score: 0,
    candidates: []
  }
}
```

`debug` は本番UIには出さない。
URL query `?debug=1` の場合のみ開発パネルを出してよい。

---

# 21. 開発用Debug画面

`?debug=1` で下部に小さなパネル。

表示：

- 認識原文
- normalized text
- matched topic
- matched trigger
- score
- chosen response
- animation
- memory updates
- recognition event/error

子ども向け通常画面には絶対表示しない。

これを作ることで会話DB調整を非常に簡単にする。

---

# 22. データ整合性テスト

`data-integrity.test.mjs` で最低限：

- JSON parse成功。
- topic id重複なし。
- 各topicにid/title/priority/triggers/responsesがある。
- triggerが空でない。
- responsesが空でない。
- priorityが数値。
- safety priorityがtopicより先に評価される。
- animation action名が未知でもクラッシュしない。
- memory templateのplaceholder不足でクラッシュしない。

文章のすべてを無理に「ニャワン」終端としてテストしない。
Safety等では自然さを優先する。

---

# 23. Conversation Engineテストケース

最低限以下を自動テスト。

```text
おはよう
ただいま
今日学校だった
テスト難しかった
けいおん好き
あずにゃん好き
JOJOの4部好き
露伴好き
銀魂の神楽好き
斉木楠雄好き
鬼滅の善逸好き
トムとジェリー好き
ペッパピッグ好き
ポプテピピック好き
ポプ子好き
BABYMETAL好き
ギミチョコ好き
WEST.好き
聖飢魔II好き
デーモン閣下好き
今日バレエだった
ピルエット練習した
アラベスク難しい
今日ピアノだった
エリーゼのために弾いてる
両手が難しい
犬なの？
猫なの？
なんで月はついてくるの？
知らない超難問
うん
ちがう
しりとりしよう
なぞなぞ出して
じゃんけんしよう
```

確認事項：

- 特殊ジャンルがgeneral fallbackに落ちない。
- 個別キャラtopicが作品generalより適切に優先される。
- 同じ返事を連続しない。
- 難問で知ったかぶりしない。
- 「犬？猫？」でidentity回答。

Safety triggerについても別テストを作る。

---

# 24. 実機テスト項目

Codexが実機iPhoneを直接操作できない場合でも、READMEに以下チェックリストを残す。

## Safari通常タブ

- 初回マイク権限。
- 「おはよう」が認識される。
- 返答が日本語読み上げされる。
- 読み上げ後、再度マイクを押して認識できる。
- 10回程度連続会話して固まらない。
- 画面ロック→復帰後に操作可能。

## ホーム画面Webアプリ

- アイコンが表示。
- standalone表示。
- マイク認識。
- 読み上げ。
- 連続会話。
- localStorage記憶が再起動後も残る。

## 音声認識失敗時

- UIが固まらない。
- 文字入力へ移行できる。
- マイクボタンが永久に録音中表示にならない。

---

# 25. 音声機能の自己診断

設定内に簡易診断を作る。

表示例：

```text
SpeechRecognition API: ○
webkitSpeechRecognition: ○
SpeechSynthesis: ○
Japanese Voice: ○
Secure Context: ○
Standalone Mode: ○/×
Last Recognition Error: none
```

APIがあっても実動作保証ではない旨は小さく表示。

---

# 26. 性能

- 495 topic程度でiPhoneが引っかからないこと。
- 起動時にtrigger index作成。
- 毎キー入力ごとに重い全件検索をしない。
- 音声認識確定後に検索。
- SVGアニメはtransform/opacity中心。
- 60fpsを絶対条件にせず、低負荷優先。
- `prefers-reduced-motion` 対応。

---

# 27. アクセシビリティ

- ボタンにaria-label。
- マイク状態をaria-liveで通知。
- 色だけで状態を示さない。
- 読み上げOFFでも吹き出し文字は必ず表示。
- `prefers-reduced-motion: reduce` では激しいジャンプ/回転を抑制。

---

# 28. セキュリティ/プライバシー

禁止：

- APIキー埋め込み。
- 外部analytics。
- 外部広告。
- 子どもの会話全文アップロード。
- 音声録音保存。
- 外部フォント必須化。
- 外部CDN依存。

CSPを設定可能なホスティングなら有効化を推奨。
静的HTML内では不用意な `innerHTML` を避け、子どもの入力は `textContent` で表示。

---

# 29. GitHub Pages公開前提

READMEに手順を書く。

最低限：

1. repositoryへcommit。
2. GitHub Pagesをbranchから有効化。
3. HTTPS URLで開く。
4. iPhone Safariでテスト。
5. 必要なら共有メニューからホーム画面追加。

ローカルの `file://` 直接起動を正式サポートしない。
fetch/service worker/speech recognitionのためHTTP(S)を使用。

開発時：

```bash
python -m http.server 8080
```

ただしiPhone実機のマイク機能確認はHTTPS環境を優先する。

---

# 30. 実装の進め方

Codexは以下の順に**自律的に完成まで進めること**。

### Phase 1

- ファイル構成作成。
- JSON読込。
- Conversation Engine。
- テキスト入力で会話成立。
- unit test。

### Phase 2

- SVGニャワン作成。
- idle/listen/talk/emotion animation。
- 吹き出しUI。

### Phase 3

- SpeechRecognition。
- speechSynthesis。
- iOS向けエラーハンドリング。

### Phase 4

- memory。
- context。
- なかよし度。

### Phase 5

- じゃんけん。
- なぞなぞ。
- クイズ。
- しりとり。

### Phase 6

- manifest。
- service worker。
- icon。
- offline app shell。

### Phase 7

- 自動テスト全実行。
- ブラウザ確認。
- console error修正。
- README作成。

**Phase 1だけ作ってユーザーに続きを委ねないこと。**

---

# 31. 完成条件（Acceptance Criteria）

以下をすべて満たして初めて完成とする。

- [ ] 静的Webアプリとして起動する。
- [ ] 外部AI/APIを一切呼んでいない。
- [ ] conversation JSONが読み込まれる。
- [ ] 子どもが文字で話すと必ず何らかの返答がある。
- [ ] iPhone SafariでSpeechRecognitionを試行できる。
- [ ] SpeechRecognition失敗時に文字入力へフォールバックする。
- [ ] 日本語speechSynthesisで返答を読み上げる。
- [ ] 読み上げ中に口パクする。
- [ ] idle時にもニャワンがわずかに動く。
- [ ] 喜怒哀楽/驚き/眠り等のアニメーションがある。
- [ ] JSON action/animationを利用する。
- [ ] 同じ返答を短期間に繰り返しにくい。
- [ ] 4ターンの短期文脈を利用する。
- [ ] 好きな作品/キャラ/曲等を端末内に記憶できる。
- [ ] 「犬なの？猫なの？」にニャワンらしく返せる。
- [ ] JOJO等の得意ジャンルに専用反応する。
- [ ] ポプテピピック/ポプ子/ピピ美にも専用反応する。
- [ ] BABYMETAL/WEST./聖飢魔IIに専用反応する。
- [ ] バレエ用語に反応する。
- [ ] ピアノ話題に反応する。
- [ ] なぞなぞが遊べる。
- [ ] じゃんけんが遊べる。
- [ ] クイズが遊べる。
- [ ] しりとりが最低限遊べる。
- [ ] Safety triggerが一般topicより優先される。
- [ ] 会話/音声データを外部送信する独自処理がない。
- [ ] ホーム画面用manifest/iconがある。
- [ ] service workerがある。
- [ ] テキスト会話/ゲームは初回キャッシュ後オフライン起動可能。
- [ ] 自動テストが成功する。
- [ ] consoleに致命的エラーがない。
- [ ] READMEに起動/公開/実機テスト手順がある。

---

# 32. Codexへの最終指示

このプロジェクトでは、**賢いチャットボットを作ることより、「ニャワンという生きものがそこにいる感じ」を優先する。**

返答精度100%を狙って複雑化しすぎない。

重要度は以下。

```text
1. 子どもが話しかけたら反応する
2. 声で返す
3. かわいく動く
4. 好きな話題を知っている
5. 前に話した好みを少し覚えている
6. 分からないことは分からないと言う
7. 安全な話題では、ときどき少しアホ
```

ニャワンのキャラクター性を壊すような、長い説明口調・AIアシスタント口調は禁止。

悪い例：

> ご質問ありがとうございます。ピルエットとはクラシックバレエにおける回転技術の一種であり……

良い例：

> ピルエット練習したニャワン！？ くるくるニャワン！ 今日は何回転できたニャワン？

**完成するまで実装、テスト、修正を続けること。**
