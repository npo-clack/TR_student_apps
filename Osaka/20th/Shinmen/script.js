
//
const boxes = {
  "運動": ["腹筋","背筋","腕立て","スクワット","バーピー"],
  "課題": ["国語","英語","数学ⅱ","数学B","実習レポート"],
  "ゲーム": ["5分","10分","20分","30分","1時間"],
  "勉強": ["国語","数字","英語","物理","地理"],
  "料理": ["カレー","肉じゃが","チャーハン","焼きそば","玉子焼き"],
};

const boxNames =Object.keys(boxes);
let selectedBox = "";

let countNumber = 0;

const count = document.getElementById("count");
const result = document.getElementById("result");
const history = document.getElementById("history");

//一回目の抽選
  document.getElementById("first").onclick = function() {
    document.getElementById("first").disabled = true;
    drawWheelLabels(firstWheel,boxNames);

    const random = Math.floor(Math.random() * boxNames.length);
    selectedBox = boxNames[random];
    drawWheelLabels(secondWheel, boxes[selectedBox]);
    spinWheel(firstWheel,random, boxNames);
    setTimeout(() => {
    document.getElementById("first-roulette").style.display ="none";
    document.getElementById("second-roulette").style.display ="flex";
    document.getElementById("first").style.display ="none";
    document.getElementById("second").style.display = "inline-block";
    document.getElementById("second").disabled = false;
  },2000);
    result.textContent = selectedBox;
  
  };
//二回目の抽選
  document.getElementById("second").onclick = function() {
    document.getElementById("second").disabled = true;
    const items = boxes[selectedBox];
    drawWheelLabels(secondWheel,items);
    const itemRandom = Math.floor(Math.random() * items.length);
    spinWheel(secondWheel,itemRandom, items);
    const selected = items[itemRandom];
    result.textContent = selected;

        countNumber++;
        count.textContent =countNumber + "回";
     
        const item = document.createElement("li");
        item.textContent = countNumber + "回目：" + selectedBox+" → " + selected;
       
        history.appendChild(item);                    
        
      setTimeout(()=>{
        document.getElementById("second-roulette").style.display = "none";
        
          // ルーレットの向きを最初に戻す
          resetWheel(firstWheel);
          resetWheel(secondWheel);
        document.getElementById("first-roulette").style.display = "flex";

        document.getElementById("second").style.display = "none";
        document.getElementById("first").style.display = "inline-block"
        document.getElementById("first").disabled = false; 
      },2000);
  };
  const firstWheel = document.getElementById("first-wheel");
  const secondWheel = document.getElementById("second-wheel");

  // 最初から一回目のルーレットに文字を表示
  drawWheelLabels(firstWheel, boxNames);

  function drawWheelLabels(wheel,labels) {
    wheel.innerHTML = "";

    labels.forEach((label,index) =>  {
      const item =document.createElement("span");

    item.textContent =label;
    const angle = index * (360 / labels.length)
                    +(180 / labels.length);
    item.className = "wheel-label";

    item.style.transform =
      `translate(-50%,-50%)
      rotate(${angle}deg)
      translateY(-105px)
      rotate(${-angle}deg)`;

      wheel.appendChild(item);
    });
  }



let currentRotation = 0;

function spinWheel(wheel,selectedIndex,labels) {
  const segmentAngle = 360 / labels.length;

  const labelAngle = selectedIndex * segmentAngle
                     + segmentAngle / 2;

  const stopAngle = (360 - labelAngle) % 360;

  currentRotation += 1440 + stopAngle
                     - (currentRotation % 360);

  wheel.style.transform = `rotate(${currentRotation}deg)`;
}
// ルーレットの向きをリセットする
function resetWheel(wheel) {
  wheel.style.transition = "none";
  wheel.style.transform = "rotate(0deg)";

  wheel.offsetWidth;

  wheel.style.transition = "";
}