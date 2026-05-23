const canvas = document.getElementById("particle_test");
const ctx = canvas.getContext("2d");
const rect = canvas.parentElement.getBoundingClientRect();

images = [];

const STAR_CONFIG = {
    spawn:{
        yRange: 0.1, // 発生の高さ
    },
    speed:{
        min: 6, // 最小速度
        max: 10 // 最大速度
    },
    length: {
        min:60, // しっぽの最小
        max:100 // しっぽの最大
    },
    life:{
        min:40, // 持続時間の最小
        max:70  // 持続時間の最大
    },
    angle:{
        base: Math.PI / 4,  // ベースの角度
        variance: 0.3       // 振れ幅
    },
    appearance:{
        alpha:0.4   // 透過度
    },
    direction:{
        mode: "left"    // 向き(left,right,random)
    },
    spawnRate: 0.02     // フレーム毎の発生率
}

// ウィンドウのリサイズとdpr対応
function resizeCanvas(){
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    canvas.style.width = rect.width + "px";
    canvas.style.height = rect.height + "px";

    ctx.setTransform(dpr,0,0,dpr,0,0);
}

window.addEventListener("resize", resizeCanvas);
let resizeTimer;

const observer = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 50);
});

observer.observe(canvas.parentElement);


class Petal{

    x = 0;
    y = 0;

    vx = 0;
    vy = 0;

    rotation = 0;
    rotationSpeed = 0;

    size = 0;
    weight = 1;

    life = 0;
    maxLife = 300;

    swing = Math.random() * Math.PI * 2;

    img = null;

    alpha = 0;

    layer = 0;

    hasBounce = false;

    constructor(option = {}){
        Object.assign(this,option);
    }

    update(wind){

        this.applyWind(wind);
        this.applyGravity();

        // クラス個別カスタム処理(前)
        this.beforeMove();

        this.move();

        // クラス個別カスタム処理(後)
        this.afterMove();

        // 寿命
        this.life++;

    }

    // 風の処理
    applyWind(wind){
        this.vx += wind.x * (1 / this.weight);
        this.vy += wind.y * (1 / this.weight);
    }

    // 重力の処理
    applyGravity(){
        this.vy += 0.05 * this.weight;
    }

    // 基本的な演算
    move(){

        // 位置更新
        this.x += this.vx;
        this.y += this.vy;

        // 回転
        this.rotation += this.rotationSpeed;

        // 回転抵抗
        this.rotationSpeed *= 0.998;
    }

    draw(ctx){
        const lifeRatio = this.life / this.maxLife;

        if(lifeRatio > .8){
            this.alpha = 1 - (lifeRatio - 0.8) / 0.2; 
        }else{
            this.alpha += 0.1;
        }

        const ratio = this.img.naturalHeight / this.img.naturalWidth;

        const w = this.size;
        const h = this.size * ratio;

        ctx.save();

        ctx.globalAlpha = this.alpha;

        ctx.translate(this.x,this.y);
        ctx.rotate(this.rotation);

        ctx.drawImage(
            this.img,
            -this.size / 2,
            -this.size / 2,
            w,
            h
        );
        ctx.restore();
    }

    // 継承用のカスタム処理
    beforeMove(){}
    afterMove(){}

    isDead(){
        // 画面外での死亡処理を追加(Y軸下)
        // if(this.y > canvas.height + 50) return true;

        return this.life >= this.maxLife;
    }
}

class Star extends Petal{
    // メンバ変数初期化
    x = 0;
    y = 0;
    speed = 10;
    angle = Math.PI / 4;
    length = 100;
    life = 0;
    maxLife = 30;

    // 風の処理
    applyWind(){}
    applyGravity(){}

    update(){
        // スピードと三角関数でベクトルを計算
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;

        // Update毎にライフを加算
        this.life++;
    }

