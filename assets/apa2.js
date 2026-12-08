/* APA II: sequential proximal and distal processing on separate transcripts. */
(()=>{'use strict';
const S='http://www.w3.org/2000/svg',$=id=>document.getElementById(id),svg=$('scene');
const C={dna:'#5189c7',template:'#24659e',pol:'#9370db',rna:'#dd8b26',poly:'#239756',cut:'#d65c55',muted:'#596575'};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,p)=>a+(b-a)*p,event=(a,b,t)=>smooth((t-a)/(b-a));
let t=0,playing=false,raf=0,last=0,drag=false;
function el(p,tag,attrs={},txt){let e=document.createElementNS(S,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;p.appendChild(e);return e}
function path(p,d,stroke=C.rna,w=3.5,opacity=1){return el(p,'path',{d,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none',opacity})}
function text(p,x,y,s,fill='currentColor',size=12,anchor='middle',opacity=1){return el(p,'text',{x,y,fill,'font-size':size,'text-anchor':anchor,opacity},s)}
function exon(p,x,y,w=100){el(p,'rect',{x,y:y-7,width:w,height:14,fill:C.rna});if(w>55)text(p,x+w/2,y-14,'Coding region',C.rna,11)}
function tail(p,x,y,n){if(n)el(p,'text',{x:x+4,y:y+4,fill:C.poly,'font-size':12,'font-family':'monospace','font-weight':'bold'},'A'.repeat(n));text(p,x+8+n*7.2,y+4,'3′',n?C.poly:C.rna,11,'start')}
function dna(p){for(let x=42;x<=700;x+=10)el(p,'line',{x1:x,x2:x,y1:58,y2:76,stroke:C.dna,opacity:.38});path(p,'M38 58 H704',C.dna,3);path(p,'M38 76 H704',C.template,3);text(p,20,62,'5′',C.dna);text(p,720,62,'3′',C.dna);text(p,20,80,'3′',C.template);text(p,720,80,'5′',C.template)}
function polII(p,x,opacity=1){let g=el(p,'g',{id:'polymerase',transform:`translate(${x} 67)`,opacity,style:'cursor:grab'});el(g,'rect',{x:-30,y:-25,width:60,height:50,rx:18,fill:C.pol,stroke:'#7951b5'});text(g,0,-2,'RNA','white',11);text(g,0,11,'Pol II','white',11)}
function site(p,x,y,progress,additional=false){let q=smooth(progress);if(q<=0)return;let h=9*q;el(p,'line',{x1:x,x2:x,y1:y-h,y2:y+h,stroke:C.cut,'stroke-width':5,'stroke-linecap':'round',opacity:q,'data-site':additional?'additional':'shared'})}
function product(p,{y,end,drop,tailProgress,siteProgress,additionalProgress,label,long=false}){if(drop<=0)return;let q=smooth(drop),yy=mix(144,y,q),opacity=clamp(drop/.18);let g=el(p,'g',{opacity});text(g,72,yy+4,label,C.muted,12,'end');text(g,80,yy+4,'5′',C.rna,11);exon(g,92,yy);path(g,`M192 ${yy} H${end}`);text(g,210,yy-29,'3′UTR',C.rna,11);tail(g,end,yy,Math.floor(10*smooth(tailProgress)));site(g,207,yy,siteProgress);site(g,226,yy,siteProgress);let shared=smooth(siteProgress);if(shared>0){path(g,`M198 ${yy+31} Q198 ${yy+25} 203 ${yy+25} H230 Q235 ${yy+25} 235 ${yy+31}`,C.muted,1.5,shared);text(g,217,yy+47,'microRNA target sites',C.muted,10,'middle',shared)}if(long){site(g,330,yy,additionalProgress,true);site(g,382,yy,additionalProgress,true);site(g,434,yy,additionalProgress,true);let a=smooth(additionalProgress);if(a>0){path(g,`M315 ${yy+31} Q315 ${yy+25} 321 ${yy+25} H443 Q449 ${yy+25} 449 ${yy+31}`,C.muted,1.5,a);text(g,382,yy+47,'Additional microRNA target sites',C.muted,10,'middle',a)}}}
function precursor(p,pass,progress){let target=pass===1?286:526,x=mix(92,target,progress),polX=x+15,coding=Math.min(100,Math.max(0,x-92));if(coding>0){text(p,80,148,'5′',C.rna,11);exon(p,92,144,coding);if(x<=192)path(p,`M${x} 144 Q${polX} 144 ${polX} 102`);else{path(p,`M192 144 H${x} Q${polX} 144 ${polX} 102`);text(p,210,132,'3′UTR',C.rna,11)}text(p,polX+12,116,'3′',C.rna,11)}polII(p,polX)}
function render(){svg.replaceChildren();dna(svg);text(svg,370,20,'Direction of transcription');path(svg,'M72 32 H668 L660 28 M668 32 L660 36','#88909a',1.4);
 let stage='Proximal transcript',desc='A first transcript is synthesized toward the proximal polyadenylation signal.',outcome='Pending';
 let shortDrop=event(.21,.30,t),shortTail=event(.30,.36,t),shortSites=event(.37,.44,t);
 let longDrop=event(.67,.76,t),longTail=event(.76,.82,t),longSites=event(.83,.89,t),additional=event(.89,.97,t);
 product(svg,{y:238,end:286,drop:shortDrop,tailProgress:shortTail,siteProgress:shortSites,additionalProgress:0,label:'Short 3′UTR'});
 product(svg,{y:350,end:526,drop:longDrop,tailProgress:longTail,siteProgress:longSites,additionalProgress:additional,label:'Long 3′UTR',long:true});
 if(t<.21){precursor(svg,1,event(0,.18,t));if(t>.16){stage='Proximal site selection';desc='The proximal cleavage site is selected on the first transcript.'}}
 else if(t<.30){stage='Proximal cleavage and release';desc='The cleaved short-UTR product drops to its comparison row before target sites are shown.'}
 else if(t<.37){stage='Proximal polyadenylation';desc='A poly(A) tail is added to the short-UTR product.'}
 else if(t<.45){stage='Reveal target sites';desc='MicroRNA target sites appear smoothly only after the short transcript has settled.'}
 else if(t<.67){precursor(svg,2,event(.45,.64,t));stage=t<.55?'Distal transcript':'Proximal site bypass';desc=t<.55?'A second transcript is synthesized for the distal-site pathway.':'The second transcript continues beyond the proximal site toward the distal signal.'}
 else if(t<.76){stage='Distal cleavage and release';desc='The long-UTR product is cleaved at the distal site and drops to a second comparison row.'}
 else if(t<.83){stage='Distal polyadenylation';desc='A poly(A) tail is added to the long-UTR product.'}
 else if(t<.90){stage='Reveal shared target sites';desc='Target sites shared with the short isoform appear after the long transcript has settled.'}
 else if(t<1){stage='Reveal additional target sites';desc='Additional microRNA target sites in the extended 3′UTR appear smoothly.'}
 else{stage='Compare APA products';desc='Proximal cleavage produces the short 3′UTR; distal cleavage retains an extended region with additional potential target sites.';outcome='Short and long 3′UTR isoforms'}
 if(t>=.44&&t<.67)outcome='Short 3′UTR complete';if(t>=.97)outcome='Short and long 3′UTR isoforms';
 $('stage').textContent=stage;$('description').textContent=desc;$('outcome').textContent=outcome;$('timeline').value=Math.round(t*1000);$('percent').textContent=Math.round(t*100)+'%'}
function pause(){playing=false;cancelAnimationFrame(raf);$('play').textContent='▶ Play'}
function tick(now){if(!playing)return;if(last)t=Math.min(1,t+Math.min(now-last,50)*Number($('speed').value)/18000);last=now;render();if(t>=1)pause();else raf=requestAnimationFrame(tick)}
$('play').onclick=()=>{if(playing)return pause();if(t>=1)t=0;playing=true;last=0;$('play').textContent='Ⅱ Pause';raf=requestAnimationFrame(tick)};
$('reset').onclick=()=>{pause();t=0;render()};$('timeline').oninput=()=>{pause();t=Number($('timeline').value)/1000;render()};$('speed').oninput=()=>$('speedValue').textContent=Number($('speed').value).toFixed(2)+'×';
$('step').onclick=()=>{pause();let events=[.18,.21,.30,.36,.44,.55,.64,.67,.76,.82,.89,.97,1];t=events.find(v=>v>t+.001)??1;render()};
svg.addEventListener('pointerdown',e=>{if(!e.target.closest('#polymerase'))return;pause();drag=true;svg.setPointerCapture(e.pointerId);e.preventDefault()});
svg.addEventListener('pointermove',e=>{if(!drag)return;let q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;let x=q.matrixTransform(svg.getScreenCTM().inverse()).x;if(t<.45)t=clamp((x-160)/(286-160))*.18;else t=.45+clamp((x-160)/(526-160))*.19;render()});
svg.addEventListener('pointerup',()=>drag=false);svg.addEventListener('pointercancel',()=>drag=false);render();
})();
