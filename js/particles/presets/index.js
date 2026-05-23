/**
 * @file presets/index.js
 * @description
 * パーティクル生成に必要な情報をパッケージした設定オブジェクト / 定義オブジェクト
 */
import { Flower } from "../types/flower.js";
import { Cloud } from "../types/cloud.js";
import { Paper } from "../types/paper.js";

/**
 * 画面幅に対応したスポーンレート
 * @param {{width:number,height:number}} view 
 * @param {number} density 
 * @returns {number}
 */
function calcSpawnRate(view, density = 0.0000001){
    const area = view.width * view.height;
    return area * density;
}

/**
 * パーティクル設定のプリセット
 * Controllerの addPreset から使用される
 * 
 * create    : ObjectPool用のインスタンス生成関数（newするだけ）
 * spawn     : パーティクルの初期データを生成する関数（位置・速度など）
 * rate      : 1秒あたりの生成数（Emitter内で dt と掛けて使用）
 * poolSize  : プール内の最大保持数（再利用数）
 */
export const Presets = {
    sakura: {
        create: () => new Flower(),
        spawn: Flower.spawn,
        rate: (ctx) => calcSpawnRate(ctx.view, 0.00005),
        poolSize: 80
    },

    cloud: {
        create: () => new Cloud(),
        spawn: Cloud.spawn,
        rate: 0.3,
        poolSize: 10
    },

    paper: {
        create: () => new Paper(),
        spawn: Paper.spawn,
        rate: 20,
        poolSize: 100
    }
};
