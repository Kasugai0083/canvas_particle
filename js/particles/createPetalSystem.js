import { CanvasRenderer } from "./core/CanvasRenderer.js";
import { PetalController } from "./core/PetalController.js";

/**
 * @file createPetalSystem.js
 * @description
 * パーティクルシステムを初期化する
 * canvas要素を元に Renderer / Controller を生成し、
 * リサイズ対応を含めたセットアップを行う
 * 
 * @param {{canvas:HTMLCanvasElement,config:Object}} options
 * @return {PetalController}
 */
export function createPetalSystem(options){

    const {canvas,config} = options;

    // canvasを2dで初期化
    const ctx = canvas.getContext("2d");

    // レンダー初期化
    const renderer = new CanvasRenderer(ctx,canvas);

    // オブジェクトコントローラー初期化
    const controller = new PetalController(ctx, canvas, config, renderer);

    // 親要素のサイズに合わせてcanvasをリサイズ
    function resizeCanvas(){
        const rect = canvas.parentElement.getBoundingClientRect();

        const dpr = window.devicePixelRatio || 1;

        // CSS表示サイズと実ピクセルサイズを分離(Retina対応)
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        // 表示サイズ（CSS）
        canvas.style.width = rect.width + "px";
        canvas.style.height = rect.height + "px";

        controller.resize(canvas);

    }


    // リサイズ時のサイズ再計算処理
    let resizeTimer;

    // リサイズ時の発火
    const observer = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        
        // resizeイベントの連続発火を防ぐため、50ms遅延させる（デバウンス）
        resizeTimer = setTimeout(resizeCanvas, 50);
    });

    // 親要素のサイズ変化を監視し、canvasサイズを追従させる
    observer.observe(canvas.parentElement);
    resizeCanvas();

    return controller;
}