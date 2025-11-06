// Mobile-friendly Snake game (vanilla JS)
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

let tileSize = 20; // will be recalculated
let cols = 20, rows = 20;
let snake, dir, food, score, running, tickInterval, speed;

function fitCanvas() {
  // make canvas pixel size match layout size
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);

  // base grid to fit canvas cleanly
  // try to keep between 15 and 30 columns depending on width
  cols = Math.max(12, Math.min(30, Math.floor(rect.width / 18)));
  rows = Math.max(12, Math.floor(rect.height / (rect.width/cols)));
  tileSize = Math.floor(rect.width / cols);
}

function resetGame() {
  fitCanvas();
  snake = [{x: Math.floor(cols/2), y: Math.floor(rows/2)}];
  dir = {x:1,y:0};
  spawnFood();
  score = 0;
  speed = 120; // ms per move
  running = false;
  updateScore();
  draw();
}

function spawnFood(){
  let tries = 0;
  do{
    food = {x: Math.floor(Math.random()*cols), y: Math.floor(Math.random()*rows)};
    tries++;
  } while(snake.some(s => s.x===food.x && s.y===food.y) && tries<1000);
}

function updateScore(){
  scoreEl.textContent = `Score: ${score}`;
}

function startGame(){
  if(running) return;
  running = true;
  tickInterval = setInterval(tick, speed);
}

function pauseGame(){
  running = false;
  clearInterval(tickInterval);
}

function gameOver(){
  pauseGame();
  alert(`Game over — score ${score}`);
}

function tick(){
  const head = {...snake[0]};
  head.x += dir.x;
  head.y += dir.y;

  // wall collision
  if(head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows){
    gameOver();
    return;
  }

  // self collision
  if(snake.some(s => s.x === head.x && s.y === head.y)){
    gameOver();
    return;
  }

  snake.unshift(head);

  // eat food
  if(head.x === food.x && head.y === food.y){
    score += 1;
    updateScore();
    spawnFood();
    // speed up slightly
    if(speed>40){
      speed = Math.max(40, speed - 3);
      clearInterval(tickInterval);
      tickInterval = setInterval(tick, speed);
    }
  } else {
    snake.pop();
  }

  draw();
}

function draw(){
  // clear
  ctx.fillStyle = '#020617';
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // draw grid background (subtle)
  for(let x=0;x<cols;x++){
    for(let y=0;y<rows;y++){
      ctx.fillStyle = (x+y)%2 ? '#061125' : '#041021';
      ctx.fillRect(x*tileSize, y*tileSize, tileSize, tileSize);
    }
  }

  // draw food
  ctx.fillStyle = '#ff4d4d';
  roundRect(ctx, food.x*tileSize+2, food.y*tileSize+2, tileSize-4, tileSize-4, 4);
  ctx.fill();

  // draw snake
  for(let i=0;i<snake.length;i++){
    const s = snake[i];
    ctx.fillStyle = i===0 ? '#22c55e' : '#0bb06b';
    roundRect(ctx, s.x*tileSize+1, s.y*tileSize+1, tileSize-2, tileSize-2, 6);
    ctx.fill();
  }
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}

// controls
document.querySelectorAll('.ctl').forEach(b=>{
  b.addEventListener('touchstart', e => {
    e.preventDefault();
    const d = b.dataset.dir; setDirection(d);
  }, {passive:false});
  b.addEventListener('click', () => setDirection(b.dataset.dir));
});

function setDirection(name){
  const map = {up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0}};
  const nd = map[name];
  if(!nd) return;
  // prevent reversing directly
  if(snake.length>1 && nd.x === -dir.x && nd.y === -dir.y) return;
  dir = nd;
}

// keyboard
window.addEventListener('keydown', e=>{
  const keyMap = {ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', s:'down', a:'left', d:'right'};
  const name = keyMap[e.key];
  if(name) setDirection(name);
});

// swipe detection for touch devices
let touchStart = null;
window.addEventListener('touchstart', e => {
  if(e.touches && e.touches[0]) touchStart = {x:e.touches[0].clientX, y:e.touches[0].clientY};
}, {passive:true});
window.addEventListener('touchend', e => {
  if(!touchStart) return;
  if(!e.changedTouches || !e.changedTouches[0]){ touchStart = null; return; }
  const dx = e.changedTouches[0].clientX - touchStart.x;
  const dy = e.changedTouches[0].clientY - touchStart.y;
  const absX = Math.abs(dx), absY = Math.abs(dy);
  if(Math.max(absX,absY) < 20){ touchStart = null; return; }
  if(absX > absY){ setDirection(dx>0 ? 'right' : 'left'); }
  else { setDirection(dy>0 ? 'down' : 'up'); }
  touchStart = null;
}, {passive:true});

// UI buttons
startBtn.addEventListener('click', ()=>startGame());
pauseBtn.addEventListener('click', ()=>pauseGame());
resetBtn.addEventListener('click', ()=>{ pauseGame(); resetGame(); });

// handle resize
let resizeTimer = null;
window.addEventListener('resize', ()=>{
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(()=>{
    const wasRunning = running;
    pauseGame();
    fitCanvas();
    draw();
    if(wasRunning) startGame();
  }, 120);
});

// init on load
window.addEventListener('load', ()=>{
  resetGame();
});
