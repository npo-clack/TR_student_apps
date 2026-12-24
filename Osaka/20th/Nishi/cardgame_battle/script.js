const cardMaster={
1:{id:1,name:'Long-sword.png',type:'normal',atk:1,image:'Long-sword.png'},
2:{id:2,name:'Crossbow.png',type:'wind',atk:2,image:'Crossbow.png'},
3:{id:3,name:'Spear.png',type:'normal',atk:3,image:'Spear.png'},
4:{id:4,name:'Hammer.png',type:'rock',atk:5,image:'Hammer.png'},
5:{id:5,name:'Scythe.png',type:'dark',atk:8,image:'Scythe.png'},
6:{id:6,name:'Cane.png',type:'nature',atk:4,effect:'heal',image:'Cane.png'},
7:{id:7,name:'Weak_armor.png',type:'normal',def:3,effect:'shield',image:'Weak_armor.png'},
8:{id:8,name:'Strong-cloak.png',type:'normal',def:8,effect:'shield',image:'Strong-cloak.png'},
9:{id:9,name:'Normal-armor.png',type:'Normal',def:5,effect:'shield',image:'Normal-armor.png'},
};

const TOTAL_CARDS=9;

let player={hp:40,hand:[],def:0};
let cpu={hp:40,hand:[]};
let isPlayerTurn=true;
let isDefenseTurn=false;
let pendingDamage=0;

function initGame() {
  for(let i =0;i<5;i++){
    player.hand.push(drawCardByNumber());
  }
  updateUI();
  addLog("ゲーム開始！");
}

function updateUI() {
  document.getElementById('hp-enemy').textContent=`体力:${cpu.hp}`;
  document.getElementById('hp-player').textContent=`体力:${player.hp}`;
  const handContainer=document.getElementById('player-hand');
  handContainer.innerHTML='';
  player.hand.forEach((card,index)=>{
    handContainer.innerHTML+=createCardHTML(card,true,index);
  });
  const skipButton=document.getElementById('skip-turn-btn');
  const allArmor=player.hand.length>0&&
  player.hand.every(card=>card.effect==='shield');
  skipButton.hidden=!isPlayerTurn||!allArmor;
}

function drawCardByNumber() {
  const randomNumber=Math.floor(Math.random()*TOTAL_CARDS)+1;
const drawncard=cardMaster[randomNumber];
return drawncard;
}

function playCard(handIndex) {
  if (!isPlayerTurn) return;
  const card=player.hand[handIndex];
  if(!card)return;
  if(card.effect==='shield'){
    addLog("防具は攻撃に使えません！");
    return;
  }
  player.hand.splice(handIndex,1);
  if(card.effect==='heal'){
    player.hp=Math.min(40,player.hp+card.atk);
    addLog(`あなたが[No.${card.id}]${card.name}を使った! 体力が${card.atk}回復！`);
  } else {
    cpu.hp=Math.max(0,cpu.hp-card.atk);
    addLog(`あなたが[No.${card.id}]${card.name}を使った! 敵に${card.atk}ダメージ！`);
  }
  updateUI();
  if(checkWinLose())return;
  endTurn();
}

function showDefenseSelection(damage) {
  isDefenseTurn=true;
  pendingDamage=damage;
  const area=document.getElementById('defense-area');
  const container=document.getElementById('defense-hand');
  container.innerHTML='';
  area.hidden=false;
  const armorCards=player.hand
    .map((card,index)=>({card,index}))
    .filter(item=>item.card.effect==='shield');

  if(armorCards.length===0){
    addLog("防具がありません！攻撃を受けます！");
    finishDefense(0);
    return;
  }
  armorCards.forEach(item=>{
  const button = document.createElement('button');
  button.className = `card defense-card${item.card.type}`;
  button.innerHTML = `
    <img src="../${item.card.image}" class="card-image">
    <div class="card-atk">🛡️${item.card.def}</div>
  `;
  button.onclick = function() {
    useDefense(item.index);
  };
  container.appendChild(button);
});
const skipButton=document.createElement('button');
skipButton.textContent="防具を使わない";
skipButton.onclick=function(){
  finishDefense(0);
} 
container.appendChild(skipButton);
}
  
function useDefense(index) {
  if (!isDefenseTurn) return;
  const card = player.hand[index];
  if (!card || card.effect !== 'shield') return;
  // 防具を手札から取り除く
  player.hand.splice(index, 1);
  addLog(`${card.name}を使った！${card.def}ダメージを防いだ！`);
  // 防御処理へ進む
  finishDefense(card.def);
}

