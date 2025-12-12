// 打方塊 - 簡單版 Breakout
// 控制: 移動滑鼠或使用左右方向鍵，點擊或按空白鍵發射球/暫停
(function(){
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const livesEl = document.getElementById('lives');
  const restartBtn = document.getElementById('restart');

  // 遊戲設定
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;

  // paddle
  const paddle = { w: 120, h: 14, x: (WIDTH-120)/2, y: HEIGHT-40, speed: 8 };

  // ball
  let ball = { x: WIDTH/2, y: HEIGHT/2, r: 8, vx: 4*(Math.random()>.5?1:-1), vy: -4 };

  // bricks
  const brickRows = 5;
  const brickCols = 9;
  const brick = { w: 72, h: 22, padding: 10, offsetTop: 60, offsetLeft: (WIDTH - (72*brickCols + 10*(brickCols-1)))/2 };
  let bricks = [];

  // state
  let score = 0;
  let lives = 3;
  let running = true;
  let ballLaunched = true;

  function initBricks(){
    bricks = [];
    for(let r=0;r<brickRows;r++){
      const row = [];
      for(let c=0;c<brickCols;c++){
        row.push({ x: 0, y: 0, status: 1 });
      }
      bricks.push(row);
    }
  }

  function resetBall(){
    ball.x = paddle.x + paddle.w/2;
    ball.y = paddle.y - ball.r - 2;
    ball.vx = 4*(Math.random()>.5?1:-1);
    ball.vy = -4;
    ballLaunched = false;
  }

  function startNewGame(){
    score = 0; lives = 3; running = true; ballLaunched = false; paddle.x = (WIDTH-paddle.w)/2; initBricks(); resetBall(); updateUI();
  }

  function updateUI(){
    scoreEl.textContent = '分數: '+score;
    livesEl.textContent = '生命: '+lives;
  }

  function draw(){
    ctx.clearRect(0,0,WIDTH,HEIGHT);

    // draw paddle
    ctx.fillStyle = '#06b6d4';
    roundRect(ctx,paddle.x,paddle.y,paddle.w,paddle.h,6,true,false);

    // draw ball
    ctx.beginPath();
    ctx.fillStyle = '#fb7185';
    ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);
    ctx.fill();

    // draw bricks
    for(let r=0;r<brickRows;r++){
      for(let c=0;c<brickCols;c++){
        const b = bricks[r][c];
        if(b.status){
          const bx = brick.offsetLeft + c*(brick.w+brick.padding);
          const by = brick.offsetTop + r*(brick.h+brick.padding);
          b.x = bx; b.y = by;
          // color by row
          const colors = ['#ef4444','#f97316','#f59e0b','#10b981','#3b82f6'];
          ctx.fillStyle = colors[r%colors.length];
          roundRect(ctx,bx,by,brick.w,brick.h,4,true,false);
        }
      }
    }

    // paused overlay
    if(!running){
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0,0,WIDTH,HEIGHT);
      ctx.fillStyle = '#fff'; ctx.font = '28px sans-serif'; ctx.textAlign='center';
      ctx.fillText('已暫停 - 按空白鍵或點擊繼續', WIDTH/2, HEIGHT/2);
    }
  }

  function roundRect(ctx,x,y,w,h,r,fill,stroke){
    if(typeof r === 'undefined') r = 5;
    ctx.beginPath();
    ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);
    ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);
    ctx.arcTo(x,y,x+w,y,r);
    ctx.closePath();
    if(fill) ctx.fill();
    if(stroke) ctx.stroke();
  }

  function collideBricks(){
    for(let r=0;r<brickRows;r++){
      for(let c=0;c<brickCols;c++){
        const b = bricks[r][c];
        if(b.status){
          if(ball.x > b.x && ball.x < b.x+brick.w && ball.y - ball.r < b.y+brick.h && ball.y+ball.r > b.y){
            ball.vy *= -1;
            b.status = 0;
            score += 10;
            updateUI();
            // check win
            if(checkWin()){
              running = false;
              setTimeout(()=>{ alert('你贏了！ 分數: '+score); startNewGame(); },50);
            }
            return;
          }
        }
      }
    }
  }

  function checkWin(){
    for(let r=0;r<brickRows;r++) for(let c=0;c<brickCols;c++) if(bricks[r][c].status) return false;
    return true;
  }

  function step(){
    if(!running){ draw(); requestAnimationFrame(step); return; }

    if(ballLaunched){
      ball.x += ball.vx; ball.y += ball.vy;

      // wall collisions
      if(ball.x + ball.r > WIDTH){ ball.x = WIDTH - ball.r; ball.vx *= -1; }
      if(ball.x - ball.r < 0){ ball.x = ball.r; ball.vx *= -1; }
      if(ball.y - ball.r < 0){ ball.y = ball.r; ball.vy *= -1; }

      // paddle collision
      if(ball.y + ball.r > paddle.y && ball.x > paddle.x && ball.x < paddle.x + paddle.w){
        // change angle based on hit position
        const collidePoint = (ball.x - (paddle.x + paddle.w/2)) / (paddle.w/2); // -1 .. 1
        const angle = collidePoint * (Math.PI/3); // max 60 degrees
        const speed = Math.hypot(ball.vx, ball.vy) || 5;
        ball.vx = speed * Math.sin(angle);
        ball.vy = -Math.abs(speed * Math.cos(angle));
        ball.y = paddle.y - ball.r - 1;
      }

      // bottom (miss)
      if(ball.y - ball.r > HEIGHT){
        lives -= 1; updateUI();
        if(lives <= 0){ running = false; setTimeout(()=>{ alert('遊戲結束，分數: '+score); startNewGame(); },50); return; }
        // reset ball on paddle
        resetBall();
      }

      collideBricks();
    } else {
      // keep ball above paddle before launch
      ball.x = paddle.x + paddle.w/2;
      ball.y = paddle.y - ball.r - 2;
    }

    draw();
    requestAnimationFrame(step);
  }

  // input
  let left = false, right = false;
  window.addEventListener('keydown', e=>{
    if(e.code === 'ArrowLeft') left = true;
    if(e.code === 'ArrowRight') right = true;
    if(e.code === 'Space'){
      if(!running){ running = true; } else if(!ballLaunched){ ballLaunched = true; } else { running = !running; }
    }
  });
  window.addEventListener('keyup', e=>{ if(e.code === 'ArrowLeft') left = false; if(e.code === 'ArrowRight') right = false; });

  // mouse to move paddle
  canvas.addEventListener('mousemove', e=>{
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    paddle.x = Math.max(0, Math.min(WIDTH - paddle.w, mx - paddle.w/2));
    if(!ballLaunched) { ball.x = paddle.x + paddle.w/2; }
  });

  // click to launch or toggle
  canvas.addEventListener('click', ()=>{
    if(!running) { running = true; return; }
    if(!ballLaunched) ballLaunched = true;
  });

  // touch support
  canvas.addEventListener('touchmove', e=>{
    const t = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const mx = (t.clientX - rect.left) * (canvas.width / rect.width);
    paddle.x = Math.max(0, Math.min(WIDTH - paddle.w, mx - paddle.w/2));
    if(!ballLaunched) ball.x = paddle.x + paddle.w/2;
  }, { passive:true });

  // restart
  restartBtn.addEventListener('click', startNewGame);

  // paddle auto-move when keyboard pressed
  function updatePaddle(){
    if(left) paddle.x -= paddle.speed;
    if(right) paddle.x += paddle.speed;
    paddle.x = Math.max(0, Math.min(WIDTH - paddle.w, paddle.x));
    requestAnimationFrame(updatePaddle);
  }

  // init
  initBricks(); resetBall(); updateUI(); updatePaddle(); requestAnimationFrame(step);
})();
