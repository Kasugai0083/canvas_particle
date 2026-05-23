import { Flower } from "./particles/types/flower.js"
import { Cloud } from "./particles/types/cloud.js"
import { Paper } from "./particles/types/paper.js"
import { createPetalSystem } from "./particles/createPetalSystem.js";

/**
 * @file particles_main.js
 * @description
 * パーティクルシステムのエントリーポイント
 * 画像を非同期で読み込み、システムを初期化して実行する
 */


// 画像配列作成
const petalPaths = Array.from({length:8},(_,i) => 
    `img/petal/petal${i + 1}.png`
);

// svgは危険
const cloudPaths = Array.from({length:3},(_,i) => 
    `img/petal/cloud${i + 1}.svg`
);

// canvasの指定
const canvas1 = document.getElementById("particle_test");

/**
 * 画像を非同期で読み込む
 * 全ての画像のロード完了後、配列で返す
 * @param {string[]} paths
 * @returns {Promise<HTMLImageElement[]>}
 */
function loadImages(paths){
    return Promise.all(
        paths.map(src => {
            return new Promise(resolve => {
                const img = new Image();
                img.src = src;
                img.onload = () => resolve(img);
            });
        })
    );
}

// 非同期処理（画像読み込み後に初期化を行う）
(async () => {
    // 画像ロード完了まで待つ
    const petalImgs = await loadImages(petalPaths);
    const cloudImgs = await loadImages(cloudPaths);

    // コントローラー、レンダーの初期化
    const system = createPetalSystem({
        canvas:canvas1,
        config:{
            wind:{x:0,y:0}
        }
    });

    // プリセットの使用
    system.addPreset("sakura", {
        images: petalImgs
    });
    system.addPreset("cloud", {
        images: cloudImgs
    });
    system.addPreset("paper");

    // 実行ループ
    system.loop();

})();