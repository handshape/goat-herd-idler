export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawBubble(ctx, cx, topY, w, h, tailX, tailY) {
  const x = cx - w / 2;
  roundRect(ctx, x, topY, w, h, 10);
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fill();
  ctx.strokeStyle = "rgba(40, 40, 60, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const baseY = topY + h - 1;
  ctx.beginPath();
  ctx.moveTo(tailX - 7, baseY);
  ctx.lineTo(tailX, tailY);
  ctx.lineTo(tailX + 7, baseY);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fill();
}