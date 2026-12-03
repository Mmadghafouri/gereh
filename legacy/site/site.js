/* Behavior for the inner pages. Every carpet is drawn by loom.js. */
(function(){
'use strict';
var G=window.Gereh,PAL=G.PAL,$=function(i){return document.getElementById(i)};
function find(d){return G.PIECES.filter(function(q){return q.d===d})[0]}
function rows(kx,q){kx=2*Math.round(kx/2);return 2*Math.round(kx*q.h/q.w/2)}
function num(n){return n.toLocaleString('en-US')}
function dyeFromHash(d){var h=location.hash.slice(1);return Object.prototype.hasOwnProperty.call(PAL,h)?h:d}

/* plain carpets, drawn one per task so the page stays responsive */
var jobs=[].slice.call(document.querySelectorAll('canvas[data-rug]'));
jobs.forEach(function(cv){var q=find(cv.dataset.rug);cv.style.aspectRatio=q.w+'/'+(q.h+q.w*.056)});
(function step(){
  var cv=jobs.shift();if(!cv)return;
  var q=find(cv.dataset.rug);G.knotRug(cv,q,PAL[cv.dataset.dye||q.p],q.k<400?260:+cv.dataset.k||300,1);cv.style.aspectRatio='';
  setTimeout(step,0);
})();

/* close crops: data-crop="design x y size", in shares of the carpet's width */
function crop(cv,src,x,y,s){
  var n=Math.round(src.width*s),m=Math.round(n*(cv.dataset.ratio?+cv.dataset.ratio:1));
  cv.width=n;cv.height=m;cv.getContext('2d').drawImage(src,Math.round(src.width*x),Math.round(src.height*y),n,m,0,0,n,m);
}
[].forEach.call(document.querySelectorAll('canvas[data-crop]'),function(cv,i){
  setTimeout(function(){var a=cv.dataset.crop.split(' '),q=find(a[0]),o=document.createElement('canvas');G.knotRug(o,q,PAL[q.p],q.k,q.k<400?2:1);crop(cv,o,+a[1],+a[2],+a[3])},30*(i+1));
});

/* one carpet */
var body=document.body;
if(body.dataset.piece){
  var q=find(body.dataset.piece),big=$('big'),pal,loupe=$('loupe');
  var lay=function(k,keep){
    pal=k;var p=PAL[k],root=document.documentElement.style;root.setProperty('--dye',p.chip);root.setProperty('--on-dye',p.on);
    G.knotRug(big,q,p,q.k,q.k<400?2:1);
    [].forEach.call($('swatches').children,function(b){b.setAttribute('aria-pressed',b.dataset.k===k)});
    $('dyeName').textContent=p.name;
    [['c1',0,.012,.2],['c2',.26,.3,.2],['c3',.4,.5-.1*big.width/big.height,.2]].forEach(function(c){crop($(c[0]),big,c[1],c[2],c[3])});
    var r=$('inroom');r.width=big.width;r.height=big.height;r.getContext('2d').drawImage(big,0,0);
    if(keep)try{history.replaceState(null,'','#'+k)}catch(e){}
  };
  Object.keys(PAL).forEach(function(k){var b=document.createElement('button');b.type='button';b.style.setProperty('--d',PAL[k].chip);b.title=PAL[k].name;b.setAttribute('aria-label',PAL[k].name);b.dataset.k=k;b.onclick=function(){lay(k,true)};$('swatches').append(b)});
  var R=rows(q.k,q),K=2*Math.round(q.k/2);
  $('knots').textContent=num(K)+' across, '+num(R)+' down, '+num(K*R)+' in all';
  $('inroom').style.width=q.w/4*100+'%';
  lay(dyeFromHash(q.p));
  addEventListener('hashchange',function(){var k=dyeFromHash(pal);if(k!==pal)lay(k)});
  var show=$('show'),look=function(e){
    var b=big.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    if(x<0||y<0||x>1||y>1){loupe.hidden=true;return}
    var n=Math.round(big.width*.13),g=loupe.getContext('2d');loupe.width=loupe.height=n;loupe.hidden=false;
    g.fillStyle='#e7e3de';g.fillRect(0,0,n,n);g.drawImage(big,Math.round(x*big.width-n/2),Math.round(y*big.height-n/2),n,n,0,0,n,n);
    loupe.style.left=e.clientX-b.left+'px';loupe.style.top=e.clientY-b.top+'px';
  };
  show.addEventListener('pointermove',look);show.addEventListener('pointerdown',look);
  show.addEventListener('pointerleave',function(){loupe.hidden=true});
}

/* the loom: warps, the woven part, and the row being knotted */
if($('loomcv')){
  var lq=find('toranj'),rug=document.createElement('canvas'),cv=$('loomcv'),c=cv.getContext('2d'),sl=$('rowsl'),KX=430,RY=rows(KX,lq);
  G.knotRug(rug,lq,PAL.madder,KX,1);
  var fr=(rug.height-RY)/2,MX=70,W=KX+MX*2,beam=34,H=RY+2*(beam+12)+30;cv.width=W*2;cv.height=H*2;sl.max=RY;sl.value=Math.round(RY*.42);
  var draw=function(){
    var n=+sl.value,x,i,base=H-beam-12,top=beam+12;c.setTransform(2,0,0,2,0,0);c.fillStyle='#d8cdbc';c.fillRect(0,0,W,H);
    var shown=n,yFell=base-shown;
    c.fillStyle='#e6d8ba';for(x=0;x<=KX;x+=5)c.fillRect(MX+x-.8,top-6,1.6,yFell-top+6);
    c.fillStyle='#bba98a';for(x=0;x<=KX;x+=5)c.fillRect(MX+x+.5,top-6,.5,yFell-top+6);
    if(shown>0)c.drawImage(rug,0,fr+RY-n,KX,shown,MX,yFell,KX,shown);
    /* yarn ends hanging from the bobbins above */
    var keys=['field','ground','gold','ivory','sky','rose'];
    if(yFell-top>45)for(i=0;i<keys.length;i++){x=MX+KX*(i+.5)/keys.length;c.strokeStyle=PAL.madder[keys[i]];c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x,top+14);c.bezierCurveTo(x-10,top+30,x+12,yFell-30,x,yFell-1);c.stroke();c.fillStyle=PAL.madder[keys[i]];c.beginPath();c.ellipse(x,top+10,13,15,0,0,Math.PI*2);c.fill();c.strokeStyle='rgba(20,20,40,.22)';c.lineWidth=1;for(var j=-2;j<=2;j++){c.beginPath();c.ellipse(x,top+10,13,Math.abs(j)*5+1,.4,0,Math.PI*2);c.stroke()}}
    c.fillStyle='#e6d8ba';if(n<RY)c.fillRect(MX-4,yFell-2,KX+8,2);
    function wood(X,Y,w,h,v){var g=v?c.createLinearGradient(X,0,X+w,0):c.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,'#8a5630');g.addColorStop(.45,'#6a3d1f');g.addColorStop(1,'#41240f');c.fillStyle=g;c.fillRect(X,Y,w,h)}
    wood(26,0,28,H,1);wood(W-54,0,28,H,1);wood(8,8,W-16,beam,0);wood(8,H-beam-8,W-16,beam,0);
    $('rowout').textContent='Row '+num(n)+' of '+num(RY)+', '+num(n*KX)+' knots tied';
  };
  sl.addEventListener('input',draw);draw();
}

