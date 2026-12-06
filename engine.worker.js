/* ChessPro — Engine Worker */
'use strict';
const KNIGHT_D=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const KING_D=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const ROOK_D=[[-1,0],[1,0],[0,-1],[0,1]];
const BISHOP_D=[[-1,-1],[-1,1],[1,-1],[1,1]];
const PIECE_VAL={p:100,n:320,b:330,r:500,q:900,k:20000};
const MATE=100000;
const ABORT={};
const DIFFICULTY={
  easy:{depth:2,time:250,qDepth:2,random:0.40},
  medium:{depth:4,time:900,qDepth:4,random:0.10},
  hard:{depth:6,time:1700,qDepth:6,random:0.02}
};
const PST={
  p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
  q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]
};

function other(c){return c==='w'?'b':'w';}
function isAttacked(b,r,c,by){
  const pr=by==='w'?r+1:r-1;
  if(pr>=0&&pr<8)for(const dc of[-1,1]){const cc=c+dc;if(cc>=0&&cc<8){const p=b[pr][cc];if(p&&p.c===by&&p.t==='p')return true;}}
  for(const[dr,dc]of KNIGHT_D){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const p=b[rr][cc];if(p&&p.c===by&&p.t==='n')return true;}
  for(const[dr,dc]of KING_D){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const p=b[rr][cc];if(p&&p.c===by&&p.t==='k')return true;}
  for(const[dr,dc]of ROOK_D){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr][cc];if(p){if(p.c===by&&(p.t==='r'||p.t==='q'))return true;break;}rr+=dr;cc+=dc;}}
  for(const[dr,dc]of BISHOP_D){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr][cc];if(p){if(p.c===by&&(p.t==='b'||p.t==='q'))return true;break;}rr+=dr;cc+=dc;}}
  return false;
}
function findKing(b,color){for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=b[r][c];if(p&&p.t==='k'&&p.c===color)return[r,c];}return null;}
function inCheck(b,color){const k=findKing(b,color);return k?isAttacked(b,k[0],k[1],other(color)):false;}

