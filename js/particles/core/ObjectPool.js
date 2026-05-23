/**
 * @file ObjectPool.js
 * @description
 * パーティクルの再利用を担当するクラス
 */

export class ObjectPool{

    /**
     * パーティクルの new を受け取りプールに生成する
     * @param {Petal} createFn 
     * @param {number} size 
     */
    constructor(createFn,size = 100){
        this.createFn = createFn;
        this.pool = [];

        for(let i = 0; i < size; i++){
            this.pool.push(this.createFn());
        }
    }

    /**
     * プールからパーティクルを取得する
     * 
     * プールにオブジェクトが残っていれば再利用する
     * 無い場合は新しく生成する
     * 
     * @returns {Petal}
     */
    get(){
        return this.pool.length > 0
            ? this.pool.pop()
            : this.createFn();
    }

    /**
     * 使いまわし用プールに petal を格納する
     * @param {Petal} obj 
     */
    release(obj){
        this.pool.push(obj);
    }

}