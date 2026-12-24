# 言い方を、変えてみたら（会話の練習）

公開URL: https://sorafjah.github.io/kaiwa/

- `index.html` は `src/` から組み立てたファイルです。直すときは `src/` を直して `node src/build.mjs 版の名前` を実行します。
- `node src/lint.mjs` で、ふりがなのない漢字を探せます。`node src/lint.mjs x` で読みの一覧が出ます。
- 場面、返事、問題の文は `src/data.js`、人物の絵は `src/rig.js`、背景は `src/bg.js` にあります。
- 読み上げは `sorafjah/tts`（ぴよよみあげ）を使い、使えないときは端末の声で読みます。
- 登場人物、学校、店は、すべて架空です。

## 著作権とライセンス

日本語の読み上げに chibi-tts / chibi-runtime / chibi-yomi を使っています。
Copyright 2026 Sakasegawa (simulacra-inc), Apache License 2.0

「おねえさん」の声：chibi-ttsの声の追加機能で学習したモデル。Copyright 2026 Sakasegawa, Apache License 2.0

- https://sorafjah.github.io/tts/LICENSE.txt
- https://sorafjah.github.io/tts/THIRD-PARTY-NOTICES.txt
