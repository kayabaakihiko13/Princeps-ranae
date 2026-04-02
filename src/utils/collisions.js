export function checkCollision(a, b) {
    return (
        a.x < b.x + (b.width ?? b.radius * 2) &&
        a.x + (a.width ?? a.radius * 2) > b.x &&
        a.y < b.y + (b.height ?? b.radius * 2) &&
        a.y + (a.height ?? a.radius * 2) > b.y
    );
}

export function circleRectCollision(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    return (dx * dx + dy * dy) < (circle.radius * circle.radius);
}

export function distance(a, b) {
    const dx = (a.x + a.width / 2) - (b.x + b.width / 2);
    const dy = (a.y + a.height / 2) - (b.y + b.height / 2);
    return Math.sqrt(dx * dx + dy * dy);
}