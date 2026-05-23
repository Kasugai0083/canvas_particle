/**
 * @file ParticleFactory.js
 * @description
 * パーティクルの生成を担当するクラス
 * ObjectPoolを利用してインスタンスを再利用し、
 * spawn関数で生成されたデータを流し込む
 */

export class ParticleFactory{

    /**
     * パーティクルの spawn 関数とオブジェクトプールを受け取る
     * @param {function} createFn 
     * @param {ObjectPool} pool 
     */
    constructor(createFn,pool){
        this.createFn = createFn;
        this.pool = pool;
    }

    /**
     * パーティクルを生成し、生成した pool を返す
     * @param {ContextObject} context 
     * @returns {Petal|null}
     */
    create(context){

        // プールから使いまわし用オブジェクトを取得
        const p = this.pool.get();

        // spawn関数で初期データを生成
        const data = this.createFn(context);
        if(!data) return null;

        // オブジェクトを再初期化
        p.reset(data);

        // 自分の所属プールを記録
        p.pool = this.pool;

        return p;
    }


}