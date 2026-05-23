/**
 * @file CanvasRenderer.js
 * @description
 * パーティクルシステムの描画を担当する
 * クラスによって描画関数が異なるケースがあるので注意
 */

export class CanvasRenderer{

    /**
     * 描画エンジンの初期化
     * @param {CanvasRenderingContext2D } ctx 
     * @param {HTMLCanvasElement} canvas 
     */
    constructor(ctx,canvas){
        this.ctx = ctx;
        this.canvas = canvas;

        // デバイスのピクセルレシオを取得(Retinaなど)
        this.dpr = window.devicePixelRatio || 1;
    }

    /**
     * レイヤー内のパーティクルを描画
     * @param {Array} layer 
     * @param {number} vw 
     * @param {number} vh 
     */
    drawArray(layer, vw, vh){

        for (let i = 0; i < layer.length; i++) {

            const p = layer[i]; 

            // 画面外のパーティクルは描画しない(無駄な描画処理を削減)
            if (
                p.x + p.size < 0 ||
                p.x - p.size > vw ||
                p.y + p.size < 0 ||
                p.y - p.size > vh
            ) continue;

            if (p.draw) {
                // パーティクルが個別のdrawを所持している場合
                p.draw(this.ctx,this.dpr);
            } else {
                // 通常の2D描画
                this.drawPetal(p);
            }
        }
    }

    /**
     * Controller loopで呼び出される描画関数
     * @param {Array} layers 
     */
    draw(layers,view){

        const ctx = this.ctx;
        
        // transformをリセットしてからクリア(前フレームの影響を消す)
        // DPRはdrawPetal側で個別に適用している
        ctx.setTransform(1,0,0,1,0,0);
        ctx.clearRect(0,0,this.canvas.width,this.canvas.height);

        const vw = view.width;
        const vh = view.height;

        // 3レイヤー分中身を描画
        this.drawArray(layers.bg, vw, vh);
        this.drawArray(layers.mid, vw, vh);
        this.drawArray(layers.front, vw, vh);
    }

    /**
     * 2dCanvasの描画
     * @param {Object} p 
     */
    drawPetal(p){
        const ctx = this.ctx;
        const dpr = this.dpr;

        // 高解像度たいおうのためDPRを適応(canvas内部解像度と合わせる)
        const w = p.size * dpr;
        const h = p.size * p.ratio * dpr;

        // 現在の描画状態(位置・回転・透明度など)を保存
        ctx.save();

        // 描画の基準点をパーティクルの位置に移動
        ctx.translate(p.x * dpr,p.y * dpr);

        // 現在の基準点(translate後)を中心に回転
        ctx.rotate(p.rotation);

        // 透明度を適用
        ctx.globalAlpha = p.alpha;
        // ctx.scale(p.scale, p.scale);

        // 画像を中心基準で描画
        ctx.drawImage(
            p.img,
            -w / 2,
            -h / 2,
            w,
            h
        );

        // 保存した状態に戻す(他のパーティクルに影響させない)
        ctx.restore();
    }

}