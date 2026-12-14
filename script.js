const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];

function makeAtmosphere() {
  const snow = $("#snow");
  const stars = $("#stars");
  if (!snow || !stars || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i=0;i<65;i++) {
    const flake=document.createElement("span");
    flake.className="snowflake";
    flake.textContent=["❄","·","✧"][Math.floor(Math.random()*3)];
    flake.style.left=Math.random()*100+"%";
    flake.style.fontSize=(7+Math.random()*13)+"px";
    flake.style.animationDuration=(8+Math.random()*15)+"s";
    flake.style.animationDelay=(-Math.random()*20)+"s";
    snow.appendChild(flake);
  }
  for(let i=0;i<42;i++){
    const star=document.createElement("span");
    star.className="star-dot";star.textContent="✦";
    star.style.left=Math.random()*100+"%";star.style.top=Math.random()*100+"%";
    star.style.fontSize=(5+Math.random()*8)+"px";star.style.animationDelay=(Math.random()*3)+"s";
    stars.appendChild(star);
  }
}
makeAtmosphere();

const modal=$("#messageModal"), modalTitle=$("#modalTitle"), modalMessage=$("#modalMessage");
function openMessage(title,message){
  modalTitle.textContent=title;modalMessage.textContent=message;modal.hidden=false;
  $("#modalClose").focus();
}
function closeMessage(){modal.hidden=true}
$("#modalClose").addEventListener("click",closeMessage);
$("#modalOkay").addEventListener("click",closeMessage);
modal.addEventListener("click",e=>{if(e.target===modal)closeMessage()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeMessage()});

$$(".bauble").forEach((bauble,index)=>{
  bauble.addEventListener("click",()=>{
    $("#treeMessage").textContent=bauble.dataset.message;
    bauble.animate([{transform:"scale(1)"},{transform:"scale(1.5)"},{transform:"scale(1)"}],{duration:420});
    playChime();
  });
});

let opened=0;
$$(".present").forEach(present=>{
  present.addEventListener("click",()=>{
    if(!present.dataset.opened){present.dataset.opened="true";opened++}
    $("#giftCount").textContent=`${opened} of 4 presents discovered`;
    present.classList.add("opened");
    openMessage(present.dataset.title,present.dataset.message);
    playChime();
  });
});

$("#secretStar").addEventListener("click",()=>{
  openMessage("You found a hidden star!","A little extra sparkle for someone who pays attention. Wishing you a magical Christmas and a brilliant New Year. ✨");
  $("#secretStar").textContent="✧";
  playChime();
});

function showToast(message){
  const toast=$("#toast");toast.textContent=message;toast.classList.add("show");
  window.setTimeout(()=>toast.classList.remove("show"),2600);
}

// Optional, original synthesized chime. Nothing plays until the visitor enables sound.
let audioContext=null, soundEnabled=false;
function playChime(){
  if(!soundEnabled)return;
  try{
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    const now=audioContext.currentTime;
    [659.25,783.99,987.77].forEach((frequency,i)=>{
      const oscillator=audioContext.createOscillator();
      const gain=audioContext.createGain();
      oscillator.type="sine";oscillator.frequency.value=frequency;
      gain.gain.setValueAtTime(.0001,now+i*.09);
      gain.gain.exponentialRampToValueAtTime(.055,now+i*.09+.025);
      gain.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.38);
      oscillator.connect(gain);gain.connect(audioContext.destination);
      oscillator.start(now+i*.09);oscillator.stop(now+i*.09+.4);
    });
  }catch(error){console.warn("Audio is unavailable in this browser.",error)}
}
$("#soundToggle").addEventListener("click",async()=>{
  soundEnabled=!soundEnabled;
  const button=$("#soundToggle");
  button.setAttribute("aria-pressed",String(soundEnabled));
  button.querySelector("span").textContent=soundEnabled?"Sound on":"Sound off";
  if(soundEnabled){
    try{audioContext ||= new (window.AudioContext||window.webkitAudioContext)();await audioContext.resume();playChime();showToast("Sound effects enabled ♫")}
    catch(error){soundEnabled=false;button.setAttribute("aria-pressed","false");button.querySelector("span").textContent="Sound off";showToast("Sound could not be enabled in this browser.")}
  }else showToast("Sound effects turned off.");
});

function celebrate(){
  const layer=$("#celebrationLayer");
  const symbols=["✦","✧","❄","•"];
  for(let i=0;i<65;i++){
    const piece=document.createElement("span");piece.className="confetti";
    piece.textContent=symbols[Math.floor(Math.random()*symbols.length)];
    piece.style.left=Math.random()*100+"%";
    piece.style.color=["#ffdc91","#b8e7ff","#ffffff","#f6a6b8"][Math.floor(Math.random()*4)];
    piece.style.fontSize=(10+Math.random()*15)+"px";
    piece.style.animationDelay=(Math.random()*.9)+"s";
    piece.style.animationDuration=(2.2+Math.random()*2)+"s";
    layer.appendChild(piece);
    window.setTimeout(()=>piece.remove(),5200);
  }
  showToast("Merry Christmas! ✨");
  playChime();
}
$("#celebrateButton").addEventListener("click",celebrate);

const navLinks=$$(".nav-link");
const sections=$$("main section[id]");
if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id));
      }
    });
  },{rootMargin:"-35% 0px -55% 0px"});
  sections.forEach(section=>observer.observe(section));
}
