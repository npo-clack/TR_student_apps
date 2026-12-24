const sub_btn=document.getElementById('first_btn');
const addButton=document.getElementById('add_btn');
const addDiv=document.querySelector('.write_box');
const parentDiv=document.getElementById('write_point');
const willButton=document.getElementById('will_box');
const willText=document.getElementById('will_text');
const avaBtn=document.getElementById('ava_btn');
const okBtn=document.getElementById('OK_btn');
const HensachiID=document.getElementById('HensachiID');
const fifBtn=document.getElementById('fif_btn');
const score=document.getElementById('score');
const ave=document.getElementById('ave');
const time=document.getElementById('time');
const hensa=document.getElementById('hensa');
const hyotei=document.getElementById('hyotei');
const minus=document.getElementById('minus');
const all=document.getElementById('all');
const avaPt=document.getElementById('ava_pt');
const avaTi=document.getElementById('ava_ti');
let will_minus=0;
let average_num=0;
let click_num=0;
let points=[];
let times=[];
let will_time=0;
let ave_time=0;
let rating=0;

sub_btn.addEventListener('click',function(){
    const text = first_box.value;
    console.log(text);
    all.textContent=text+'のまとめ';
});

addButton.addEventListener('click',function(){
    click_num++;
    console.log("OK");
    console.log(click_num);
    const newDiv = document.createElement('div');
    newDiv.className = "write_box";
    newDiv.innerHTML = `
        <p id="times">${click_num}</p>
        <p id="dots">.</p>
        <input name="num" class="box num_box" placeholder="点数">
        <input name="times" class="box time_box" placeholder="時間h">
    `;
    parentDiv.appendChild(newDiv);
    const currentNum = newDiv.querySelector('.num_box');
    const arrayIndex = click_num - 1; 
    currentNum.addEventListener('input', function() {
        points[arrayIndex] = currentNum.value;
        console.log("Num:"+points);
    });
    const currentTime=newDiv.querySelector('.time_box');
    currentTime.addEventListener('input',function(){
        times[arrayIndex]=currentTime.value;
        console.log("Times:"+times);
    });   
});

okBtn.addEventListener('click',function(){
    average_num=average(points);
    console.log("平均値:"+average_num);
    ave.textContent='平均点数:'+average_num.toFixed(1)+'点';
    avaPt.textContent='平均点数:'+average_num;
    ave_time=will_fun(times);
    avaTi.textContent='平均時間:'+ave_time+'h';    
});

console.log("Num:"+points);
console.log("Times:"+times);

will_btn.addEventListener('click',function(){
    const will_num = will_box.value;
    will_minus=will_num-average_num;
    console.log(will_num);

    
    console.log(will_time);
    will_time=(will_num*ave_time)/average_num;
    will_time=will_time.toFixed(1);    
    willText.textContent='次の目標点数までに必要な時間は約'+will_time+'時間です';
    time.textContent='平均勉強時間:'+will_time+"h";
    minus.textContent='目標との差:'+will_minus+'点';
});

function average(points){
    let ava_pt=0;
    for(let i=0;i<points.length;i++){
        ava_pt+=Number(points[i]);
    }
    ava_pt=ava_pt/points.length;
    console.log("point:"+ava_pt);       
    return(ava_pt); 
}

function will_fun(times){
    let ava_time=0;
    let return_num=0;
    for(let i=0;i<times.length;i++){
        ava_time+=Number(times[i]);
    }
    ava_time=ava_time/times.length;
    console.log("time:"+ava_time);     
    return(ava_time);
}

avaBtn.addEventListener('click',function(){
    //偏差値 = 50 + 10 ×（得点 − 平均点）÷ 標準偏差
    console.log("CLICK");
    const avaNum=ava_box.value;
    let Hensachi=50+10*(average_num-Number(avaNum))/15;
    Hensachi=Hensachi.toFixed(1);
    HensachiID.textContent='あなたの今の偏差値は'+Hensachi+'です';
    console.log("偏差値:"+Hensachi);
    hensa.textContent='偏差値:'+Hensachi;
});

fifBtn.addEventListener('click',function(){
    const att_num=att_box.value;
    const rep_num=rep_box.value;
    let total_num=(Number(att_num)+Number(rep_num)+average_num)/3;
    if(total_num<30){
        rating=1;
    }else if(total_num<40){
        rating=2;
    }else if(total_num<70){
        rating=3;
    }else if(total_num<90){
        rating=4;
    }else{
        rating=5;
    }
    console.log("評定:"+rating);
    score.textContent='おそらくあなたの評定は '+rating;
    hyotei.textContent='評定:'+rating;
});