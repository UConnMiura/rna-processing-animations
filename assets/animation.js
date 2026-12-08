/* Schematic animations: distances and timing are illustrative, not molecular simulations. */
(()=>{'use strict';
const $=id=>document.getElementById(id), cfg=MODULES[Number(document.body.dataset.module)-1], id=Number(document.body.dataset.module), S='http://www.w3.org/2000/svg';
const C={dna:'#5189c7',template:'#24659e',pol:'#9370db',rna:'#dd8b26',intron:'#c9a477',pair:'#20a092',poly:'#239756',cut:'#d65c55'};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,p)=>a+(b-a)*p;
let t=0,mode=0,playing=false,raf=0,last=0,drag=false;const svg=$('scene');
function el(p,tag,attrs={},txt){let e=document.createElementNS(S,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;p.appendChild(e);return e}
function path(p,d,stroke=C.rna,w=3.5){return el(p,'path',{d,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'})}
function text(p,x,y,s,fill='currentColor',size=12,anchor='middle'){return el(p,'text',{x,y,fill,'font-size':size,'text-anchor':anchor},s)}
function exon(p,x,y,w,label){if(w<=0)return;el(p,'rect',{x,y:y-7,width:w,height:14,fill:C.rna});if(w>27)text(p,x+w/2,y-13,label,C.rna)}
function tail(p,x,y,n,angle=0){let h=el(p,'g',{transform:`translate(${x} ${y}) rotate(${angle*180/Math.PI})`});if(n)el(h,'text',{x:3,y:4,fill:C.poly,'font-size':12,'font-family':'monospace','font-weight':'bold'},'A'.repeat(n));text(h,8+n*7.2,4,'3′',n?C.poly:C.rna,11,'start')}
function lariat(p,x,y,age,skip=false){let opacity=1-clamp((age-0.035)/.085);if(opacity<=0)return;let h=el(p,'g',{transform:`translate(${x} ${y+18*clamp(age/.035)})`,opacity});path(h,'M0 0 C-25 -9 -28 25 0 29 C28 25 25 -9 0 0 L18 20',C.intron);if(skip){el(h,'rect',{x:-18,y:23,width:36,height:12,fill:C.rna});text(h,0,49,'I1 + E2 + I2',C.rna,11)}else text(h,0,48,'Excised intron',C.intron,11)}
function timing(){let processing=[2,4,6,8,9].includes(id);let cut=id===8?(mode===0?.48:.66):id===9?.48:.68;let term=cut+(id===9?.15:.24);return {processing,cut,term}}
function plan(){let z=timing(),skip=(id===5||id===6)&&mode===1||id===9&&mode===1;let s1=.29,e1=.39,s2=.48,e2=.59,ss=.48,se=.63;if(id===4&&mode===1){s1=.78;e1=.85;s2=.87;e2=.95}if(id===4&&mode===2){s1=.29;e1=.39;s2=.85;e2=.94}if(id===5||id===6){s1=.30;e1=.40;s2=.48;e2=.61;ss=.48;se=.63}if(id===9){s1=.81;e1=.87;s2=.91;e2=.97;ss=.81;se=.95}return {...z,skip,s1,e1,s2,e2,ss,se}}
function amount(){let z=timing();if(id===1)return 470*t;if(id===7)return 290*clamp(t/.96);if(!z.processing)return 470*t;let target=id===8?(mode===0?205:345):id===9?445:id===2?340:301;return t<z.cut?(target+26)*t/z.cut:target+26+55*clamp((t-z.cut)/(z.term-z.cut))}
function dna(root,x,release){let b=1-release;for(let j=36;j<=705;j+=9)if(Math.abs(j-x)>19||release>.97)el(root,'line',{x1:j,x2:j,y1:67,y2:84,stroke:C.dna,opacity:.38});for(let [y,k,col] of [[67,-1,C.dna],[84,1,C.template]])path(root,`M32 ${y} H${x-19} Q${x-12} ${y} ${x-12} ${y+k*10*b} Q${x} ${y+k*20*b} ${x+12} ${y+k*10*b} Q${x+12} ${y} ${x+19} ${y} H708`,col,3);text(root,14,71,'5′',C.dna);text(root,725,71,'3′',C.dna);text(root,14,88,'3′',C.template);text(root,725,88,'5′',C.template);if(release<1){let p=el(root,'g',{id:'polymerase',transform:`translate(${x} ${76-36*release})`,opacity:1-release,style:'cursor:grab'});el(p,'rect',{x:-31,y:-29,width:62,height:58,rx:20,fill:C.pol,stroke:'#7951b5'});text(p,0,-2,'RNA','white',12);text(p,0,12,'Pol II','white',12)}}
/* Smooth, non-crossing folding: a cubic turn followed by a monotonically returning cubic.
   The two segments share their tangent. No alternate geometry is substituted at the final frame. */
function foldCurve(root,sx,Y,p,n,anchor){
 // Smooth deformation of a single path. The bend rotates gradually; the final return
 // stays below the upstream RNA. Controls are interpolated, with equal join tangents.
 const U=210, M0=sx+U*.48, end0=sx+U;
 const A={x:sx,y:Y}, B={x:mix(sx+U*.16,sx+100,p),y:Y};
 const mid={x:mix(M0,sx,p),y:Y+105*p};
 const end={x:mix(end0,anchor-17,p),y:Y+18*p+64*Math.sin(Math.PI*p)};
 // Aim the shared join tangent toward the moving RNA end. This keeps the
 // fold advancing along the return arc instead of briefly doubling back.
 const chord=Math.hypot(end.x-mid.x,end.y-mid.y)||1;
 const dx=(end.x-mid.x)/chord,dy=(end.y-mid.y)/chord,h=mix(34,65,p);
 const D={x:mid.x-h*dx,y:mid.y-h*dy}, F={x:mid.x+h*dx,y:mid.y+h*dy};
 // Keep the return controls ordered along one arc. This prevents the second
 // cubic from reversing direction at intermediate fold states.
 // For intermediate angles, constrain the second segment below the upstream strand.
 D.y=Math.max(Y,D.y); F.y=Math.max(Y,F.y);
 // At the join, restore exact collinear handles using a symmetric nonnegative span.
 const hh=Math.min(h,chord*.45,dy>1e-9?(mid.y-Y)/dy:h);
 D.x=mid.x-hh*dx; D.y=mid.y-hh*dy; F.x=mid.x+hh*dx; F.y=mid.y+hh*dy;
 // Rotate the endpoint tangent toward a left-and-down exit as pairing forms,
 // so the poly(A) glyphs follow the backbone without climbing into exon 1.
 const q=smooth(p),exitX=mix(dx,-.876,q),exitY=mix(dy,.482,q);
 const exitLength=Math.hypot(exitX,exitY)||1,gh=Math.min(34,chord*.30);
 const G={x:end.x-gh*exitX/exitLength,y:end.y-gh*exitY/exitLength};
 const d=`M${A.x} ${A.y} C${B.x} ${B.y} ${D.x} ${D.y} ${mid.x} ${mid.y} C${F.x} ${F.y} ${G.x} ${G.y} ${end.x} ${end.y}`;
 const curve=path(root,d);curve.dataset.utr='folded';const len=curve.getTotalLength();
 // Highlight an arc-length segment near the RNA end, not a disconnected overlay.
 let pts=[];for(let i=0;i<=24;i++){let q=curve.getPointAtLength(Math.max(0,len-30+20*i/24));pts.push(`${q.x} ${q.y}`)}path(root,'M'+pts.join(' L'),C.pair,5.5);
 let a=curve.getPointAtLength(Math.max(0,len-.1));tail(root,end.x,end.y,n,Math.atan2(end.y-a.y,end.x-a.x));
 if(p>.995){for(let j=0;j<5;j++)path(root,`M${anchor-8+j*4} ${Y+4} V${Y+14}`,C.pair,1);text(root,anchor,Y-31,'RNA–RNA interaction',C.pair,12)}
 text(root,sx+30,Y+40+80*p,'3′UTR',C.rna,12);
}
function render(){svg.replaceChildren();let z=plan(),tr=amount(),x=(id===9?123:55)+tr,rel=z.processing?smooth((t-z.term)/.035):0;let y=160+45*smooth((t-z.cut)/.025)*(z.processing?1:0),cleaved=z.processing&&t>=z.cut;
text(svg,330,18,'Direction of transcription');path(svg,'M45 31 H690 L682 27 M690 31 L682 35','#88909a',1.4);dna(svg,x,rel);let r=el(svg,'g',{id:'rna'});let stage='Transcription',desc='Pol II synthesizes a nascent RNA strand.',outcome='Pending';const event=(a,b)=>smooth((t-a)/(b-a));
if(id===1||id===2||id===8){let length=cleaved?(id===8?(mode===0?205:345):340):tr;let left=40;
 if(length>0){text(r,left-14,y+4,'5′',C.rna);if(id===8){exon(r,left,y,Math.min(112,length),'Coding region');if(length>112){path(r,`M${left+112} ${y} H${left+length}`);text(r,left+112,y+22,'Stop',C.rna,10);text(r,left+112+(length-112)/2,y-14,'3′UTR',C.rna)}}else path(r,`M${left} ${y} H${left+length}`);
 if(!cleaved){path(r,`M${left+length} ${y} Q${x} ${y} ${x} 106`);text(r,x+14,119,'3′',C.rna,11)}else tail(r,left+length,y,Math.floor(10*event(z.cut+.025,z.cut+.12)));
 }
 if(id===8&&!cleaved&&tr>=205){path(r,`M245 ${y-9} V${y+9}`,mode===0?C.cut:'#888',2);text(r,245,y+38,mode===0?'Proximal site':'Proximal site bypassed',mode===0?C.cut:'#888',11);stage=mode===0?'Proximal site selection':'Proximal site bypass';desc=mode===0?'The proximal cleavage site is selected.':'The proximal site is transcribed but not cleaved.';if(mode===1&&tr>=345){stage='Distal site selection';desc='The distal cleavage site is selected.';path(r,`M385 ${y-9} V${y+9}`,C.cut,2);text(r,385,y+38,'Distal site',C.cut,11)}}
 if(id===8&&cleaved)outcome=mode===0?'Short 3′UTR':'Long 3′UTR';
 if(id===1&&t>=1){stage='Transcription complete';desc='The nascent RNA remains attached to Pol II.'}
}else if(id===7){let lengths=[48,48,84,48,62], starts=[0,48,96,180,228], av=lengths.map((v,i)=>clamp(tr-starts[i],0,v)),left=40,p=event(.78,.94),closed=t>=.96,sep=event(.96,1);let B=[left];av.forEach(v=>B.push(B.at(-1)+v));
 if(p===0){for(let i=0;i<5;i++){if(!av[i])continue;if(i%2===0)exon(r,B[i],y,av[i],'E'+(i/2+1));else path(r,`M${B[i]} ${y} H${B[i+1]}`,C.intron)}}else{let center=176,L=88,H=mix(268,center+48,p),il=mix(112,center-5,p),ir=mix(244,center+5,p),a=mix(136,center-5,p),b=mix(220,center+5,p),sy=y+35*p;exon(r,left,y,48,'E1');exon(r,H,y,av[4],'E3');if(!closed){path(r,`M${L} ${y} C${L+18} ${y} ${il} ${y+12*p} ${il} ${y+19*p} Q${il} ${sy} ${a} ${sy}`,C.intron);path(r,`M${b} ${sy} Q${ir} ${sy} ${ir} ${y+19*p} C${ir} ${y+12*p} ${H-18} ${y} ${H} ${y}`,C.intron);path(r,`M${a} ${sy} C${a-32*p} ${sy+52*p} ${b+32*p} ${sy+52*p} ${b} ${sy}`,C.rna,10);text(r,center,sy+34*p+15,'E2',C.rna);if(p>.5){text(r,a-15,sy,'3′ SS',C.cut,11,'end');text(r,b+15,sy,'5′ SS',C.cut,11,'start')}stage='Introns approach';desc='Flanking intronic regions come close in space, bringing E2 splice sites together.'}else{path(r,`M${L} ${y} C${L+35} ${y} ${center-5} ${y+10} ${center-5} ${y+19} Q${center-5} ${y+30} ${center-12} ${sy}`,C.intron);path(r,`M${center+12} ${sy} Q${center+5} ${y+30} ${center+5} ${y+19} C${center+5} ${y+10} ${H-18} ${y} ${H} ${y}`,C.intron);el(r,'circle',{cx:center,cy:sy+30+30*sep,r:28,stroke:C.rna,'stroke-width':10,fill:'none'});text(r,center,sy+34+30*sep,'E2',C.rna);text(r,center,sy+77+30*sep,'Circular RNA',C.rna);stage='Circular RNA formed';desc='Backsplicing joins E2 into a covalently closed circle. The remaining RNA is not processed in this module.';outcome='E2 circRNA'}B[5]=H+av[4]}
 if(tr>0){text(r,left-14,y+4,'5′',C.rna);path(r,`M${B[5]} ${y} H${x-15} Q${x} ${y} ${x} 106`);text(r,x+14,119,'3′',C.rna,11)}
}else{let lengths=id===9?[50,45,45,45,50,210]:[55,48,50,48,100],starts=[0];lengths.forEach(v=>starts.push(starts.at(-1)+v));let av=lengths.map((v,i)=>clamp(tr-starts[i],0,v)),left=id===9?108:40;
 let p1=z.skip?0:event(z.s1,z.e1),p2=z.skip?0:event(z.s2,z.e2),ps=z.skip?event(z.ss,z.se):0;
 // Splicing must wait until its downstream exon has begun to emerge.
 if(av[2]<10)p1=0;if(av[4]<10){p2=0;ps=0}
 let fold=id===9&&mode===0?event(.65,.76)*(1-event(.79,.81)):0;
 let w=av.map((v,i)=>v*(1-(z.skip&&i>=1&&i<=3?ps:i===1?p1:i===3?p2:0))), B=[left];w.forEach(v=>B.push(B.at(-1)+v));let n=cleaved?Math.floor(10*event(z.cut+.025,z.cut+.12)):0;
 for(let i=0;i<av.length;i++){if(!av[i])continue;let st=B[i],en=B[i+1];if(z.skip&&ps>0&&i>=1&&i<=3){if(i===1){let end=B[4];if(ps<1){let h=44*ps;let cv=path(r,`M${st} ${y} C${st-12*ps} ${y+h*1.5} ${end+12*ps} ${y+h*1.5} ${end} ${y}`,C.intron);let pt=cv.getPointAtLength(cv.getTotalLength()/2);exon(r,pt.x-lengths[2]/2,pt.y,lengths[2],'E2')}else lariat(r,st,y+16,t-z.se,true)}continue}
 if(i===5){if(fold>0)foldCurve(r,st,y,fold,n,(B[1]+B[2])/2);else{path(r,`M${st} ${y} H${en}`);text(r,(st+en)/2,y-13,'3′UTR',C.rna);if(id===9&&mode===0&&av[i]>=lengths[i])path(r,`M${en-30} ${y} H${en-10}`,C.pair,5.5)}}else if(i%2===0)exon(r,st,y,w[i],'E'+(i/2+1));else{let pp=i===1?p1:p2;if(pp===0){path(r,`M${st} ${y} H${en}`,C.intron);if(w[i]>20)text(r,(st+en)/2,y+19,'I'+((i+1)/2),C.intron,11);if(id===9&&mode===0&&i===1&&av[i]>=lengths[i])path(r,`M${(st+en)/2-10} ${y} H${(st+en)/2+10}`,C.pair,5.5)}else if(pp<1){let h=34*pp;path(r,`M${st} ${y} C${st-12*pp} ${y+h*1.5} ${en+12*pp} ${y+h*1.5} ${en} ${y}`,C.intron)}else lariat(r,st,y+16,t-(i===1?z.e1:z.e2))}}
 if(tr>0){text(r,left-14,y+4,'5′',C.rna);if(!cleaved){let right=B.at(-1);path(r,`M${right} ${y} H${Math.max(right,x-15)} Q${x} ${y} ${x} 106`);text(r,x+14,119,'3′',C.rna,11)}else if(!fold)tail(r,B.at(-1),y,n)}
 if(fold>0){stage=fold>.995?'Long-range pairing':'RNA folding';desc='The 3′UTR loops back toward the intron; the poly(A) letters rotate with the RNA backbone.'}else if(ps>0){stage=ps===1?'Exon skipping complete':'Exon skipping';desc='E1 joins E3; I1, E2 and I2 are excised.';if(ps===1)outcome='E1–E3'}else if(p2>0){stage=p2===1?'Splicing complete':'Intron 2 removal';desc='E2 joins E3.';if(p2===1)outcome='E1–E2–E3'}else if(p1>0){stage='Intron 1 removal';desc='E1 joins E2.'}if(id===9&&t>.81){desc=(mode===0?'In this hypothetical model, pairing favors E2 inclusion. ':'In this hypothetical model, absence of pairing favors E2 skipping. ')+desc}
}
if(z.processing){let target=id===8?(mode===0?205:345):id===9?445:id===2?340:301;if(t>=z.cut-.045&&t<z.cut){let px=(id===9?108:40)+Math.min(target,id===9?445:target);path(svg,`M${px} ${y-10} V${y+10}`,C.cut,2);text(svg,px,y+40,'Cleavage site',C.cut,11)}if(cleaved&&t<z.term){let remain=Math.max(0,tr-target)*(1-event(z.cut+.12,z.term)),yy=160,ex=x-15,st=ex-remain;path(svg,`M${x} 106 Q${x} ${yy} ${ex} ${yy} H${st}`);text(svg,st-12,yy+4,'5′',C.rna,11)}if(cleaved&&t<z.cut+.025){stage='RNA cleavage';desc='Cleavage releases the upstream RNA, which drops to a lower track.'}else if(cleaved&&t<z.cut+.12){stage='Polyadenylation';desc='Adenosines are added to the new 3′ end without a template.'}else if(cleaved&&t<z.term+.035){stage='Transcription termination';desc='Downstream RNA is degraded from its free 5′ end and Pol II disengages.'}else if(cleaved&&[2,6,8].includes(id)){stage='Completed RNA';desc=id===8?'The selected cleavage site determines the 3′UTR length; the coding region is unchanged.':'The cleaved, polyadenylated RNA remains.'}}
$('stage').textContent=stage;$('description').textContent=desc;$('outcome').textContent=outcome;$('timeline').value=Math.round(t*1000);$('percent').textContent=Math.round(t*100)+'%';}
function pause(){playing=false;cancelAnimationFrame(raf);$('play').textContent='▶ Play'}function tick(now){if(!playing)return;if(last)t=Math.min(1,t+Math.min(now-last,50)*Number($('speed').value)/18000);last=now;render();if(t>=1)pause();else raf=requestAnimationFrame(tick)}
$('play').onclick=()=>{if(playing)return pause();if(t>=1)t=0;playing=true;last=0;$('play').textContent='Ⅱ Pause';raf=requestAnimationFrame(tick)};$('reset').onclick=()=>{pause();t=0;render()};$('timeline').oninput=()=>{pause();t=Number($('timeline').value)/1000;render()};$('speed').oninput=()=>$('speedValue').textContent=Number($('speed').value).toFixed(2)+'×';$('step').onclick=()=>{pause();let z=plan(),e=id===7?[.35,.78,.87,.94,.96,1]:id===9?[.25,.45,.49,.6,.65,.70,.76,.79,.81,.87,.95,1]:[.15,z.s1,z.e1,z.s2,z.e2,z.ss,z.se,...(z.processing?[z.cut-.025,z.cut+.015,z.cut+.09,z.term+.04]:[]),1];t=e.filter(v=>v>t+.001&&v<=1).sort((a,b)=>a-b)[0]??1;render()};
cfg.modes.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.className=i===0?'active':'';b.onclick=()=>{pause();mode=i;t=0;[...$('modes').children].forEach((v,j)=>{v.classList.toggle('active',i===j);v.setAttribute('aria-pressed',String(i===j))});render()};b.setAttribute('aria-pressed',String(i===0));$('modes').appendChild(b)});
svg.addEventListener('pointerdown',e=>{if(!e.target.closest('#polymerase'))return;pause();drag=true;svg.setPointerCapture(e.pointerId);e.preventDefault()});svg.addEventListener('pointermove',e=>{if(!drag)return;let q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;let pos=q.matrixTransform(svg.getScreenCTM().inverse()).x-(id===9?123:55),z=timing();if(id===7)t=clamp(pos/290*.96);else if(!z.processing)t=clamp(pos/470);else{let target=id===8?(mode===0?205:345):id===9?445:id===2?340:301;t=pos<=target+26?clamp(pos/(target+26)*z.cut):clamp(z.cut+(pos-target-26)/55*(z.term-z.cut))}render()});svg.addEventListener('pointerup',()=>drag=false);svg.addEventListener('pointercancel',()=>drag=false);render();
})();
