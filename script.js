const canvas = document.getElementById("gameCanvas");
const deathSound = document.getElementById("deathSound");
const bgMusic = document.getElementById("bgMusic");
const ctx = canvas.getContext("2d");

let gameState="menu";

let level=1;
let coinsCollected=0;
let totalCoins=0;
let obstacleCount=0;
let historyData=[];

let targets={1:10,2:7,3:7,4:8,5:8};

let gameSpeed=2;
let gravity=0.5;
let pipeGap=200;

// SHOP SYSTEM
let birds={
 default:{img:"bird.gif",owned:true,price:0},
 pink:{img:"pinkbird.gif",owned:false,price:70},
 blue:{img:"bluebird.gif",owned:false,price:120}
};

let equippedBird="default";
let birdImg=new Image();
updateEquippedBird();

function updateEquippedBird(){
 birdImg.src=birds[equippedBird].img;
}

const coinImg=new Image();
coinImg.src="coin.png";
const coinSound=document.getElementById("coinSound");

let bird={x:150,y:300,width:60,height:50,velocity:0};
let pipes=[];
let coins=[];
let frames=0;

function startGame(){
 level=1;
 coinsCollected=0;
 obstacleCount=0;
 pipes=[];
 coins=[];
 gameSpeed=2;
 pipeGap=200;
 bird.y=300;
 bird.velocity=0;
 gameState="playing";
}

function createPipe(){
 let topHeight=Math.random()*(canvas.height-pipeGap-150)+50;
 let bottomY=topHeight+pipeGap;

 pipes.push({x:canvas.width,topHeight,bottomY,passed:false});
 coins.push({x:canvas.width+25,y:topHeight+pipeGap/2-15,size:30,collected:false});
}

document.addEventListener("keydown",e=>{
 if(gameState==="playing") bird.velocity=-8;
});

canvas.addEventListener("click",e=>{
    // start background music once
if(bgMusic.paused){
 bgMusic.volume = 0.5; // adjust if needed
 bgMusic.play();
}
 let rect=canvas.getBoundingClientRect();
 let x=e.clientX-rect.left;
 let y=e.clientY-rect.top;

 if(gameState==="menu"){
  if(btn(x,y,300,200)) startGame();
  if(btn(x,y,300,300)) gameState="shop";
  if(btn(x,y,300,400)) gameState="history";
 }

 if(gameState==="shop"){
  shopClick(x,y);
  if(btn(x,y,300,500)) gameState="menu";
 }

 if(gameState==="history"){
  if(btn(x,y,300,500)) gameState="menu";
 }

 if(gameState==="gameOver"){
  if(btn(x,y,canvas.width/2-100,canvas.height/2+20)) gameState="menu";
 }

 if(gameState==="levelComplete"){
  nextLevel();
 }
});

function btn(x,y,bx,by){
 return x>bx&&x<bx+200&&y>by&&y<by+60;
}

// GAME
function updateGame(){

 bird.velocity+=gravity;
 bird.y+=bird.velocity;

 if(bird.y<=0||bird.y+bird.height>=canvas.height) gameOver();

 pipes.forEach(pipe=>{
  pipe.x-=gameSpeed;

  if(!pipe.passed&&pipe.x+50<bird.x){
   pipe.passed=true;
   obstacleCount++;
  }

  if(bird.x<pipe.x+50&&bird.x+bird.width>pipe.x&&(bird.y<pipe.topHeight||bird.y+bird.height>pipe.bottomY)){
   gameOver();
  }
 });

 coins.forEach(coin=>{
  coin.x-=gameSpeed;
  if(!coin.collected&&bird.x<coin.x+coin.size&&bird.x+bird.width>coin.x&&bird.y<coin.y+coin.size&&bird.y+bird.height>coin.y){
   coin.collected=true;
   coinsCollected++;
   coinSound.play();
  }
 });

 pipes=pipes.filter(p=>p.x>-50);
 coins=coins.filter(c=>c.x>-30);

 if(frames%120===0) createPipe();

 if(obstacleCount>=targets[level]){
  if(level===5){
   gameState="youWin";
   totalCoins+=coinsCollected;
   historyData.push(coinsCollected);
  } else gameState="levelComplete";
 }
}

function drawGame(){
 ctx.fillStyle="black";
 ctx.fillRect(0,0,canvas.width,canvas.height);

 ctx.drawImage(birdImg,bird.x,bird.y,bird.width,bird.height);

 ctx.fillStyle="green";
 pipes.forEach(p=>{
  ctx.fillRect(p.x,0,50,p.topHeight);
  ctx.fillRect(p.x,p.bottomY,50,canvas.height-p.bottomY);
 });

 coins.forEach(c=>{
  if(!c.collected) ctx.drawImage(coinImg,c.x,c.y,c.size,c.size);
 });

 drawUI();
}

