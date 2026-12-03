/* Carpet drawing code, copied unchanged from the home page. */
(function(){
'use strict';
var TAU=Math.PI*2, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* ---------- loom: every carpet is drawn as a quarter cartoon, reduced to solid wool colors, then knotted ----------
   Cartoon units: carpet is 1000 wide; the quarter runs from the outer corner (0,0) to the carpet centre (500,U). */
var W0={ivory:'#e6d8ba',gold:'#bf8f45',rose:'#c77f6c',sky:'#7596a6',green:'#5c7250',line:'#1b1420',brown:'#6a4128'};
function pal(o){return Object.assign({},W0,o)}
var PAL={
  madder:pal({name:'madder',chip:'#9c1c2a',on:'#f7ecd6',field:'#9c1c2a',ground:'#1b2549',guard:'#bf8f45',alt:'#9c1c2a'}),
  indigo:pal({name:'indigo',chip:'#1f2f66',on:'#f7ecd6',field:'#1f2f66',ground:'#8f1c28',guard:'#bf8f45',alt:'#1f2f66'}),
  turquoise:pal({name:'turquoise',chip:'#2a7274',on:'#f7ecd6',field:'#2a7274',ground:'#1b2549',guard:'#bf8f45',alt:'#8f1c28'}),
  weld:pal({name:'weld gold',chip:'#c8933b',on:'#1b1420',field:'#c8933b',ground:'#8f1c28',guard:'#1b2549',alt:'#1b2549',gold:'#ddb468'})
};
function disc(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function Motifs(c,p){
  var M={};
  M.ros=function(x,y,r,n,k1,k2,k3){var i,a,pr=r*.64*Math.sin(Math.PI/n)*1.08,R=r*.66;
    disc(c,x,y,r*.75,p.line);for(i=0;i<n;i++){a=(i+.5)/n*TAU;disc(c,x+Math.cos(a)*R,y+Math.sin(a)*R,pr+1.5,p.line)}
    for(i=0;i<n;i++){a=(i+.5)/n*TAU;disc(c,x+Math.cos(a)*R,y+Math.sin(a)*R,pr,k1)}
    if(r>9)for(i=0;i<n;i++){a=(i+.5)/n*TAU;disc(c,x+Math.cos(a)*R,y+Math.sin(a)*R,pr*.5,k2)}
    disc(c,x,y,r*.44,p.line);disc(c,x,y,r*.35,k3);if(r>9)disc(c,x,y,r*.14,p.line)};
  M.bud=function(x,y,r,a,k1,k2){c.save();c.translate(x,y);c.rotate(a);[[1.35,p.line],[1,0]].forEach(function(q){[-.7,.7,0].forEach(function(t,i){c.fillStyle=q[1]||(i===2?k2:k1);c.beginPath();c.ellipse(Math.cos(t)*r*.7,Math.sin(t)*r*.7,r*.62+(q[1]?1.2:0),r*.3+(q[1]?1.2:0),t,0,TAU);c.fill()})});c.restore()};
  M.leaf=function(x,y,l,a,b,k){c.save();c.translate(x,y);c.rotate(a);var w=l*.23;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.45,-l*b-w,l,0);c.quadraticCurveTo(l*.5,-l*b+w,0,0);c.strokeStyle=p.line;c.lineWidth=2.4;c.lineJoin='round';c.stroke();c.fillStyle=k;c.fill();if(l>20){c.lineWidth=1.1;c.beginPath();c.moveTo(l*.1,-l*b*.15);c.quadraticCurveTo(l*.5,-l*b*.75,l*.86,-l*b*.12);c.stroke()}c.restore()};
  /* Shah Abbasi palmette, pointing to -y */
  M.shah=function(x,y,r,a,k1,k2,k3){c.save();c.translate(x,y);c.rotate(a);
    [-1,1].forEach(function(s){c.save();c.scale(s,1);M.leaf(r*.1,r*.72,r*.95,-.15,.32,p.green);c.restore()});
    var n=9,i,t,pos=[];for(i=0;i<n;i++){t=Math.PI*(1.16-1.32*i/(n-1));pos.push([Math.cos(t)*r*.74,-Math.sin(t)*r*.8])}
    pos.forEach(function(q){disc(c,q[0],q[1],r*.25+1.5,p.line)});c.fillStyle=p.line;c.beginPath();c.ellipse(0,0,r*.76,r*.8,0,0,TAU);c.fill();
    pos.forEach(function(q){disc(c,q[0],q[1],r*.24,k1)});if(r>14)pos.forEach(function(q){disc(c,q[0]*1.04,q[1]*1.04,r*.1,k2)});
    function drop(s,f){c.fillStyle=f;c.beginPath();c.moveTo(0,-r*.95*s);c.bezierCurveTo(r*.62*s,-r*.55*s,r*.8*s,r*.5*s,0,r*.82*s);c.bezierCurveTo(-r*.8*s,r*.5*s,-r*.62*s,-r*.55*s,0,-r*.95*s);c.fill()}
    drop(.78,p.line);drop(.7,k2);drop(.5,p.line);drop(.43,k3);drop(.2,p.line);
    disc(c,0,r*.78,r*.2,p.line);disc(c,0,r*.78,r*.14,p.gold);c.restore()};
  M.stroke=function(pts,w,k){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();pts.forEach(function(q,i){i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke()};
  M.spiral=function(cx,cy,r,a0,dir,k,j0){var N=64,pts=[],i,t,a,q;for(i=0;i<=N;i++){t=i/N;a=a0+dir*t*TAU*1.45;q=r*(1-.8*t);pts.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q,a])}
    M.stroke(pts,1.9,k);
    for(i=5;i<N-9;i+=5){q=pts[i];a=q[2]+dir*Math.PI/2;var s=((i/5)|0)%4,o=1-i/N*.45;
      if(s===0){M.leaf(q[0],q[1],r*.34*o,a+.7,.16,p.green);M.leaf(q[0],q[1],r*.34*o,a-.7,-.16,p.sky)}
      else if(s===1)M.bud(q[0],q[1],r*.17*o,a-.9*dir,p.rose,p.ivory);
      else if(s===2)M.ros(q[0],q[1],r*.17*o+1.5,6,p.ivory,p.rose,p.gold);
      else M.leaf(q[0],q[1],r*.3*o,a+.9*dir,.2*dir,p.gold)}
    q=pts[N];if(j0%2)M.ros(cx,cy,r*.33,8,p.ivory,p.rose,p.gold);else M.shah(cx,cy,r*.34,a0,p.rose,p.ivory,p.gold)};
  /* sinuous stems with spirals branching from every bend; mirrored about x=X */
  M.arabesque=function(X,Y,x0,y0,S,T,k){var cols=Math.ceil((X-x0)/S)+1,rows=Math.ceil((Y-y0)/T)+1,i,j,A=S*.4;
    for(i=0;i<cols;i++){var xc=X-(i+.5)*S,pts=[];for(j=0;j<=rows*24;j++)pts.push([xc+A*Math.sin(j/24*Math.PI)*(i%2?1:-1),Y-j/24*T]);M.stroke(pts,2.3,k)}
    for(i=0;i<cols;i++)for(j=0;j<rows;j++){xc=X-(i+.5)*S;var s=((j+i)%2)?1:-1,r=A*.98;M.spiral(xc+s*(A-r),Y-(j+.5)*T,r,s>0?0:Math.PI,s>0?1:-1,k,i+j)}
    for(i=0;i<=cols;i++)for(j=0;j<=rows;j++){if((i+j)%2)M.ros(X-i*S,Y-j*T,9,8,p.sky,p.ivory,p.gold);else M.shah(X-i*S,Y-j*T,14,j%2?Math.PI:0,p.ivory,p.rose,p.sky)}};
  return M;
}
function scallop(c,cx,cy,rx,ry,n,d){c.beginPath();for(var i=0;i<=n*16;i++){var t=i/(n*16)*TAU,k=1-d*Math.pow(1-Math.abs(Math.sin(t*n/2)),1.8);c[i?'lineTo':'moveTo'](cx+Math.cos(t)*rx*k,cy+Math.sin(t)*ry*k)}c.closePath()}
function stack(c,cx,cy,rx,ry,n,d,ls){ls.forEach(function(l){scallop(c,cx,cy,rx-l[0],ry-l[0],n,d);c.fillStyle=l[1];c.fill()})}

var DESIGN={
  /* Kashan: sixteen-lobed toranj with pendants, quarter medallions in the corners */
  toranj:function(c,p,M,B,U){
    var X=500,Y=U,i,a;M.arabesque(X,Y,B,B,70,64,p.ground);
    var sx=205,sy=262;stack(c,B,B,sx+8,sy+8,16,.09,[[0,p.line],[2,p.gold],[7,p.line],[9,p.ivory],[12,p.line],[14,p.ground]]);
    c.save();scallop(c,B,B,sx-8,sy-8,16,.09);c.clip();M.arabesque(B+252,B+304,B-60,B-60,63,60,p.gold);
    stack(c,B,B,110,142,12,.1,[[0,p.line],[2,p.gold],[5,p.line],[7,p.field]]);
    for(i=0;i<16;i++){a=(i+.5)/16*TAU;M.shah(B+Math.cos(a)*76,B+Math.sin(a)*100,15,a+Math.PI/2,p.ivory,p.rose,p.gold)}
    stack(c,B,B,48,62,8,.12,[[0,p.line],[2,p.gold],[4,p.ground]]);M.ros(B,B,32,16,p.ivory,p.rose,p.gold);c.restore();
    for(i=0;i<16;i++){a=(i+.5)/16*TAU;M.ros(B+Math.cos(a)*(sx-24),B+Math.sin(a)*(sy-26),9,8,p.ivory,p.rose,p.gold)}
    var rx=182,ry=250;
    c.fillStyle=p.gold;c.strokeStyle=p.line;c.lineWidth=2.5;c.fillRect(X-5,Y-ry-120,10,140);c.strokeRect(X-5,Y-ry-120,10,140);
    stack(c,X,Y-ry-28,25,20,8,.12,[[0,p.line],[2,p.ivory],[4,p.line],[6,p.ground]]);M.ros(X,Y-ry-28,11,8,p.ivory,p.rose,p.gold);
    stack(c,X,Y-ry-84,46,42,12,.13,[[0,p.line],[2,p.gold],[5,p.line],[7,p.ground],[19,p.line],[21,p.ivory],[26,p.field]]);M.ros(X,Y-ry-84,17,10,p.ivory,p.rose,p.gold);
    for(i=0;i<12;i++){a=(i+.5)/12*TAU;M.ros(X+Math.cos(a)*32,Y-ry-84+Math.sin(a)*29,4.5,6,p.sky,p.sky,p.ivory)}
    M.shah(X,Y-ry-142,21,0,p.rose,p.ivory,p.sky);
    stack(c,X,Y,rx+8,ry+8,16,.09,[[0,p.line],[2,p.gold],[7,p.line],[9,p.ivory],[12,p.line],[14,p.ground]]);
    c.save();scallop(c,X,Y,rx-8,ry-8,16,.09);c.clip();M.arabesque(X,Y,X-rx,Y-ry,63,60,p.gold);c.restore();
    for(i=0;i<16;i++){a=(i+.5)/16*TAU;M.shah(X+Math.cos(a)*(rx-27),Y+Math.sin(a)*(ry-29),18,a+Math.PI/2,p.rose,p.ivory,p.gold)}
    stack(c,X,Y,rx-58,ry-82,16,.08,[[0,p.line],[2,p.gold],[5,p.line],[7,p.field]]);
    c.save();scallop(c,X,Y,rx-67,ry-91,16,.08);c.clip();M.arabesque(X,Y,X-rx,Y-ry,42,42,p.ground);c.restore();
    for(i=0;i<16;i++){a=i/16*TAU;M.ros(X+Math.cos(a)*(rx-78),Y+Math.sin(a)*(ry-106),9,8,p.ivory,p.rose,p.gold)}
    stack(c,X,Y,72,96,12,.1,[[0,p.line],[2,p.ivory],[6,p.line],[8,p.sky],[13,p.line],[15,p.ground]]);
    for(i=0;i<12;i++){a=(i+.5)/12*TAU;M.shah(X+Math.cos(a)*42,Y+Math.sin(a)*58,12,a+Math.PI/2,p.ivory,p.rose,p.gold)}
    stack(c,X,Y,30,36,8,.14,[[0,p.line],[2,p.gold],[4,p.field]]);M.ros(X,Y,23,16,p.ivory,p.rose,p.gold);
  },
  /* Tabriz mahi (Herati): rosette in a lozenge, four curled leaves around it */
  mahi:function(c,p,M,B,U){
    var X=500,Y=U,cw=112,ch=112*1.12,i,j;
    for(j=-1;j<=Math.ceil((Y-B)/ch)+1;j++)for(i=-1;i<=Math.ceil((X-B)/cw)+1;i++){var x=X-i*cw,y=Y-j*ch;
      c.strokeStyle=p.gold;c.lineWidth=2;c.beginPath();c.moveTo(x,y-ch*.36);c.lineTo(x+cw*.34,y);c.lineTo(x,y+ch*.36);c.lineTo(x-cw*.34,y);c.closePath();c.stroke();
      M.ros(x,y,17,8,p.ivory,p.rose,p.gold);
      [[0,-1],[0,1],[1,0],[-1,0]].forEach(function(d){M.ros(x+d[0]*cw*.34,y+d[1]*ch*.36,7,6,p.rose,p.ivory,p.gold)});
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(d){c.save();c.translate(x,y);c.scale(d[0],d[1]);M.leaf(cw*.17,ch*.42,44,-.95,-.3,(i+j)%2?p.rose:p.sky);M.bud(cw*.12,ch*.12,6,.8,p.sky,p.ivory);c.restore()});
      M.shah(x+cw/2,y+ch*.5,17,(j%2)?Math.PI:0,p.field===p.alt?p.ivory:p.rose,p.ground,p.gold);
      M.bud(x+cw/2,y+ch*.17,7,-Math.PI/2,p.green,p.ivory);M.bud(x+cw/2,y-ch*.17,7,Math.PI/2,p.green,p.ivory);
    }
    var ls=[[0,p.line],[2,p.ivory],[6,p.line],[8,p.ground]],rx=170,ry=230;
    stack(c,X,Y,rx,ry,12,.12,ls);c.save();scallop(c,X,Y,rx-12,ry-12,12,.12);c.clip();M.arabesque(X,Y,X-rx,Y-ry,60,58,p.gold);c.restore();
    stack(c,X,Y,96,132,12,.11,[[0,p.line],[2,p.gold],[6,p.line],[8,p.ivory]]);
    for(i=0;i<12;i++){var a=(i+.5)/12*TAU;M.shah(X+Math.cos(a)*66,Y+Math.sin(a)*96,14,a+Math.PI/2,p.rose,p.ground,p.gold)}
    stack(c,X,Y,42,60,8,.14,[[0,p.line],[2,p.gold],[5,p.field]]);M.ros(X,Y,28,12,p.ivory,p.rose,p.gold);
  },
  /* Heriz: the same plan, squared off into steps */
  heriz:function(c,p,M,B,U){
    var X=500,Y=U,i;
    function star(cx,cy,s,f){var q=[[0,-1],[.16,-.86],[.16,-.74],[.36,-.66],[.36,-.54],[.56,-.5],[.56,-.36],[.78,-.3],[.78,-.16],[1,0]],k=q.concat(q.slice().reverse().map(function(a){return[a[0],-a[1]]}));k=k.concat(k.slice().reverse().map(function(a){return[-a[0],a[1]]}));c.fillStyle=f;c.beginPath();k.forEach(function(a,i){c[i?'lineTo':'moveTo'](cx+a[0]*s*.78,cy+a[1]*s)});c.fill()}
    function dia(x,y,r,f,g){[[r+3,p.line],[r,f],[r*.6,p.line],[r*.48,g]].forEach(function(l){c.fillStyle=l[1];c.beginPath();c.moveTo(x,y-l[0]);c.lineTo(x+l[0],y);c.lineTo(x,y+l[0]);c.lineTo(x-l[0],y);c.fill()})}
    for(i=0;i<60;i++){var gx=X-(i%6+.5)*58-((i/6|0)%2)*24,gy=Y-((i/6|0)+.5)*62;dia(gx,gy,7.5,[p.ivory,p.gold,p.sky,p.rose][(i*3+(i/6|0))%4],p.ground);c.fillStyle=p.ground;c.fillRect(gx-2,gy+11,4,16);c.fillRect(gx-11,gy+17,22,4)}
    c.strokeStyle=p.gold;c.lineWidth=4.5;c.lineJoin='miter';
    [[[430,300],[430,250],[330,250],[330,350],[250,350],[250,450]],[[200,640],[260,640],[260,560],[200,560],[200,480]],[[470,240],[470,190],[360,190]],[[300,480],[360,480],[360,420]],[[190,740],[300,740],[300,660]]].forEach(function(l){c.beginPath();l.forEach(function(q,i){c[i?'lineTo':'moveTo'](q[0],q[1])});c.stroke()});
    [[430,300,17],[330,250,15],[250,350,18],[250,450,14],[200,640,18],[200,480,14],[470,190,14],[360,190,13],[360,420,15],[300,480,16],[300,660,15],[190,740,15],[300,740,13],[400,225,10],[290,300,10],[215,560,10],[260,600,10],[330,310,9]].forEach(function(q,i){if(i%3===1)M.shah(q[0],q[1],q[2]*1.25,(i%4)*Math.PI/2,[p.ivory,p.rose,p.sky][i%3],p.gold,p.ground);else dia(q[0],q[1],q[2],[p.ivory,p.sky,p.rose,p.gold,p.green][i%5],[p.ground,p.ivory][i%2])});
    [[262,p.line],[256,p.ivory],[246,p.line],[240,p.alt===p.field?p.ground:p.alt]].forEach(function(l){star(B,B,l[0],l[1])});
    c.strokeStyle=p.gold;c.lineWidth=4;c.beginPath();c.moveTo(B+20,B+170);c.lineTo(B+20,B+95);c.lineTo(B+75,B+95);c.lineTo(B+75,B+20);c.lineTo(B+130,B+20);c.stroke();
    [[20,170,12],[75,95,17],[130,20,12],[38,48,15],[30,125,10],[100,50,10]].forEach(function(q,i){dia(B+q[0],B+q[1],q[2],[p.rose,p.ivory,p.sky,p.gold][i%4],p.field)});
    [[300,p.line],[293,p.ivory],[280,p.line],[273,p.ground],[196,p.line],[190,p.gold],[180,p.line],[174,p.field],[104,p.line],[98,p.ivory],[60,p.line],[54,p.sky],[30,p.line],[25,p.gold]].forEach(function(l){star(X,Y,l[0],l[1])});
    for(i=0;i<8;i++){var a=(i+.5)/8*TAU;M.shah(X+Math.cos(a)*128,Y+Math.sin(a)*170,21,a+Math.PI/2,p.ivory,p.rose,p.gold);dia(X+Math.cos(a+.39)*152,Y+Math.sin(a+.39)*205,13,p.sky,p.ivory);dia(X+Math.cos(a)*74,Y+Math.sin(a)*98,12,p.ivory,p.ground);M.ros(X+Math.cos(a)*46,Y+Math.sin(a)*60,8,6,p.field,p.gold,p.gold)}
  },
  boteh:function(){}
};
/* boteh faces one way, so its field is drawn whole instead of mirrored */
function botehField(c,p,M,B,U){
  var n=8,s=(1000-2*B)/n,rows=Math.ceil((2*U-2*B)/(s*1.3)),ks=[p.ground,p.alt,p.sky,p.rose,p.green],i,j;
  for(j=0;j<=rows;j++)for(i=-1;i<=n;i++){var x=B+(i+.5+(j%2)*.5)*s,y=B+(j+.45)*s*1.3,k=ks[((i+j*2)%5+5)%5],k2=ks[((i+j*2+3)%5+5)%5];
    c.save();c.translate(x,y);if(j%2)c.scale(-1,1);
    [[1.08,p.line],[1.02,p.ivory],[.9,p.line],[.86,k],[.55,p.line],[.5,p.gold],[.36,k2]].forEach(function(l){var z=s*l[0];c.fillStyle=l[1];c.beginPath();c.moveTo(0,z*.5);c.bezierCurveTo(z*.44,z*.5,z*.46,z*.05,z*.18,-z*.2);c.bezierCurveTo(0,-z*.38,z*.1,-z*.52,z*.32,-z*.44);c.bezierCurveTo(-z*.04,-z*.66,-z*.2,-z*.3,-z*.27,-z*.1);c.bezierCurveTo(-z*.42,z*.1,-z*.44,z*.5,0,z*.5);c.fill()});
    M.ros(0,s*.16,s*.13,8,p.ivory,p.rose,p.gold);c.restore();
    var fx=x+s*.5,fy=y+s*.04;M.leaf(fx,fy+9,13,-.5,.2,p.green);M.leaf(fx,fy+9,13,-2.64,-.2,p.green);M.ros(fx,fy,6.5,6,p.ivory,p.rose,p.ground)}
}
function borders(c,p,M,U,kind){
  var t=0;function ring(w,f){c.fillStyle=f;c.fillRect(t,t,1000,2*U);t+=w}
  /* local frame: s runs from the centre line to the corner, v across the border (inward +) */
  function sides(mid,fn){c.save();c.transform(-1,0,0,1,500,mid);fn(500-mid);c.restore();c.save();c.transform(0,-1,1,0,mid,U);fn(U-mid);c.restore()}
  function guard(w,bg,k1,k2){var m=t+w/2;ring(w,bg);sides(m,function(L){var n=2*Math.round(L/34),d=L/n,i,pts=[];for(i=0;i<=n*8;i++)pts.push([i/8*d,Math.sin(i/8*Math.PI)*w*.27]);M.stroke(pts,1.8,p.line);
    for(i=0;i<n;i++){var s=i%2?-1:1;M.leaf((i+.5)*d,s*w*.26,9,i%2?.6:-.6,s*.1,p.green)}
    for(i=0;i<=n;i++)if(i%2)M.bud(i*d,0,w*.2,Math.PI/2,k2,p.ivory);else M.ros(i*d,0,w*.36,8,k1,k2,p.gold)})}
  function lines(){ring(2.6,p.line);ring(3.4,p.ivory);ring(2.6,p.line)}
  ring(7,p.line);ring(9,p.field);ring(2.4,p.line);
  guard(26,p.guard,p.ivory,p.field===p.guard?p.ground:p.field);lines();
  var T=kind==='heriz'?100:90,bg=p.ground,mid=t+T/2;ring(T,bg);
  sides(mid,function(L){var n=2*Math.round(L/96),d=L/n,i,pts=[],pt2=[];
    for(i=0;i<=n*12;i++){var v=Math.sin(i/12*Math.PI)*T*.27;pts.push([i/12*d,v]);pt2.push([i/12*d,-v])}M.stroke(pts,2.2,p.gold);M.stroke(pt2,2.2,p.green);
    for(i=0;i<n;i++){var x=(i+.5)*d,s=i%2?-1:1;[-1,1].forEach(function(q){M.leaf(x,q*T*.27,17,q*.35,q*.2,p.rose);M.leaf(x,q*T*.27,17,Math.PI-q*.35,-q*.2,p.sky);M.ros(x,q*T*.27,5.5,6,p.ivory,p.rose,p.gold)});
      M.leaf(x-d*.22,0,d*.44,0,s*.22,s>0?p.rose:p.sky)}
    for(i=0;i<=n;i++)if(i%2)M.ros(i*d,0,T*.2,10,p.ivory,p.rose,p.gold);else M.shah(i*d,0,T*.27,(i/2)%2?Math.PI:0,p.rose,p.ivory,p.sky)});
  M.ros(mid,mid,T*.36,16,p.ivory,p.rose,p.gold);
  lines();guard(24,p.alt===p.field?p.field:p.alt,p.ivory,p.sky);ring(2.4,p.line);
  /* medakhil: reciprocal trefoils */
  var mw=12,mm=t;ring(mw,p.ivory);sides(mm,function(L){var n=Math.round(L/12),d=L/n;c.fillStyle=p.ground;for(var i=0;i<=n;i++){c.beginPath();c.moveTo(i*d-d*.36,0);c.lineTo(i*d-d*.14,mw*.45);c.lineTo(i*d-d*.3,mw*.6);c.lineTo(i*d,mw);c.lineTo(i*d+d*.3,mw*.6);c.lineTo(i*d+d*.14,mw*.45);c.lineTo(i*d+d*.36,0);c.fill()}});
  ring(2.6,p.line);c.fillStyle=p.field;c.fillRect(t,t,1000,2*U);return t;
}
function hex(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
/* kx knots across, s canvas pixels per knot */
function knotRug(cv,q,p,kx,s){
  kx=2*Math.round(kx/2);var ky=2*Math.round(kx*q.h/q.w/2),U=500*q.h/q.w,hw=kx/2,hh=ky/2,f=hw/500;
  var Q=document.createElement('canvas');Q.width=hw;Q.height=hh;var c=Q.getContext('2d');c.scale(f,f);
  var M=Motifs(c,p),B=borders(c,p,M,U,q.d);
  c.save();c.beginPath();c.rect(B,B,1000,2*U);c.clip();DESIGN[q.d](c,p,M,B,U);c.restore();
  var G=document.createElement('canvas');G.width=kx;G.height=ky;var g=G.getContext('2d',{willReadFrequently:true});
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(m){g.setTransform(m[0],0,0,m[1],m[0]<0?kx:0,m[1]<0?ky:0);g.drawImage(Q,0,0)});
  g.setTransform(f,0,0,f,0,0);
  if(q.d==='boteh'){g.save();g.beginPath();g.rect(B,B,1000-2*B,2*U-2*B);g.clip();botehField(g,p,Motifs(g,p),B,U);g.restore()}
  var src=g.getImageData(0,0,kx,ky).data,cols=[],seen={},k;
  ['field','ground','guard','alt','ivory','gold','rose','sky','green','line'].forEach(function(n){if(!seen[p[n]]){seen[p[n]]=1;cols.push(hex(p[n]))}});
  var cache=new Int8Array(32768).fill(-1),R=rng(23),nC=cols.length,abr=[],walk=new Float32Array(nC);
  for(k=0;k<ky;k++){var row=new Float32Array(nC);for(var j=0;j<nC;j++){walk[j]=walk[j]*.992+(R()-.5)*.016;if(R()<.004)walk[j]+=(R()-.5)*.09;row[j]=1+walk[j]}abr.push(row)}
  var fr=Math.round(kx*s*.028),W=kx*s,H=ky*s+2*fr;cv.width=W;cv.height=H;var o=cv.getContext('2d'),im=o.createImageData(W,ky*s),d=im.data,tone=s>1?[1.05,.98,.97,.88]:[1];
  for(var y=0;y<ky;y++)for(var x=0;x<kx;x++){var a=(y*kx+x)*4,key=(src[a]>>3)<<10|(src[a+1]>>3)<<5|src[a+2]>>3,ci=cache[key];
    if(ci<0){var best=1e9;for(k=0;k<nC;k++){var r0=src[a]-cols[k][0],g0=src[a+1]-cols[k][1],b0=src[a+2]-cols[k][2],dd=2*r0*r0+4*g0*g0+3*b0*b0;if(dd<best){best=dd;ci=k}}cache[key]=ci}
    var lum=abr[y][ci]*(.93+R()*.14),C0=cols[ci];
    for(var v=0;v<s;v++)for(var u=0;u<s;u++){var e=((y*s+v)*W+x*s+u)*4,tn=lum*tone[s>1?(v%2)*2+u%2:0];d[e]=C0[0]*tn;d[e+1]=C0[1]*tn;d[e+2]=C0[2]*tn;d[e+3]=255}}
  o.putImageData(im,0,fr);
  o.strokeStyle='#ddd0b4';o.lineWidth=Math.max(1,W/620);for(var z=2;z<W;z+=W/150){[[fr,0],[H-fr,H]].forEach(function(t){o.beginPath();o.moveTo(z,t[0]);o.quadraticCurveTo(z+(R()-.5)*W/90,(t[0]+t[1])/2,z+(R()-.5)*W/70,t[1]+(t[1]?-1:1)*R()*fr*.25);o.stroke()})}
  o.fillStyle='#d8caac';o.fillRect(0,fr-2,W,3);o.fillRect(0,H-fr-1,W,3);
}

/* ---------- page ---------- */
var PIECES=[
  {n:'Toranj',d:'toranj',p:'madder',w:2,h:3,town:'Kashan',k:860},
  {n:'Mahi',d:'mahi',p:'indigo',w:1.6,h:2.4,town:'Tabriz',k:760},
  {n:'Setareh',d:'heriz',p:'madder',w:1.4,h:2.1,town:'Heriz',k:300},
  {n:'Boteh',d:'boteh',p:'weld',w:1,h:1.5,town:'Qom',k:640}
];
window.Gereh={PAL:PAL,PIECES:PIECES,knotRug:knotRug,reduce:reduce};
})();
