import { Petal } from "../core/Petal.js";
export class Flower extends Petal{
    hasBounce = true;
    afterMove(){
        // 揺れ
        this.swing += 0.03;
        this.x += Math.sin(this.swing) * 0.3;
    }

static spawn(context){

    const {images, view } = context;

    const x = Math.random() * view.width;
    const y = Math.random() * view.height;

    const img = images[Math.floor(Math.random() * images.length)];
    const ratio = img.naturalHeight / img.naturalWidth;

    const base = img.naturalWidth;

    const target = 50;
    const size = target * (base / 100) * (0.8 + Math.random() * 0.4);

    const vx = Math.random() * 1;
    const vy = 0.5 + Math.random() * 1 + size * 0.02;

    const rotation = Math.random() * Math.PI * 2;
    const rotationSpeed = (Math.random() - 0.5) * (0.2 / size * 10);

    const maxLife = 200 + Math.random() * 200;

    return ({
        x, y, vx, vy,
        rotation, rotationSpeed,
        size,
        weight: size * 0.03,
        maxLife,
        img,
        layer: "front",
        ratio
    });
}}