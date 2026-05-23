# Particle System

Canvasベースの軽量パーティクルエンジン

- オブジェクトプール対応(パーティクルの再利用)
- プリセット利用可能(presets/index.js 参照)
- 案件ごとにクラスを書き換える前提設計

---

## Quick Start
<canvas id="particle_test"></canvas>
<script type="module" src="js/particles_main.js"></script>
該当HTMLに上記のタグを配置する
imageは particles_main.js で指定

---

## Architecture

[Emitter] → [Factory] → [Pool] → [Particle]

- Emitter: 生成タイミング管理
- Factory: 生成処理
- Pool: 再利用
- Particle: 実体（Flower, Paperなど）

---

##  Tips

### サイズが小さい
→ DPR（devicePixelRatio）を確認

### 画像がundefined
→ loadImagesのawait忘れ

### パーティクルが消えない
→ isDeadの条件確認

--

## 📘 JavaScript難読メモ

```js
### 🔹 分割代入
const {dt, wind} = context;
👉 context.dt → dt として使える
👉 context.wind → wind として使える

### 🔹 分割引数
👉 引き渡した値を{}内の変数で分割して受け取れる

### 🔹 スプレッド構文
const context = { x: 1, y: 2 };
const extra = { images: ["a.png"] };
result = {
  ...context,
  ...extra
}
result = {
  x: 1,
  y: 2,
  images: ["a.png"]
}
👉 context + extra を合体
### 🔹スプレッド構文の使い分け
{ ...a, ...b }
👉 オブジェクトを合体

{ ...a, b }
👉 aをコピーして、bというプロパティを追加
### 🔹 Object.assign
constructor(option = {}){
    Object.assign(this, option);
}

option = {}
👉 引数が渡されなかった場合、空オブジェクト {} が入る
👉 undefined対策

Object.assign(コピー先, コピー元)
👉 optionの中身をthisにコピーする

例：
const p = new Petal({
  x: 100,
  y: 200,
  size: 50
});

new Petal({
  foo: 999
});

### 🔹 dtについて
👉 とりあえず、*60すると処理落ちしてても1秒として処理できるゾ


### 🔹 requestAnimationFrame
requestAnimationFrame(関数)
👉 ブラウザに「次の描画タイミングでこれ実行して」って予約する



---