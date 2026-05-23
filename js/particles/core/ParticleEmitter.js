/**
 * @file ParticleEmitter.js
 * @description
 * ファクトリークラスを管理、レイヤーにパーティクルを生成する
 * 
 * 生成の指示 
 */

export class ParticleEmitter{

    /**
     * ファクトリークラスと生成頻度を指定
     * @param {ParticleFactory} factory 
     * @param {number|function} spawnPerSec 
     */
    constructor(factory,spawnPerSec){
        this.factory = factory;
        this.spawnPerSec = spawnPerSec;
        this.accumulator = 0;
    }

    /**
     * 生成処理
     * @param {number} dt 
     * @param {ContextObject} context 
     */
    update(dt,context){

        // 生成レートを取得
        // ・関数の場合：画面サイズなどに応じて動的に変化
        // ・数値の場合：固定レート
        const rate = (typeof this.spawnPerSec === "function")
            ? this.spawnPerSec(context)
            : this.spawnPerSec;

        // dt(経過時間)と生成レートから「生成すべき量」を加算
        // 例：rate=10なら1秒で10個 => dtごとに分割して蓄積
        this.accumulator += dt * rate;

        // accumulatorが1以上ならパーティクルを生成
        // → 小数分は繰り越されるため、フレームレートに依存しない生成になる     
        while(this.accumulator >= 1){
            // Factoryを通してパーティクルを生成(または再利用)
            // 内部で spawn が呼ばれ、初期化されたインスタンスが返る
            const p = this.factory.create(context);

            // パーティクルのレイヤー属性と合ったレイヤーにプッシュ
            if(p)context.layers[p.layer].push(p);

            this.accumulator -= 1;
        }
    }

}