/* towns, placed by latitude and longitude */
if($('map')){
  var T=[['Heriz',38.25,47.12,'heriz'],['Tabriz',38.08,46.29,'mahi'],['Qom',34.64,50.88,'boteh'],['Kashan',33.98,51.44,'toranj'],['Tehran',35.69,51.39,'']],NS='http://www.w3.org/2000/svg',svg=$('map');
  var el=function(n,a,t){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(t)e.textContent=t;svg.append(e);return e};
  var px=function(t){return[110+(t[2]-45.6)*100*Math.cos(36*Math.PI/180),70+(38.7-t[1])*100]};
  for(var la=34;la<=38;la++){var gy=px(['',la,46])[1];el('line',{x1:0,x2:760,y1:gy,y2:gy,stroke:'#c3b59f'});el('text',{x:14,y:gy-8},la+'° N')}
  for(var lo=46;lo<=53;lo++){var gx=px(['',36,lo])[0];el('line',{y1:0,y2:590,x1:gx,x2:gx,stroke:'#c3b59f'});if(lo>46)el('text',{x:gx+8,y:24},lo+'° E')}
  el('polyline',{points:[T[1],T[0],T[2],T[3]].map(function(t){return px(t).join()}).join(' '),fill:'none',stroke:'#9c1c2a','stroke-width':2,'stroke-dasharray':'2 8','stroke-linecap':'round'});
  T.forEach(function(t){var p=px(t);
    if(t[3]){var q=find(t[3]),o=document.createElement('canvas');G.knotRug(o,q,PAL[q.p],200,1);
      var im=el('image',{x:p[0]-20,y:p[1]-30,width:40,height:60,preserveAspectRatio:'none'});im.setAttribute('href',o.toDataURL());
      var left=t[0]==='Tabriz'||t[0]==='Qom';el('text',{x:p[0]+(left?-30:30),y:p[1]+8,'text-anchor':left?'end':'start','class':'t'},t[0])}
    else{el('circle',{cx:p[0],cy:p[1],r:5,fill:'#4b4f68'});el('text',{x:p[0]+14,y:p[1]+6},t[0])}});
  var km=function(a,b){var r=Math.PI/180,h=Math.pow(Math.sin((b[1]-a[1])*r/2),2)+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.pow(Math.sin((b[2]-a[2])*r/2),2);return 12742*Math.asin(Math.sqrt(h))};
  $('mapnote').textContent='Placed by latitude and longitude. Tabriz to Kashan is about '+Math.round(km(T[1],T[3])/10)*10+' km in a straight line.';
}

/* visit: compose a message to copy */
if($('ask')){
  var f=$('ask'),out=$('message');
  var compose=function(){
    var v=function(i){return $(i).value.trim()},l=['Hello,','','I would like to arrange a viewing'+(v('v-piece')?' of '+v('v-piece'):'')+'.'];
    if(v('v-when'))l.push('A good time for me: '+v('v-when')+'.');
    if(v('v-room'))l.push('My room: '+v('v-room')+'.');
    if(v('v-note'))l.push('',v('v-note'));
    l.push('','Thank you,',v('v-name')||'');out.value=l.join('\n').trim();
  };
  f.addEventListener('input',function(e){if(e.target!==out)compose()});
  f.addEventListener('submit',function(e){e.preventDefault();
    var done=function(ok){$('said').textContent=ok?'Copied. Paste it into an email to the address on this page.':'Select the text above and copy it.';if(!ok){out.focus();out.select()}};
    try{navigator.clipboard.writeText(out.value).then(function(){done(true)},function(){done(false)})}catch(x){done(false)}});
  compose();
}
})();
