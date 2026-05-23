import { ParticleFactory } from "./ParticleFactory.js";
import { ParticleEmitter } from "./ParticleEmitter.js";
import { ObjectPool } from "./ObjectPool.js";
import { Presets } from "../presets/index.js";
import { Petal } from "./Petal.js";

/**
 * @file PetalController.js
 * @description
 * パーティクルシステム全体を管理するコントローラー
 * 
 * Emitterの管理(生成)
 * Particleの更新
 * 描画の指示
 */


export class PetalController{

    /**
     * パーティクルシステムの初期化
     * 必要なエンジン(描画・生成・設定)をセットアップする
     * @param {CanvasRenderingContext2D } ctx 
     * @param {HTMLCanvasElement} canvas 
     * @param {PETAL_CONFIG} config 
     * @param {CanvasRenderer} renderer 
     */
    constructor(ctx,canvas,config, renderer){
        this.ctx = ctx;             /** @type {CanvasRenderingContext2D} 2dのキャンバス情報 */
        this.canvas = canvas;       /** @type {HTMLCanvasElement} canvasのDOM */       
        this.emitters = [];         /** @type {ParticleEmitter[]}  パーティクル生成器の配列 */
        this.renderer = renderer;   /** @type {CanvasRenderer} 描画エンジン */
        this.wind = config.wind;    /** @type {{x:number,y:number}}  風の情報*/
        
        /** @type {{width:number,height:number}} 表示領域(canvasの描画サイズ) */
        this.view = {                
            width : canvas.clientWidth,
            height: canvas.clientHeight      
        }

        /** 
         * レイヤーごとのパーティクル配列 
         * 描画順序 (bg => mid => front) を制御する
         * */
        this.layers = {           
            bg: [],
            mid: [],
            front: []
        };

    }

    /**
     * メンバのパーティクル生成器に新しいオブジェクトを追加
     * @param {ParticleEmitter} emitter 
     */
    addEmitter(emitter){
        this.emitters.push(emitter);
    }

    /**
     * パーティクル生成器とレイヤーの更新
     * @param {number} dt 
     */
    update(dt){

        const context = {
            layers: this.layers,
            view: this.view,
            wind: this.wind,
            dt
        };

        // 各生成期で生成処理
        this.emitters.forEach(e => {
            e.update(dt, context);
        });

        // 各レイヤーの更新処理
        for (const layerKey in this.layers) {
            const layer = this.layers[layerKey];
            for (let i = layer.length - 1; i >= 0; i--) {
                const p = layer[i];

                // レイヤーの更新
                p.update(context);
                if (p.isDead(context)) {
                    layer.splice(i, 1);

                    // 死亡したpをpoolに後入れ
                    // Particleは生成時に pool が紐づけられている前提
                    p.pool.release(p);
                }
            }
        }
    }

    /**
     * 表示領域の再取得
     * @param {HTMLCanvasElement} canvas 
     */
    resize(canvas){
        this.view.width = canvas.clientWidth;
        this.view.height = canvas.clientHeight;            
    }


    /**
     * dtを秒換算に変換
     * 毎秒毎の処理を実行
     */
    loop(){
        // 現在時刻を取得(ミリ秒)
        const now = performance.now();

        // 前フレームとの差分時間がないか変換(秒に変換)
        // this.lastTimeが無い初回は now を使って差分を0にする
        const rawDt = (now - (this.lastTime || now)) / 1000;
        
        // 次フレームに保存
        this.lastTime = now;

        // dtの上限を制限
        // ⇒タブ復帰時に一気に進みすぎるのを防ぐ
        const dt = Math.min(rawDt,0.033);

        // パーティクルの更新(位置・寿命・生成など)
        this.update(dt);

        // 描画処理
        this.renderer.draw(this.layers, this.view);

        // 次フレームを予約(ブラウザの最適タイミングで実行)
        requestAnimationFrame(() => this.loop());
    }


    /**
     * パーティクルのエンジンを初期化
     * @param {Object} options
     * @param {{context:Object}=>Petal} options.spawn
     * @param {number|function} options.rate
     * @param {()=>Petal} options.create
     * @param {number} [options.PoolSize]
     * @param {Object} [options.extra]
     */
    addEffect({spawn,rate,create,poolSize = 100,extra = {}}){
        
        const pool = new ObjectPool(create,poolSize);

        const factory = new ParticleFactory((context) => {
            return spawn({
                ...context,
                ...extra
            });
        },pool);

        const emitter = new ParticleEmitter(factory,rate);
        this.addEmitter(emitter);
    }

    /**
     * プリセットからパーティクルのエンジンを設定
     * @param {String} name 
     * @param {Option} extra 
     * @returns 
     */
    addPreset(name, extra = {}){

        const preset = Presets[name];

        if(!preset) return;

        this.addEffect({
            ...preset,
            extra
        });
    }
}