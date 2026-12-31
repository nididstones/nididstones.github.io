(function(){
"use strict";
var KEY="pi-puzzle-daily-v1";
function todayStr(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function hashSeed(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){var a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function dailyQuestions(){
  var pool=window.QUESTIONS.slice(), rand=rng(hashSeed(todayStr()));
  for(var i=pool.length-1;i>0;i--){var j=Math.floor(rand()*(i+1));var t=pool[i];pool[i]=pool[j];pool[j]=t;}
  return pool.slice(0,5);
}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return{};}}
function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
var state=load(); state.totalScore=state.totalScore||0; state.streak=state.streak||0; state.lastPlayed=state.lastPlayed||null; state.history=state.history||{};
var qs=dailyQuestions(), idx=0, score=0, answered=false;
var $=function(id){return document.getElementById(id);};
function badge(){ if(state.streak>=30)return"🏆 Legend"; if(state.streak>=14)return"🥇 Gold"; if(state.streak>=7)return"🥈 Silver"; if(state.streak>=3)return"🥉 Bronze"; if(state.streak>=1)return"🌱 Starter"; return"—"; }
function renderStats(){$("streak").textContent=state.streak;$("totalScore").textContent=state.totalScore;$("badge").textContent=badge();}
function countdown(){var now=new Date(), next=new Date(now);next.setHours(24,0,0,0);var ms=next-now,h=Math.floor(ms/36e5),m=Math.floor(ms%36e5/6e4);$("countdown").textContent=h+"h "+m+"m";}
function render(){
  answered=false;
  var q=qs[idx];
  $("progressText").textContent=(idx)+" / 5";
  $("progressBar").style.width=(idx/5*100)+"%";
  $("category").textContent=q[0].toUpperCase()+" · QUESTION "+(idx+1)+" OF 5";
  $("question").textContent=q[1];
  $("feedback").textContent=""; $("nextBtn").hidden=true;
  var box=$("answers"); box.innerHTML="";
  q[2].forEach(function(text,i){
    var b=document.createElement("button"); b.type="button"; b.className="answer"; b.textContent=text;
    b.onclick=function(){answer(i,b);}; box.appendChild(b);
  });
}
function answer(i,btn){
  if(answered)return; answered=true;
  var q=qs[idx], correct=q[3];
  Array.prototype.forEach.call($("answers").children,function(b,j){b.disabled=true;if(j===correct)b.classList.add("correct");});
  if(i===correct){score+=20;$("feedback").textContent="✅ Correct! "+q[4];}
  else{btn.classList.add("wrong");$("feedback").textContent="❌ Not quite. "+q[4];}
  $("progressText").textContent=(idx+1)+" / 5";
  $("progressBar").style.width=((idx+1)/5*100)+"%";
  $("nextBtn").textContent=idx===4?"See result":"Next question";
  $("nextBtn").hidden=false;
}
function finish(){
  var today=todayStr();
  if(state.history[today]==null){
    var yesterday=todayStr(new Date(Date.now()-864e5));
    state.streak=(state.lastPlayed===yesterday)?state.streak+1:1;
    state.lastPlayed=today; state.history[today]=score; state.totalScore+=score; save(state);
  } else { score=state.history[today]; }
  renderStats();
  $("questCard").hidden=true; $("resultCard").hidden=false;
  $("resultTitle").textContent=score===100?"🏆 Perfect quest!":score>=60?"🎉 Quest complete":"💪 Quest complete — learn & return";
  $("resultText").textContent="You scored "+score+"/100 today. Streak: "+state.streak+" day(s). Badge: "+badge();
  var share="Pi Puzzle Daily 🦞🐈\nScore: "+score+"/100 · Streak: "+state.streak+" day(s) · "+badge()+"\nSpot the scam. Protect your wallet.\n@nididstones";
  $("shareText").textContent=share;
  $("shareX").href="https://x.com/intent/post?text="+encodeURIComponent(share);
}
$("nextBtn").onclick=function(){ if(idx<4){idx++;render();} else finish(); };
$("copyShare").onclick=function(){
  var t=$("shareText").textContent;
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){$("copyShare").textContent="Copied ✅";});}
  else{$("copyShare").textContent="Select & copy above";}
};
// Pi Sign-in only — NO payments anywhere in this app.
$("piSignIn").onclick=function(){
  var status=$("authStatus");
  if(!window.Pi){status.textContent="Pi SDK not available here — open in Pi Browser to sign in. Guest play still works.";return;}
  try{
    window.Pi.init({version:"2.0",sandbox:true});
    window.Pi.authenticate(["username"],function(){})
      .then(function(auth){status.textContent="Signed in as @"+(auth.user&&auth.user.username?auth.user.username:"pioneer")+" ✅ (sign-in only, no payments)";})
      .catch(function(){status.textContent="Pi Sign-in cancelled or unavailable — guest play still works.";});
  }catch(e){status.textContent="Pi Sign-in unavailable here — guest play still works.";}
};
renderStats(); countdown(); setInterval(countdown,60000);
if(state.history[todayStr()]!=null){score=state.history[todayStr()];finish();}
else render();
})();
