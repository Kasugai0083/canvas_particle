import { Petal } from "../core/Petal.js";
export class Cloud extends Petal{

    // 風の処理
    applyWind(wind){
        this.vx += wind.x * (1 / this.weight);
    }
    applyGravity(){}
    update(wind){
        super.update(wind);
        this.vy = 0;
    }


static spawn(context){

    const { layers, view, images } = context;

    let x, y;
    let safe = false;
    let attempts = 0;

    const img = images[Math.floor(Math.random() * images.length)];
    const ratio = img.naturalHeight / img.naturalWidth;

    const depth = 0.5 + Math.random();
    const size = (200 + Math.random() * 200) * depth;

    while (!safe && attempts < 20) {

        x = Math.random() * view.width;
        y = Math.random() * (view.height * 0.3 - size) + size / 2;

        safe = true;

        for (const p of layers.bg) {

            if (!(p instanceof Cloud)) continue;

            const dx = x - p.x;
            const dy = y - p.y;

            const minDist = p.size + 50;

            if (dx * dx + dy * dy < minDist * minDist) {
                safe = false;
                break;
            }
        }

        attempts++;
    }

    if (!safe) return null;

    return({
        x,
        y,
        vx: (0.2 + Math.random() * 0.3) * depth,
        size,
        weight: 10,
        rotationSpeed: 0,
        img,
        maxLife: 200,
        layer: "bg",
        ratio
    });
}
}