function finishDefense(defense) {
  if (!isDefenseTurn) return;
  isDefenseTurn = false;
  const damage = Math.max(0, pendingDamage - defense);
  player.hp = Math.max(0, player.hp - damage);
  addLog(`防具で軽減成功！あなたは${damage}ダメージを受けた！`);
  pendingDamage = 0;
  document.getElementById('defense-area').hidden = true;
  updateUI();
  if (checkWinLose()) return;
  // 1秒後にプレイヤーのターンへ
  setTimeout(() => {
    startPlayerTurn();
  }, 1000);
}

function endTurn() {
  if (!isPlayerTurn)return;
  isPlayerTurn=false;
  addLog("ーー 敵の番です ーー");
  setTimeout(() => {
    if(cpu.hand.length<5){
      cpu.hand.push(drawCardByNumber());
}
    const cpuIndex=Math.floor(Math.random()*cpu.hand.length);
    const cpuCard=cpu.hand.splice(cpuIndex,1)[0];
    document.getElementById('cpu-field').innerHTML=
      createCardHTML(cpuCard,false);
    if(cpuCard.effect==='heal'){
      cpu.hp=Math.min(40,cpu.hp+cpuCard.atk);
      addLog(`敵は${cpuCard.name}を使って回復した！`);
      updateUI();
      setTimeout(()=>{
        startPlayerTurn();
      },1000);
    }else if(cpuCard.effect==='shield'){
      addLog("敵は防具を使用した！");
      updateUI();
      setTimeout(()=>{
        startPlayerTurn();
      },1000);
    }else{
      addLog(`敵は${cpuCard.name}で攻撃！攻撃力${cpuCard.atk}!`);
      updateUI();
      showDefenseSelection(cpuCard.atk);
    }
  },1000);
}

function skipPlayerTurn() {
  if(!isPlayerTurn)return;
  const allArmor=player.hand.length>0&&
    player.hand.every(card=>card.effect==='shield');
  if(!allArmor)return;
  addLog("ターンをスキップ！");
  endTurn();
}


function startPlayerTurn() {
  isPlayerTurn=true;
  addLog("ーー あなたの番です ーー");
  let drawCount=0;
  while (player.hand.length<5){
    player.hand.push(drawCardByNumber());
  }
document.getElementById('cpu-field').innerHTML='';
updateUI();
}

function checkWinLose() {
  updateUI();
  const message=document.getElementById('game-message');
  if(cpu.hp<=0){
    message.textContent="勝利！";
    message.hidden=false;
    isPlayerTurn=false;
    return true;
  }else if(player.hp<=0){
    player.hp=0;
    updateUI();
    message.textContent="敗北...まだやり直せる";
    message.hidden=false;
    isPlayerTurn=false;
    return true;
  }
  return false;
}

function createCardHTML(card,ishand,index=0) {
  const clickAttr=ishand?`onclick="playCard(${index})"`:'';
  let cardValue='';
  if(card.effect==='shield'){
    cardValue=`🛡️${card.def}`;
  }else{
    cardValue=`⚔️${card.atk}`;
  }
  return `
  <div class="card ${card.type}"${clickAttr}>
  <img src="../${card.image}" alt="${card.name}"class="card-image">
  <div class="card-atk">${cardValue}</div>
  </div>
  `;
}

function addLog(text) {
  const logTextEl=document.getElementById('log-text');
  logTextEl.innerHTML=text+"<br>"+logTextEl.innerHTML;
}

window.onload=initGame;



// const attackOptions=["2","5","7","1","3","6","8","10"];
// let enemyHp=40;

// document.getElementById('attack-btn').addEventListener('click', () => {

// const randomIndex = Math.floor(Math.random() * attackOptions.length);
//   const damage = attackOptions[randomIndex];

//   enemyHp= enemyHp - damage;
//   if (enemyHp < 0) enemyHp = 0; // HPがマイナスにならないようにする
  
//    document.getElementById('hp-enemy').innerText = `体力:${enemyHp}`;
//   // 5. 結果を画面（ログ）に表示する
//   const logText = document.getElementById('log-text');
//   logText.innerText = `${damage} のダメージを与えた！ (相手の残りHP: ${enemyHp})`;
  
//   if (enemyHp === 0) {
//     logText.innerText += " 🎉 相手を倒した！";
//   }
// });