// UI
function drawUI(){

 let leftMargin = 50;
 let topMargin = 60;

 ctx.fillStyle="yellow";
 ctx.font="18px Arial";
 ctx.textAlign="left";
 ctx.fillText("Level: " + level, leftMargin, topMargin);
 ctx.fillText("Coins: " + coinsCollected, leftMargin, topMargin + 25);

 let barWidth = 300;
 let barHeight = 15;
 let barX = canvas.width/2 - barWidth/2;
 let barY = 40;

 let progress = obstacleCount / targets[level];

 ctx.strokeStyle="white";
 ctx.strokeRect(barX, barY, barWidth, barHeight);

 ctx.fillStyle="green";
 ctx.fillRect(barX, barY, barWidth * progress, barHeight);

 ctx.fillStyle="yellow";
 ctx.textAlign="left";
 ctx.fillText(obstacleCount + " / " + targets[level], barX + barWidth + 10, barY + 13);
}

function nextLevel(){
 level++;
 obstacleCount=0;
 pipes=[];
 coins=[];
 gameSpeed+=2;
 pipeGap-=10;
 bird.y=300;
 bird.velocity=0;
 gameState="playing";
}

function gameOver(){
 gameState="gameOver";
 totalCoins+=coinsCollected;
 historyData.push(coinsCollected);
}

// SCREENS
function drawMenu(){
 ctx.fillStyle="white";
 ctx.font="50px Arial";
 ctx.textAlign="center";
 ctx.fillText("FLAPPY BIRD",canvas.width/2,120);
 ctx.font="20px Arial";
 ctx.fillText("Coins: "+totalCoins,canvas.width/2,170);
 drawBtn("Play",300,200);
 drawBtn("Shop",300,300);
 drawBtn("History",300,400);
}

// ⭐ FIXED GAME OVER ⭐
function gameOver(){

 // play death sound
 deathSound.currentTime = 0;
 deathSound.play();

 gameState="gameOver";
 totalCoins+=coinsCollected;
 historyData.push(coinsCollected);
}

function drawHistory(){
 ctx.fillStyle="white";
 ctx.font="40px Arial";
 ctx.textAlign="center";
 ctx.fillText("HISTORY",canvas.width/2,100);
 historyData.forEach((h,i)=>{
  ctx.fillText("Coins: "+h,canvas.width/2,200+i*40);
 });
 drawBtn("Back",300,500);
}

function drawShop(){
 ctx.fillStyle="white";
 ctx.font="40px Arial";
 ctx.textAlign="center";
 ctx.fillText("SHOP",canvas.width/2,100);
 ctx.fillText("Coins: "+totalCoins,canvas.width/2,140);
 drawBirdCard("pink",200,200);
 drawBirdCard("blue",450,200);
 drawBtn("Back",300,500);
}

function drawBirdCard(type,x,y){
 let b=birds[type];
 ctx.strokeStyle="white";
 ctx.strokeRect(x,y,150,180);
 let img=new Image();
 img.src=b.img;
 ctx.drawImage(img,x+25,y+20,100,80);
 ctx.fillStyle="yellow";
 ctx.fillText(type.toUpperCase(),x+75,y+120);
 if(!b.owned) drawBtn("Buy "+b.price,x,y+140);
 else{
  if(equippedBird===type) drawBtn("Equipped",x,y+140);
  else drawBtn("Equip",x,y+140);
 }
}

function shopClick(x,y){
 checkBird(x,y,"pink",200,200);
 checkBird(x,y,"blue",450,200);
}

function checkBird(x,y,type,bx,by){
 if(x>bx&&x<bx+150&&y>by+140&&y<by+200){
  let b=birds[type];
  if(!b.owned){
   if(totalCoins>=b.price){
    totalCoins-=b.price;
    b.owned=true;
   }
  }else{
   equippedBird=type;
   updateEquippedBird();
  }
 }
}

function drawBtn(text,x,y){
 ctx.fillStyle="green";
 ctx.fillRect(x,y,200,60);
 ctx.fillStyle="white";
 ctx.font="28px Arial";
 ctx.textAlign="center";
 ctx.fillText(text,x+100,y+38);
 ctx.textAlign="left";
}

function gameLoop(){
 ctx.clearRect(0,0,canvas.width,canvas.height);

 if(gameState==="menu") drawMenu();
 else if(gameState==="shop") drawShop();
 else if(gameState==="history") drawHistory();
 else if(gameState==="playing"){updateGame();drawGame();}
 else if(gameState==="gameOver") drawGameOver();
 else if(gameState==="levelComplete"){ctx.fillStyle="white";ctx.fillText("Level Complete",300,300);}
 else if(gameState==="youWin"){ctx.fillStyle="white";ctx.fillText("YOU WON!",300,300);}

 frames++;
 requestAnimationFrame(gameLoop);
}


function drawGameOver(){

    ctx.fillStyle = "black";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle = "red";
    ctx.font = "60px Arial";
    ctx.textAlign = "center";

    ctx.fillText("GAME OVER", canvas.width/2, canvas.height/2 - 40);

    drawBtn("Home", canvas.width/2 - 100, canvas.height/2 + 20);

    ctx.textAlign = "left";
}

gameLoop();