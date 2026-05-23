/**
 * @file Petal.js
 * @description
 * パーティクルの基底クラス。
 * 位置・速度・寿命などの共通プロパティと、更新ロジックを提供する。
 * 
 * 本クラスは「振る舞いのベース」を提供し、
 * 見た目や生成ロジックは継承先で定義する
 * - render()
 * - spawn()
 */

/**
 * @abstract
 */
export class Petal{
    
    x = 0;                                  /** @type {number} X座標 */
    y = 0;                                  /** @type {number} Y座標 */
    vx = 0;                                 /** @type {number} 横軸ベクトル強度 */
    vy = 0;                                 /** @type {number} 縦軸ベクトル強度 */
    rotation = 0;                           /** @type {number}　回転角(ラジアン) */
    rotationSpeed = 0;                      /** @type {number} 回転速度 */
    size = 0;                               /** @type {number} 大きさ */
    weight = 1;                             /** @type {number} 重さ */
    life = 0;                               /** @type {number} 経過寿命(フレーム換算) */
    maxLife = 300;                          /** @type {number} 体力の上限 */
    img = null;                             /** @type {HTMLImageElement|null} 画像情報 */
    alpha = 0;                              /** @type {number} 透過度, 1 => 不透過 */
    layer = 0;                              /** @type {number}  描画レイヤー順("bg" | "mid" | "front") */
    hasBounce = false;                      /** @type {boolean} 反射判定 */
    pool = null;                            /** @type {ObjectPool} 所属プール */
    swing = Math.random() * Math.PI * 2;    /** @type {number} 揺れの幅 */


    /**
     * インスタンス時に各値を初期化できる
     * @typedef {Object} PetalOptions
     * @property {number} [x]
     * @property {number} [y]
     * @property {number} [vx]
     * @property {number} [vy]
     * @property {number} [size]
     * @property {number} [weight]
     * @property {HTMLImageElement} [img]
     * @property {number} [layer]
     * @property {boolean} [hasBounce]
     */
    constructor(option = {}){
        Object.assign(this,option);
    }


     /**
     * パーティクルの状態を更新する
     * @typedef {Object} UpdateContext
     * @property {number} dt
     * @property {{x:number, y:number}} wind
     * @property {{width:number, height:number}} view
     */
    update(context){

        const { dt,wind,view } = context;

        this.applyWind(wind);
        this.applyGravity();
        this.beforeMove();
        this.move(dt);
        this.afterMove();

        if(this.hasBounce){
            this.reflect(view);
        }

        /**
         * 寿命処理
         */
        this.life += dt * 60;
        
        // 寿命処理HPで透過する場合
        const lifeRatio = this.life / this.maxLife;
        if(lifeRatio > .8){
            this.alpha = 1 - (lifeRatio - 0.8) / 0.2;
        }else{
            this.alpha = Math.min(this.alpha + 0.1, 1);
        }

        // HPでスケールする場合
        // // 出現
        // if (lifeRatio < 0.1) {
        //     const t = lifeRatio / 0.1;
        //     this.scale = 0.5 + 0.8 * t;
        // } 
        // else if (lifeRatio < 0.2) {
        //     const t = (lifeRatio - 0.1) / 0.1;
        //     this.scale = 1.3 - 0.3 * t;
        // }
        // // 消滅
        // else if (lifeRatio > 0.8) {
        //     const t = (lifeRatio - 0.8) / 0.2;
        //     this.scale = 1 - t * t;
        // }
        // // 通常
        // else {
        //     this.scale = 1;
        // }
    }


    /**
     * 風の処理
     * 軽いほど風の影響を強く受ける（weightの逆数を使用）
     * @param {{x:number, y:number}}wind 
     */
    applyWind(wind){
        this.vx += wind.x * (1 / this.weight);
        this.vy += wind.y * (1 / this.weight);
    }

    /**
     * 重力の影響を適用する
     * パーティクルの重さと基礎値を乗算し縦ベクトルに加算
     */
    applyGravity(){
        this.vy += 0.05 * this.weight;
    }

    /**
     * 移動処理
     * dt(秒)を60fps基準のフレーム数に変換
     * ⇒ フレーム依存の挙動を維持しつつ、時間依存にする
     * @param {number} dt
     */
    move(dt = 1){

        const frame = dt * 60;

        // 位置更新
        this.x += this.vx * frame;
        this.y += this.vy * frame;

        // 回転
        this.rotation += this.rotationSpeed * frame;

        // 回転抵抗
        this.rotationSpeed *= Math.pow(0.998, frame);
    }

    /**
     * 移動前のクラス個別の処理(継承想定)
     */
    beforeMove(){}

    /**
     * 移動後のクラス個別の処理(継承想定)
     */
    afterMove(){}

    /** 
    * パーティクルの死亡判定
    * @param {UpdateContext} context
    */
    isDead(context){
        const { view } = context;

        // 画面からmarginを超過した場合、真(死亡)
        const margin = 100;
        if(
            this.x < -margin ||
            this.x > view.width + margin ||
            this.y < -margin ||
            this.y > view.height + margin
        ){
            return true;
        }

        // 現在体力が最大体力を上回った場合、真(死亡)
        return this.life >= this.maxLife;
    }

    /** 
    * パーティクルの反射判定
    *  @param {{width:number,height:number}}view
    */
    reflect(view){

        const width = view.width;
        const height = view.height;

        const half = this.size * 0.5;

        // 右
        if(this.x + half > width){
            this.x = width - half;
            this.vx *= -1;
        }

        // 左
        if(this.x - half < 0){
            this.x = half;
            this.vx *= -1;
        }

        // 下
        if(this.y + half > height){
            this.y = height - half;
            this.vy *= -1;
        }

        // 上
        if(this.y - half < 0){
            this.y = half;
            this.vy *= -1;
        }
    }

    /**
    * オブジェクトプール再利用時の初期化処理
    * @typedef {Object} PetalOptions
    * @property {number} [x]
    * @property {number} [y]
    * @property {number} [vx]
    * @property {number} [vy]
    * @property {number} [size]
    * @property {number} [weight]
    * @property {HTMLImageElement} [img]
    * @property {number} [layer]
    * @property {boolean} [hasBounce]
    */
    reset(option = {}){
        Object.assign(this,option);

        this.life = 0;
        this.alpha = 0;
    }

    /**
     * 継承先にspawnがない場合エラー
     */
    static spawn(){
        throw new Error(`${this.name} must implement spawn()`);
    }
    /**
     * 継承先にrenderがない場合エラー
     */
    render(ctx){
        throw new Error("render() must be implemented");
    }
  
}