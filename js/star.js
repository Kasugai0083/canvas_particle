const canvas = document.getElementById("starCanvas");
const ctx = canvas.getContext("2d");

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

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(dpr,0,0,dpr,0,0);
}

resizeCanvas();
window.addEventListener("resize",resizeCanvas);


class ShootingStar{

    // メンバ変数初期化
    x = 0;
    y = 0;
    speed = 10;
    angle = Math.PI / 4;
    length = 100;
    life = 0;
    maxLife = 30;
    

    constructor(options = {}){
        // 引数で初期化を可能にする
        Object.assign(this,options);
    }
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
    isDead(){
        return this.life >= this.maxLife;
    }
}

class ShootingStarFactory{
    constructor(canvas, config){
        this.canvas = canvas;
        this.config = config;
    }
    create(){
        const c = this.config;

        const x = Math.random() * this.canvas.width;
        const y = Math.random() * this.canvas.height * c.spawn.yRange;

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

        return new ShootingStar({
            x,y,angle,speed,length,maxLife,alpha: c.appearance.alpha
        });
    }
}

class StarController{
    ctx;
    stars;

    constructor(ctx){
        this.ctx = ctx;
        this.stars = [];
        this.factory = new ShootingStarFactory(canvas, STAR_CONFIG);
    }

    update(){
        // 星の更新処理
        this.stars.forEach(star => star.update());
        
        // 生きてる星だけ残す処理
        this.stars = this.stars.filter(star => !star.isDead());

        if(Math.random() < STAR_CONFIG.spawnRate){
            this.stars.push(this.factory.create());
        }

    }
    draw(){
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.stars.forEach(star => star.draw(this.ctx));
    }
    loop(){
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }
}

const controller = new StarController(ctx);
controller.loop();