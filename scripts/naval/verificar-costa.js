/* Verificador de navegación Aeternalis · independiente de navegador, sin dependencias.
   Reproduce el empaquetado zlib/bitmask de la Carta Náutica; no altera geometrías.
   Ejecución en Node: const qa=require('./verificar-costa.js'); exports.qa... */
'use strict';
function decodeBase64(str){
  const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let acc=0,bits=0,out=[];
  for(const c of str){if(c==='=')break;const v=chars.indexOf(c);if(v<0)continue;acc=(acc<<6)|v;bits+=6;if(bits>=8){bits-=8;out.push((acc>>>bits)&255);acc&=(1<<bits)-1}}
  return new Uint8Array(out);
}
function inflateZlib(u){
  if(u[0]!==120)throw Error('zlib header invalid');
  let index=2,hold=0,hb=0,out=[];
  function get(n){while(hb<n){if(index>=u.length)throw Error('Unexpected EOF');hold|=u[index++]<<hb;hb+=8;}const v=hold&((1<<n)-1);hold>>>=n;hb-=n;return v;}
  function huffman(lens){
    const counts=Array(16).fill(0),maps=Array.from({length:16},()=>new Map());let max=0;
    for(const n of lens)if(n){counts[n]++;max=Math.max(max,n);}
    const next=Array(16).fill(0);let code=0;
    for(let len=1;len<=15;len++){code=(code+counts[len-1])<<1;next[len]=code;}
    for(let sym=0;sym<lens.length;sym++){
      const len=lens[sym];if(!len)continue;
      let c=next[len]++,rev=0;
      for(let b=0;b<len;b++)rev=(rev<<1)|((c>>b)&1);
      maps[len].set(rev,sym);
    }
    return {maps,max};
  }
  function sym(h){
    let c=0;
    for(let n=1;n<=h.max;n++){
      c|=get(1)<<(n-1);
      const v=h.maps[n].get(c);
      if(v!==undefined)return v;
    }
    throw Error('Invalid deflate Huffman sequence');
  }
  const lenBase=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const lenExt=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const dstBase=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  const dstExt=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  let final=false,nBlocks=0;
  while(!final){
    if(++nBlocks>100000)throw Error('Too many deflate blocks');
    final=get(1)===1;const mode=get(2);let lit,dist;
    if(mode===0){
      const offset=hb%8;if(offset)get(offset);
      const len=get(16),neg=get(16);if((len^neg)!==65535)throw Error('Bad stored-block length');
      for(let i=0;i<len;i++)out.push(get(8));
      continue;
    }
    if(mode===1){
      lit=huffman(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));
      dist=huffman(Array(32).fill(5));
    } else if(mode===2){
      const hlit=get(5)+257,hdist=get(5)+1,hclen=get(4)+4;
      const order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],codeLen=Array(19).fill(0);
      for(let i=0;i<hclen;i++)codeLen[order[i]]=get(3);
      const decoder=huffman(codeLen),all=[];
      while(all.length<hlit+hdist){
        const n=sym(decoder);
        if(n<16)all.push(n);
        else if(n===16){
          const rep=get(2)+3,prev=all.at(-1);if(prev===undefined)throw Error('Repeat with empty input');
          for(let j=0;j<rep;j++)all.push(prev);
        } else {
          const rep=n===17?get(3)+3:get(7)+11;
          for(let j=0;j<rep;j++)all.push(0);
        }
      }
      lit=huffman(all.slice(0,hlit));dist=huffman(all.slice(hlit,hlit+hdist));
    } else throw Error('Unsupported deflate block');
    while(true){
      const n=sym(lit);if(n===256)break;
      if(n<256){out.push(n);continue;}
      const idx=n-257;if(idx<0||idx>=lenBase.length)throw Error('Length code outside range');
      const length=lenBase[idx]+get(lenExt[idx]),dSym=sym(dist);
      if(dSym>=dstBase.length)throw Error('Distance code outside range');
      const d=dstBase[dSym]+get(dstExt[dSym]);if(d>out.length)throw Error('Backreference outside buffer');
      for(let j=0;j<length;j++)out.push(out[out.length-d]);
    }
  }
  return new Uint8Array(out);
}
function unpackJSON(record){
  const bytes=inflateZlib(decodeBase64(record.packed));
  let json='';
  for(let i=0;i<bytes.length;i+=8192)json+=String.fromCharCode(...bytes.slice(i,i+8192));
  return JSON.parse(json);
}
function unpackWater(record){
  const bytes=inflateZlib(decodeBase64(record.packed));
  if(bytes.length!==record.stats.rawByteCount)throw Error('Water mask truncated');
  const g=record.grid,R=g.radius,H=Math.sqrt(3)*R;
  const list=[],nodes=new Map();let cell=0,nav=0;
  for(let q=g.qMin;q<=g.qMax;q++){
    const x=1.5*R*q;if(x<g.minX-.02||x>g.maxX+.02)continue;
    const r0=Math.ceil(g.minY/H-q/2),r1=Math.floor(g.maxY/H-q/2);
    for(let r=r0;r<=r1;r++){
      const type=(bytes[cell>>2]>>((cell%4)*2))&3;cell++;
      if(type===1||type===2){
        const n={q,r,type,x:1.5*R*q,y:H*(r+q/2),idx:nav};
        list.push(n);nodes.set(q+','+r,n);nav++;
      }
    }
  }
  if(cell!==record.stats.gridCells||nav!==record.stats.shipCells)throw Error('Sea grid count mismatch');
  const offset=Math.ceil(record.stats.gridCells/4),mask=bytes.subarray(offset);
  for(const n of list){
    let bits=0;
    for(let i=0;i<6;i++){const bit=n.idx*6+i;if(mask[bit>>3]&(1<<(bit%8)))bits|=1<<i;}
    n.mask=bits;
    for(let i=0;i<6;i++)if(bits&(1<<i)){
      const [dq,dr]=record.encoding.navBitOrder[i];
      if(!nodes.has((n.q+dq)+','+(n.r+dr)))throw Error('Water edge points onto land');
    }
  }
  return {list,nodes,grid:g,steps:record.encoding.navBitOrder};
}
function nearestWater(w,position,max=Infinity){
  let hit=null,distance=max;
  for(const n of w.list){
    const d=Math.hypot(n.x-position[0],n.y-position[1]);
    if(d<distance){hit=n;distance=d;}
  }
  return hit?{node:hit,distance}:null;
}
function path(w,start,finish,maxSteps=5000){
  const from=typeof start==="string"?w.nodes.get(start):w.nodes.get(start.q+','+start.r);
  const to=typeof finish==="string"?w.nodes.get(finish):w.nodes.get(finish.q+','+finish.r);
  if(!from||!to)return null;
  const fromKey=from.q+','+from.r,toKey=to.q+','+to.r;
  const queue=[from],prev=new Map([[fromKey,null]]);
  for(let pos=0;pos<queue.length&&pos<maxSteps;pos++){
    const cur=queue[pos],key=cur.q+','+cur.r;if(key===toKey){
      let chain=[],at=key;
      while(at!==null){chain.push(w.nodes.get(at));at=prev.get(at);}
      return chain.reverse();
    }
    for(let i=0;i<6;i++){
      if(!(cur.mask&(1<<i)))continue;
      const [dq,dr]=w.steps[i],nkey=(cur.q+dq)+','+(cur.r+dr);
      if(prev.has(nkey))continue;
      const n=w.nodes.get(nkey);
      if(n){prev.set(nkey,key);queue.push(n);}
    }
  }
  return null;
}
function simplifyPath(cells){
  if(!cells?.length)return [];
  if(cells.length<=2)return cells.map(n=>[+n.x.toFixed(2),+n.y.toFixed(2)]);
  const path=[cells[0]];
  let dq=null,dr=null;
  for(let i=1;i<cells.length;i++){
    const x=cells[i].q-cells[i-1].q,y=cells[i].r-cells[i-1].r;
    if(i>1&&(x!==dq||y!==dr))path.push(cells[i-1]);
    dq=x;dr=y;
  }
  path.push(cells.at(-1));
  return path.map(n=>[+n.x.toFixed(2),+n.y.toFixed(2)]);
}
function nearestTraces(g,coord,num=3){
  const found=[];
  g.edges.forEach((edge,edgeIndex)=>{
    for(let seg=0;seg<edge.p.length-1;seg++){
      const a=edge.p[seg],b=edge.p[seg+1],dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
      if(len<1e-9)continue;
      const t=Math.max(0,Math.min(1,((coord[0]-a[0])*dx+(coord[1]-a[1])*dy)/len));
      const point=[a[0]+t*dx,a[1]+t*dy];
      found.push({edge:edgeIndex,segment:seg,t,
        point:point.map(n=>+n.toFixed(2)),distance:+Math.hypot(point[0]-coord[0],point[1]-coord[1]).toFixed(2)});
    }
  });
  found.sort((a,b)=>a.distance-b.distance);
  return found.slice(0,num);
}
const NavigatorQA={decodeBase64,inflateZlib,unpackJSON,unpackWater,nearestWater,path,simplifyPath,nearestTraces};
if(typeof module!=="undefined"&&module.exports)module.exports=NavigatorQA;