function pseudoMovesFrom(b,cast,ep,r,c){
  const p=b[r][c];if(!p)return[];
  const color=p.c,enemy=other(color);const out=[];
  const push=(rr,cc,extra)=>out.push(Object.assign({r,c,rr,cc},extra||{}));
  if(p.t==='p'){
    const dir=color==='w'?-1:1;const startRow=color==='w'?6:1;const promoRow=color==='w'?0:7;
    const one=r+dir;
    if(one>=0&&one<8&&!b[one][c]){
      if(one===promoRow){for(const q of['q','r','b','n'])push(one,c,{promo:q});}
      else{push(one,c);const two=r+2*dir;if(r===startRow&&!b[two][c])push(two,c);}
    }
    for(const dc of[-1,1]){const rr=r+dir,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const q=b[rr][cc];
      if(q&&q.c===enemy){if(rr===promoRow){for(const pr of['q','r','b','n'])push(rr,cc,{promo:pr});}else push(rr,cc);}
      else if(!q&&ep&&ep[0]===rr&&ep[1]===cc){push(rr,cc,{epCapture:true});}}
    return out;
  }
  if(p.t==='n'){for(const[dr,dc]of KNIGHT_D){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const q=b[rr][cc];if(!q||q.c===enemy)push(rr,cc);}return out;}
  const slides=p.t==='b'?BISHOP_D:p.t==='r'?ROOK_D:p.t==='q'?ROOK_D.concat(BISHOP_D):null;
  if(slides){for(const[dr,dc]of slides){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const q=b[rr][cc];if(q){if(q.c===enemy)push(rr,cc);break;}push(rr,cc);rr+=dr;cc+=dc;}}return out;}
  if(p.t==='k'){
    for(const[dr,dc]of KING_D){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const q=b[rr][cc];if(!q||q.c===enemy)push(rr,cc);}
    const home=color==='w'?7:0;
    if(r===home&&c===4&&!isAttacked(b,r,c,enemy)){
      const kR=color==='w'?cast.wK:cast.bK;const qR=color==='w'?cast.wQ:cast.bQ;
      const rkK=b[home][7],rkQ=b[home][0];
      if(kR&&rkK&&rkK.t==='r'&&rkK.c===color&&!b[home][5]&&!b[home][6]&&!isAttacked(b,home,5,enemy)&&!isAttacked(b,home,6,enemy))push(home,6,{castle:'K'});
      if(qR&&rkQ&&rkQ.t==='r'&&rkQ.c===color&&!b[home][1]&&!b[home][2]&&!b[home][3]&&!isAttacked(b,home,3,enemy)&&!isAttacked(b,home,2,enemy))push(home,2,{castle:'Q'});
    }
  }
  return out;
}
function applyMove(b,cast,ep,mv){
  const nb=b.map(row=>row.slice());const p=nb[mv.r][mv.c];const nc=Object.assign({},cast);const captured=nb[mv.rr][mv.cc];
  nb[mv.rr][mv.cc]=mv.promo?{t:mv.promo,c:p.c}:p;nb[mv.r][mv.c]=null;
  if(mv.epCapture)nb[mv.r][mv.cc]=null;
  if(mv.castle==='K'){nb[mv.rr][5]=nb[mv.rr][7];nb[mv.rr][7]=null;}
  if(mv.castle==='Q'){nb[mv.rr][3]=nb[mv.rr][0];nb[mv.rr][0]=null;}
  let nep=null;
  if(p.t==='p'&&Math.abs(mv.rr-mv.r)===2)nep=[(mv.r+mv.rr)/2,mv.c];
  if(p.t==='k'){if(p.c==='w'){nc.wK=nc.wQ=false;}else{nc.bK=nc.bQ=false;}}
  if(p.t==='r'){
    if(p.c==='w'){if(mv.r===7&&mv.c===0)nc.wQ=false;if(mv.r===7&&mv.c===7)nc.wK=false;}
    else{if(mv.r===0&&mv.c===0)nc.bQ=false;if(mv.r===0&&mv.c===7)nc.bK=false;}
  }
  if(captured&&captured.t==='r'){
    if(captured.c==='w'){if(mv.rr===7&&mv.cc===0)nc.wQ=false;if(mv.rr===7&&mv.cc===7)nc.wK=false;}
    else{if(mv.rr===0&&mv.cc===0)nc.bQ=false;if(mv.rr===0&&mv.cc===7)nc.bK=false;}
  }
  return {board:nb,castling:nc,ep:nep};
}
function allLegalMoves(b,cast,ep,color,capturesOnly){
  const res=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=b[r][c];if(!p||p.c!==color)continue;
    for(const mv of pseudoMovesFrom(b,cast,ep,r,c)){
      if(capturesOnly&&!b[mv.rr][mv.cc]&&!mv.epCapture&&!mv.promo)continue;
      const ns=applyMove(b,cast,ep,mv);
      if(!inCheck(ns.board,color))res.push(mv);
    }
  }
  return res;
}
function evalBoard(b){
  let score=0,wB=0,bB=0;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=b[r][c];if(!p)continue;
    const idx=p.c==='w'?r*8+c:(7-r)*8+c;
    score+=(p.c==='w'?1:-1)*(PIECE_VAL[p.t]+(PST[p.t]?PST[p.t][idx]:0));
    if(p.t==='b'){if(p.c==='w')wB++;else bB++;}
  }
  if(wB>=2)score+=30;
  if(bB>=2)score-=30;
  return score;
}
let deadline=0;
function orderMoves(b,moves){
  for(const m of moves){
    const cap=b[m.rr][m.cc];
    m._s=cap?10*PIECE_VAL[cap.t]-PIECE_VAL[b[m.r][m.c].t]:0;
    if(m.promo)m._s+=800;
    if(m.epCapture)m._s+=100;
  }
  moves.sort((x,y)=>y._s-x._s);
}
function quiesce(b,cast,ep,color,alpha,beta,ply,qdepth){
  if((ply&3)===0&&performance.now()>deadline)throw ABORT;
  const inChk=inCheck(b,color);
  if(!inChk){
    const stand=color==='w'?evalBoard(b):-evalBoard(b);
    if(stand>=beta)return beta;
    if(stand>alpha)alpha=stand;
    if(qdepth<=0)return alpha;
  }
  const moves=allLegalMoves(b,cast,ep,color,!inChk);
  if(moves.length===0)return inChk?-MATE+ply:alpha;
  orderMoves(b,moves);
  for(const mv of moves){
    const ns=applyMove(b,cast,ep,mv);
    const v=-quiesce(ns.board,ns.castling,ns.ep,other(color),-beta,-alpha,ply+1,qdepth-1);
    if(v>=beta)return beta;
    if(v>alpha)alpha=v;
  }
  return alpha;
}
function negamax(b,cast,ep,color,depth,alpha,beta,ply,qDepth){
  if((ply&3)===0&&performance.now()>deadline)throw ABORT;
  if(depth<=0)return quiesce(b,cast,ep,color,alpha,beta,ply,qDepth);
  const moves=allLegalMoves(b,cast,ep,color);
  if(!moves.length)return inCheck(b,color)?-MATE+ply:0;
  orderMoves(b,moves);
  let best=-Infinity;
  for(const mv of moves){
    const ns=applyMove(b,cast,ep,mv);
    const v=-negamax(ns.board,ns.castling,ns.ep,other(color),depth-1,-beta,-alpha,ply+1,qDepth);
    if(v>best)best=v;
    if(v>alpha)alpha=v;
    if(alpha>=beta)break;
  }
  return best;
}
function findBestMove(b,cast,ep,color,opts){
  const timeLimit=opts.time;
  const maxDepth=opts.depth;
  const qDepth=opts.qDepth;
  const random=opts.noRandom?0:(opts.random||0);
  let moves=allLegalMoves(b,cast,ep,color);
  if(!moves.length)return null;
  if(Math.random()<random&&moves.length>1)return moves[Math.floor(Math.random()*moves.length)];
  orderMoves(b,moves);
  let best=moves[0];
  deadline=performance.now()+timeLimit;
  for(let d=1;d<=maxDepth;d++){
    try{
      let bestScore=-Infinity,bestList=[];
      for(const mv of moves){
        const ns=applyMove(b,cast,ep,mv);
        const v=-negamax(ns.board,ns.castling,ns.ep,other(color),d-1,-Infinity,Infinity,1,qDepth);
        if(v>bestScore){bestScore=v;bestList=[mv];}
        else if(v===bestScore)bestList.push(mv);
      }
      best=bestList[Math.floor(Math.random()*bestList.length)];
      const i=moves.indexOf(best);
      if(i>0){moves.splice(i,1);moves.unshift(best);}
      if(bestScore>MATE-100)break;
    }catch(e){if(e!==ABORT)throw e;break;}
  }
  return best;
}

self.onmessage=function(e){
  try{
    const d=e.data;
    const cfg=DIFFICULTY[d.difficulty]||DIFFICULTY.medium;
    const opts=Object.assign({},cfg,d.opts||{});
    const mv=findBestMove(d.board,d.castling,d.ep,d.turn,opts);
    self.postMessage({id:d.id,mv:mv});
  }catch(err){
    self.postMessage({id:e.data&&e.data.id,mv:null,error:String(err)});
  }
};
