const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const sizeInput = document.getElementById('size');
const colorInput = document.getElementById('color');
const drawBtn = document.getElementById('draw-btn');
const eraseBtn = document.getElementById('erase-btn');
const undoBtn = document.getElementById('undo-btn');
const cleanBtn = document.getElementById('clean-btn');

let mode = 'draw';
let lastPoint = null;
const undoStack = [];

ctx.lineCap = 'round';

function saveState() {
    undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

function setMode(newMode) {
    mode = newMode;
    drawBtn.classList.toggle('active', mode === 'draw');
    eraseBtn.classList.toggle('active', mode === 'erase');
}

function applyBrush() {
    ctx.lineWidth = sizeInput.value;
    ctx.strokeStyle = colorInput.value;
    ctx.fillStyle = colorInput.value;
    ctx.globalCompositeOperation = mode === 'erase' ? 'destination-out' : 'source-over';
}

function drawDot(point) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, sizeInput.value / 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawLine(from, to) {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
}

function undo() {
    if (undoStack.length > 0) {
        ctx.putImageData(undoStack.pop(), 0, 0);
    }
}

function cleanCanvas() {
    saveState();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function startDrawing(event) {
    saveState();
    applyBrush();
    lastPoint = { x: event.offsetX, y: event.offsetY };
    drawDot(lastPoint);
}

function draw(event) {
    if (!lastPoint) {
        return;
    }

    const currentPoint = { x: event.offsetX, y: event.offsetY };
    drawLine(lastPoint, currentPoint);
    lastPoint = currentPoint;
}

function stopDrawing() {
    lastPoint = null;
}

drawBtn.addEventListener('click', () => setMode('draw'));
eraseBtn.addEventListener('click', () => setMode('erase'));
undoBtn.addEventListener('click', undo);
cleanBtn.addEventListener('click', cleanCanvas);

canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseleave', stopDrawing);

setMode('draw');