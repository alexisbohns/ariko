// The ink of La Source, alone: marker fill + hand-drawn line, from data shapes. Copied from packages/doodle/src/core.js.
// Same seed and same calls in the same order = same drawing. No dependency; runs in Node and in a browser.
var TAU=Math.PI*2, INK='#1f1c24', PAPER='#fbf6ea', WHITE='#fffdf6';
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash2(a,b){var h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b)^Math.imul((b|0)+0x632be5ab,0xc2b2ae35);h^=h>>>13;h=Math.imul(h,0x27d4eb2d);h^=h>>>15;return h>>>0;}
function hstr(s){var h=2166136261;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
var I=[1,0,0,1,0,0];
function mul(A,B){return [A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];}
function tr(x,y){return [1,0,0,1,x,y];}
function rot(a){var c=Math.cos(a),s=Math.sin(a);return [c,s,-s,c,0,0];}
function scl(x,y){return [x,0,0,y==null?x:y,0,0];}
function chain(){var T=arguments[0];for(var i=1;i<arguments.length;i++)T=mul(T,arguments[i]);return T;}
function rotAt(a,x,y){return chain(tr(x,y),rot(a),tr(-x,-y));}
function ap(T,p){return [T[0]*p[0]+T[2]*p[1]+T[4],T[1]*p[0]+T[3]*p[1]+T[5]];}
function tsc(T){return Math.sqrt(Math.abs(T[0]*T[3]-T[1]*T[2]));}
function f1(v){return Math.round(v*10)/10;}
function fp(p){return f1(p[0])+' '+f1(p[1]);}

/* Catmull-Rom sampling, adaptive to on-screen segment length */
function cr(P,closed){
  var n=P.length; if(n<2) return P.slice();
  var g=closed?function(i){return P[(i+n)%n];}:function(i){return P[i<0?0:i>=n?n-1:i];};
  var segs=closed?n:n-1, out=[];
  for(var i=0;i<segs;i++){
    var p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
    var L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]), m=clamp(Math.ceil(L/7),1,10);
    for(var s=0;s<m;s++){var t=s/m,t2=t*t,t3=t2*t;
      out.push([.5*(2*p1[0]+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
                .5*(2*p1[1]+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]);}
  }
  if(!closed) out.push(P[n-1]);
  return out;
}
/* felt-pen ribbon: variable width, tapered ends, round caps */
function ribbon(S,w,r){
  var n=S.length; if(n<2) return '';
  var f=.5+r()*1.3, ph=r()*TAU, amp=.18+r()*.22, lp=[], rp=[], i;
  for(i=0;i<n;i++){
    var a=S[i>0?i-1:0], b=S[i<n-1?i+1:n-1], tx=b[0]-a[0], ty=b[1]-a[1], l=Math.hypot(tx,ty)||1; tx/=l; ty/=l;
    var u=n>1?i/(n-1):0, e=Math.min(u,1-u);
    var ww=w*(1+amp*Math.sin(u*f*TAU+ph))*(.38+.62*Math.min(1,e/.14));
    var hx=-ty*ww/2, hy=tx*ww/2;
    lp.push([S[i][0]+hx,S[i][1]+hy]); rp.push([S[i][0]-hx,S[i][1]-hy]);
  }
  var d='M'+fp(lp[0]); for(i=1;i<n;i++) d+='L'+fp(lp[i]);
  var re=f1(Math.max(.2,Math.hypot(lp[n-1][0]-rp[n-1][0],lp[n-1][1]-rp[n-1][1])/2));
  d+='A'+re+' '+re+' 0 0 0 '+fp(rp[n-1]);
  for(i=n-2;i>=0;i--) d+='L'+fp(rp[i]);
  var rs=f1(Math.max(.2,Math.hypot(lp[0][0]-rp[0][0],lp[0][1]-rp[0][1])/2));
  d+='A'+rs+' '+rs+' 0 0 0 '+fp(lp[0])+'Z';
  return d;
}
function subdiv(pts,closed){
  var o=[],n=pts.length,m=closed?n:n-1;
  for(var i=0;i<m;i++){var a=pts[i],b=pts[(i+1)%n];
    o.push(a,[a[0]+(b[0]-a[0])*.12,a[1]+(b[1]-a[1])*.12],[a[0]+(b[0]-a[0])*.5,a[1]+(b[1]-a[1])*.5],[a[0]+(b[0]-a[0])*.88,a[1]+(b[1]-a[1])*.88]);}
  if(!closed) o.push(pts[n-1]);
  return o;
}
/* shape -> local control points */
function ctrl(sh,sr){
  if(sh.k==='blob'){
    var n=sh.n||(Math.max(sh.rx,sh.ry)>26?10:7), e=2/(sh.sq||2), lump=sh.lump==null?.06:sh.lump, r0=sh.rot||0, c0=Math.cos(r0), s0=Math.sin(r0), o=[], a0=sr()*TAU/n;
    for(var i=0;i<n;i++){var a=a0+i/n*TAU,c=Math.cos(a),s=Math.sin(a),k=1+lump*(sr()*2-1);
      var x=sh.rx*k*(c<0?-1:1)*Math.pow(Math.abs(c),e), y=sh.ry*k*(s<0?-1:1)*Math.pow(Math.abs(s),e);
      o.push([(sh.x||0)+x*c0-y*s0,(sh.y||0)+x*s0+y*c0]);}
    return [o,true];
  }
  var closed=sh.k==='poly';
  return [sh.sharp?subdiv(sh.pts,closed):sh.pts,closed];
}
/* ================= render context ================= */
function newCtx(frame,o){
  o=o||{};
  return {frame:frame|0,seed:o.seed||1,n:0,seq:0,items:[],defs:'',uid:o.uid||0,cid:0,zo:0,
    amp:o.amp==null?1.15:o.amp,miss:o.miss==null?2.2:o.miss,lw:2.4,wMul:o.wMul||1,pal:{},bodyClip:null,bb:o.bb?[1e9,1e9,-1e9,-1e9]:null,paths:0};
}
function push(ctx,z,s){ctx.items.push([z+ctx.zo,ctx.seq++,s]);ctx.paths++;}
function capture(ctx,fn){var saved=ctx.items;ctx.items=[];fn();var inner=ctx.items.sort(cmpZ).map(function(x){return x[2];}).join('');ctx.items=saved;return inner;}
function cmpZ(a,b){return a[0]-b[0]||a[1]-b[1];}
function clipGroup(ctx,z,d,inner){if(!inner)return;var id='k'+ctx.uid+'_'+(ctx.cid++);ctx.defs+='<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>';push(ctx,z,'<g clip-path="url(#'+id+')">'+inner+'</g>');}
function finish(ctx){return (ctx.defs?'<defs>'+ctx.defs+'</defs>':'')+ctx.items.sort(cmpZ).map(function(x){return x[2];}).join('');}
function col(ctx,c){
  if(!c) return null;
  if(c.charAt(0)==='#'||c.indexOf('rgb')===0) return c;
  if(c==='ink') return INK; if(c==='paper') return PAPER; if(c==='white') return WHITE;
  return ctx.pal[c]||'#ff00ff';
}
/* THE primitive: one data shape -> marker fill + boiling ink ribbon */
function drawShape(ctx,sh,T,z){
  /* a ready drawing (the club badge): SVG markup in a 100 box, laid in the square box [cx, cy, size] of this frame */
  if(sh.k==='svg'){
    var b=sh.box,M=sh.flip?chain(T,tr(b[0]+b[2]/2,b[1]-b[2]/2),scl(-b[2]/100,b[2]/100)):chain(T,tr(b[0]-b[2]/2,b[1]-b[2]/2),scl(b[2]/100));
    if(ctx.bb) [[0,0],[100,0],[0,100],[100,100]].forEach(function(p){var q=ap(M,p);if(q[0]<ctx.bb[0])ctx.bb[0]=q[0];if(q[1]<ctx.bb[1])ctx.bb[1]=q[1];if(q[0]>ctx.bb[2])ctx.bb[2]=q[0];if(q[1]>ctx.bb[3])ctx.bb[3]=q[1];});
    push(ctx,z,'<g transform="matrix('+M.map(function(v){return Math.round(v*1e4)/1e4;}).join(' ')+')">'+sh.svg+'</g>');
    return;
  }
  var key=ctx.n++;
  var sr=mulberry(hash2(ctx.seed,key*977+13));
  var fr=mulberry(hash2(ctx.seed^Math.imul(ctx.frame+1,0x9E3779B1),key*31+7));
  var sc=tsc(T), cs=ctrl(sh,sr), closed=cs[1];
  var P=cs[0].map(function(p){return ap(T,p);});
  if(ctx.bb) for(var bi=0;bi<P.length;bi++){var q=P[bi];if(q[0]<ctx.bb[0])ctx.bb[0]=q[0];if(q[1]<ctx.bb[1])ctx.bb[1]=q[1];if(q[0]>ctx.bb[2])ctx.bb[2]=q[0];if(q[1]>ctx.bb[3])ctx.bb[3]=q[1];}
  var ssc=Math.pow(clamp(sc,.15,2),.5);
  var amp=ctx.amp*(sh.ja==null?1:sh.ja)*ssc;
  var op=sh.op!=null?' opacity="'+sh.op+'"':'';
  var fd=null, fc=(sh.fill&&sh.fill!=='none')?col(ctx,sh.fill):null;
  var oa=sr()*TAU, om=sh.noOff?0:ctx.miss*ssc*(.6+sr()*.6);
  if(fc&&closed){
    var Q=P.map(function(p){return [p[0]+(fr()-.5)*2.4*amp+Math.cos(oa)*om,p[1]+(fr()-.5)*2.4*amp+Math.sin(oa)*om];});
    fd='M'+cr(Q,true).map(fp).join('L')+'Z';
    push(ctx,z,'<path d="'+fd+'" fill="'+fc+'"'+op+'/>');
  }
  var w=sh.w==null?ctx.lw:sh.w;
  if(w>0){
    var lw=Math.max(.6,w*Math.pow(clamp(sc,.15,2),.65)*ctx.wMul);
    var R=P.map(function(p){return [p[0]+(fr()-.5)*2*amp,p[1]+(fr()-.5)*2*amp];});
    if(closed){
      var n=R.length, st=Math.floor(sr()*n), L=[];
      for(var i=0;i<=n;i++) L.push(R[(st+i)%n]);
      var a=R[st], b=R[(st+1)%n], ov=.22+sr()*.3;
      L.push([a[0]+(b[0]-a[0])*ov+(fr()-.5)*2*amp,a[1]+(b[1]-a[1])*ov+(fr()-.5)*2*amp]);
      L[0]=[L[0][0]+(fr()-.5)*3*amp,L[0][1]+(fr()-.5)*3*amp];
      R=L;
    }
    push(ctx,z+1e-4,'<path d="'+ribbon(cr(R,false),lw,fr)+'" fill="'+(sh.lc?col(ctx,sh.lc):INK)+'"'+op+'/>');
  }
  return fd;
}
/* ================= helpers for data ================= */
function fitBox(ctx,pad){var b=ctx.bb;return (f1(b[0]-pad))+' '+(f1(b[1]-pad))+' '+(f1(b[2]-b[0]+2*pad))+' '+(f1(b[3]-b[1]+2*pad));}
export { newCtx, drawShape, finish, fitBox };
