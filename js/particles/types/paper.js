import { Petal } from "../core/Petal.js";
// 負の値対応のランダム関数
function rand(min, max){
    return Math.random() * (max - min) + min;
}

   function darkenColor(hex,factor = 0.6){
        const r = parseInt(hex.substr(1,2),16);
        const g = parseInt(hex.substr(3,2),16);
        const b = parseInt(hex.substr(5,2),16);

        const nr = Math.floor(r * factor);
        const ng = Math.floor(g * factor);
        const nb = Math.floor(b * factor);

        return `rgb(${nr},${ng},${nb})`;
    }
export class Paper extends Petal{

    constructor(option = {}){
        super(option);
    }

    afterMove(){
        this.rotationX += this.rotationXSpeed;

        // 揺れ
        this.swing += 0.1;
        this.x += Math.sin(this.swing) * 0.3;

        // 空気抵抗
        this.vx *= 0.99;
    }

    static spawn(context){

        const {view} = context;

        const x = rand(-50, view.width + 50);
        const y = rand(-80,-20);

        const vx = rand(-0.5,0.5);
        const vy = rand(0.5,1.5);

        const rotation = Math.random() * Math.PI * 2;

        const rotationSpeed = rand(0.1,0.3);

        const rotationX = Math.random() * Math.PI * 2;

        const rotationXSpeed = rand(0.03,0.08);

        const t = Math.random() ** 3;
        const size = 11 + t * (21 - 11);

        const weight = rand(0.1,0.3);
        const maxLife = 200 + Math.random() * (400 - 200);

        const colors = [
            "#ff4d4d",
            "#4da6ff",
            "#ffd24d",
            "#4dff88",
            "#d24dff"
        ];

        const colorFront = colors[Math.floor(Math.random() * colors.length)];
        const colorBack = darkenColor(colorFront,0.6);

        return({
            x,
            y,
            vx,
            vy,
            rotation,
            rotationSpeed,
            rotationX,
            rotationXSpeed,
            size,
            weight,
            maxLife,
            colorFront,
            colorBack,
            layer: "mid"
        });

    }
draw(ctx,dpr){
    const scaleY = Math.cos(this.rotationX);
    const color = scaleY > 0 ? this.colorFront : this.colorBack;

    const cos = Math.cos(this.rotation);
    const sin = Math.sin(this.rotation);

    ctx.setTransform(
        cos * dpr,
        sin * dpr,
        -sin * dpr * scaleY,
        cos * dpr * scaleY,
        this.x * dpr,
        this.y * dpr
    );

    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = color;

    ctx.fillRect(
        -this.size / 2,
        -this.size / 2,
        this.size,
        this.size * 0.6
    );

    // リセット
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha = 1;
}
    
}