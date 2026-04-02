export class Projectile {
    constructor(x, y, dx, dy) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 12;
        this.dx = dx;
        this.dy = dy;
        this.radius = 6;
        this.trail = [];
    }

    update(dt) {
        this.trail.push({ x: this.x, y: this.y, alpha: 1 });
        if (this.trail.length > 8) this.trail.shift();
        
        this.trail.forEach(t => t.alpha -= 0.12);
        this.trail = this.trail.filter(t => t.alpha > 0);
        
        this.x += this.dx;
        this.y += this.dy;
    }

    isOffscreen(canvasWidth) {
        return this.x < -20 || this.x > canvasWidth + 20;
    }

    draw(ctx) {
        for (const t of this.trail) {
            ctx.fillStyle = `rgba(255, 100, 0, ${t.alpha * 0.5})`;
            ctx.beginPath();
            ctx.arc(t.x + this.width/2, t.y + this.height/2, this.radius * 0.8, 0, Math.PI * 2);
            ctx.fill();
        }
        
        const gradient = ctx.createRadialGradient(
            this.x + this.width/2, this.y + this.height/2, 0,
            this.x + this.width/2, this.y + this.height/2, this.radius
        );
        gradient.addColorStop(0, '#FFFF00');
        gradient.addColorStop(0.4, '#FF6600');
        gradient.addColorStop(1, '#CC0000');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.ellipse(this.x + this.width/2, this.y + this.height/2, this.radius, this.radius * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 200, 0.8)';
        ctx.beginPath();
        ctx.arc(this.x + this.width/2 - 2, this.y + this.height/2 - 2, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}