    draw(ctx){

        // 軌跡のしっぽ部分を計算
        const tailX = this.x - Math.cos(this.angle) * this.length;
        const tailY = this.y - Math.sin(this.angle) * this.length;

        ctx.save();

        // フェード
        ctx.globalAlpha = 1 - (this.life / this.maxLife);

        const grad = ctx.createLinearGradient(
            this.x,this.y,tailX,tailY
        );

        grad.addColorStop(0,"rgba(255,255,255,1)");
        grad.addColorStop(1, "rgba(255,255,255,0)");

        ctx.strokeStyle = grad;

        // しっぽの幅
        ctx.lineWidth = 2;

        // 発光
        ctx.shadowColor = "White";
        ctx.shadowBlur = 20;

        ctx.beginPath();
        ctx.moveTo(this.x,this.y);
        ctx.lineTo(tailX,tailY);

        ctx.stroke();

        // --- 星の本体 ---
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "white";
        ctx.fill();

        ctx.restore();
    }
    static spawn(canvas, config, images, existingPetals = []){

        const worldWidth = canvas.width / (window.devicePixelRatio || 1);
        const worldHeight = canvas.height / (window.devicePixelRatio || 1);

        const c = config;

        const x = Math.random() * worldWidth;
        const y = Math.random() * worldHeight * c.spawn.yRange;

        const baseangle = c.angle.base;
        const variance = (Math.random() - 0.5) * c.angle.variance;

        let directionMultiplier = 1;

        let angle;

        if (c.direction.mode === "left") {
            angle = Math.PI - (baseangle + variance);
        }
        else if (c.direction.mode === "random") {
            if (Math.random() < 0.5) {
                angle = baseAngle + variance;
            } else {
                angle = Math.PI - (baseangle + variance);
            }
        }
        else {
            angle = baseangle + variance;
        }

        const speed = c.speed.min + Math.random() * (c.speed.max - c.speed.min);
        const length = c.length.min + Math.random() * (c.length.max - c.length.min);
        const maxLife = c.life.min + Math.random() * (c.life.max - c.life.min);

        return new Star({
            x,y,angle,speed,length,maxLife,alpha: c.appearance.alpha
        });
    }
}

class PetalFactory{
    constructor(canvas, config, images, ParticleClass){
        this.canvas = canvas;
        this.config = config;
        this.images = images;
        this.ParticleClass = ParticleClass;
    }

    create(existingPetals){
        return this.ParticleClass.spawn(
            this.canvas,
            this.config,
            this.images,
            existingPetals
        );
    }
    
}
class ParticleEmitter{
    constructor(factory,spawnRate){
        this.factory = factory;
        this.spawnRate = spawnRate;
    }

    spawn(petals){
        if(Math.random() < this.spawnRate){
            return this.factory.create(petals);
        }
        return null;
    }

}
class PetalController{
    constructor(ctx,canvas){
        this.ctx = ctx;
        this.canvas = canvas;
        
        this.emitters = [];
        this.petals = [];

        this.wind = [0,0];
    }

    addEmitter(emitter){
        this.emitters.push(emitter);
    }

    update(){

        // emitterから生成
        this.emitters.forEach(emitter => {
            const p = emitter.spawn(this.petals);
            if(p) this.petals.push(p);
        });

        // 更新
        this.petals.forEach(petal => petal.update(this.wind));
        this.petals = this.petals.filter(petal => !petal.isDead());

    }
    reflect(p){

        if(!p.hasBounce)return;

        const half = p.size * 0.5;

        // 右
        if(p.x + half > this.canvas.width / 2){
            p.x = (this.canvas.width / 2) - half;
            p.vx *= -1;
        }

        // 左
        if(p.x - half < 0){
            p.x = half;
            p.vx *= -1;
        }

        // 下
        if(p.y + half > this.canvas.height / 2){
            p.y = (this.canvas.height / 2) - half;
            p.vy *= -1;
        }

        // 上
        if(p.y - half < 0){
            p.y = half;
            p.vy *= -1;
        }

    }
    draw(){
        this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);

        this.petals.sort((a,b)=>a.layer - b.layer);

        this.petals.forEach(petal => {
            petal.draw(this.ctx);
        });
    }
    loop(){
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }
}

const controller = new PetalController(ctx,canvas);

const StarFactory = new PetalFactory(
    canvas,
    STAR_CONFIG,
    images,
    Star
);


const StarEmitter = new ParticleEmitter(StarFactory,0.2);
controller.addEmitter(StarEmitter);

controller.loop();