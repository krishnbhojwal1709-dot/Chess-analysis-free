/* Stockfish chess: play bots, puzzles, opening trainer, coach and game review. */
{
/* ================= constants ================= */
const V={p:1,n:3,b:3,r:5,q:9,k:0};
const PN={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
const CL={
  brilliant:{n:'Brilliant',s:'!!',c:'#1fb5a0',t:'is brilliant'},
  great:{n:'Great',s:'!',c:'#5c8bb0',t:'is a great move'},
  best:{n:'Best',s:'★',c:'#81b64c',t:'is best'},
  excellent:{n:'Excellent',s:'✓',c:'#96bc4b',t:'is excellent'},
  good:{n:'Good',s:'✓',c:'#8ea888',t:'is good'},
  book:{n:'Book',s:'B',c:'#a88865',t:'is a book move'},
  forced:{n:'Forced',s:'→',c:'#97af8b',t:'is forced'},
  inaccuracy:{n:'Inaccuracy',s:'?!',c:'#e8b931',t:'is an inaccuracy'},
  mistake:{n:'Mistake',s:'?',c:'#e58f2a',t:'is a mistake'},
  miss:{n:'Miss',s:'✕',c:'#ee6b55',t:'is a miss'},
  blunder:{n:'Blunder',s:'??',c:'#ca3431',t:'is a blunder'}
};
const ORDER=['brilliant','great','best','excellent','good','book','inaccuracy','mistake','miss','blunder'];
const BAD=['inaccuracy','mistake','miss','blunder'];
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const SAMPLE='1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8#';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uciOf=m=>m.from+m.to+(m.promotion||'');
const mvObj=u=>({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
const rand=a=>a[Math.floor(Math.random()*a.length)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ================= bots (fictional characters) ================= */
const BOTS=[
  {id:'pip',name:'Pip',lvl:'Beginner',piece:'wp',bg:'#f2c14e',skill:0,depth:1,blunder:.35,book:2,style:'random',
   bio:'Just learned how the pieces move. Leaves things hanging a lot.',
   say:{hi:['Hi! Is the horse the one that jumps?','Hello! I hope I remember how pawns move.'],cap:['Ooh, I got one!','Yay, a piece for me!'],ouch:['Hey, I was using that!','Oops, I didn\'t see that.'],chk:['Check! I think?'],pbl:['Did you mean to do that?'],win:['I won?! Wow!'],lose:['Good game! Teach me that next time.'],draw:['A draw! That counts as a win for me.']}},
  {id:'rosa',name:'Rosa',lvl:'Novice',piece:'wn',bg:'#e26d5a',skill:2,depth:2,blunder:.18,book:4,style:'aggressive',
   bio:'Grabs every piece she can reach. Watch out for her knights.',
   say:{hi:['I love taking pieces. Fair warning!'],cap:['Mine now!','Snack time.'],ouch:['Fine, take it. I\'ll take two back.'],chk:['Check! Run, king!'],pbl:['Thanks for the gift!'],win:['Gobbled up! Good game.'],lose:['You out-grabbed me. Nice!'],draw:['A draw? I wanted more pieces.']}},
  {id:'tariq',name:'Tariq',lvl:'Casual',piece:'wb',bg:'#5c8bb0',skill:5,depth:4,blunder:.10,book:6,style:'solid',
   bio:'Plays simple, solid chess. Castles early and likes safe moves.',
   say:{hi:['Let\'s have a calm, sensible game.'],cap:['A small gain is still a gain.'],ouch:['Hmm, I missed that.'],chk:['Check.'],pbl:['That looked risky.'],win:['Slow and steady. Good game.'],lose:['Well played. I was too careful.'],draw:['A fair result.']}},
  {id:'mei',name:'Mei',lvl:'Club player',piece:'wq',bg:'#b064c9',skill:8,depth:6,blunder:.06,book:10,style:'gambit',
   bio:'Plays a gambit whenever she can. Gives up pawns to attack fast.',
   say:{hi:['Pawns are for sacrificing. Let\'s go!'],cap:['Development beats material!'],ouch:['Investment, not a loss.'],chk:['Check! The attack is coming.'],pbl:['Now my pieces come alive.'],win:['Gambits win games! Good game.'],lose:['You survived my attack. Impressive.'],draw:['A draw from a gambit? I\'ll take it.']}},
  {id:'viktor',name:'Viktor',lvl:'Strong club',piece:'wr',bg:'#c0392b',skill:11,depth:8,blunder:.03,book:12,style:'aggressive',
   bio:'Goes straight for your king. Sacrifices if he smells checkmate.',
   say:{hi:['Your king looks lonely.'],cap:['That piece was in my way.'],ouch:['A small price for the attack.'],chk:['Check. More coming.'],pbl:['I saw that one coming.'],win:['The attack always gets through.'],lose:['You defended well. Respect.'],draw:['Perpetual danger, perpetual draw.']}},
  {id:'asha',name:'Asha',lvl:'Expert',piece:'wk',bg:'#2e8b57',skill:14,depth:10,blunder:.01,book:14,style:'solid',
   bio:'Patient and positional. Squeezes small advantages into wins.',
   say:{hi:['Let\'s see how you handle a long game.'],cap:['Thank you.'],ouch:['Interesting.'],chk:['Check.'],pbl:['That weakens your position.'],win:['Small advantages add up. Good game.'],lose:['Excellent technique. Well played.'],draw:['Balanced to the end.']}},
  {id:'orion',name:'Orion',lvl:'Master',piece:'bn',bg:'#34495e',skill:17,depth:12,blunder:0,book:16,style:'best',
   bio:'Calculates deeply and rarely makes mistakes.',
   say:{hi:['Good luck. You will need some.'],cap:['As calculated.'],ouch:['Noted.'],chk:['Check.'],pbl:['An error.'],win:['A logical result.'],lose:['You beat me. That is rare.'],draw:['A precise draw.']}},
  {id:'max',name:'Stockfish Max',lvl:'Maximum',piece:'bq',bg:'#1c1b19',skill:20,depth:15,blunder:0,book:20,style:'best',
   bio:'Full-strength Stockfish on your device. No mercy.',
   say:{hi:['Engine ready.'],cap:['+1'],ouch:['Evaluation unchanged.'],chk:['Check.'],pbl:['Evaluation: winning.'],win:['Checkmate. 1-0.'],lose:['Unexpected.'],draw:['Draw.']}}
];
const botById=id=>BOTS.find(b=>b.id===id)||BOTS[2];

/* ================= opening courses (curated popular openings) ================= */
const COURSES=[
  {n:'Italian Game',p:['Italian Game'],s:'w',d:'Bring the bishop to c4 aiming at f7, then build up in the centre. A classic first opening for White.'},
  {n:'Ruy Lopez',p:['Ruy Lopez'],s:'w',d:'Pin pressure on the knight defending e5. One of the oldest and deepest openings.'},
  {n:'Scotch Game',p:['Scotch Game'],s:'w',d:'Strike in the centre at once with d4 and open lines quickly.'},
  {n:'Vienna Game',p:['Vienna Game'],s:'w',d:'Develop the queen\'s knight first and keep f4 in reserve for an attack.'},
  {n:'King\'s Gambit',p:['King\'s Gambit'],s:'w',d:'Offer the f-pawn to tear open the centre. Sharp and romantic.'},
  {n:'Evans Gambit',p:['Italian Game: Evans Gambit'],s:'w',d:'Give a pawn on b4 to win time for a fast attack in the Italian.'},
  {n:'Queen\'s Gambit',p:['Queen\'s Gambit'],s:'w',d:'Offer the c-pawn to pull Black\'s d-pawn away from the centre.'},
  {n:'London System',p:['Queen\'s Pawn Game: London System','London System'],s:'w',d:'Set up d4, Bf4, e3 and c3 against almost anything. Easy to learn.'},
  {n:'English Opening',p:['English Opening'],s:'w',d:'Start with c4 and control d5 from the side. Flexible and positional.'},
  {n:'Catalan',p:['Catalan Opening'],s:'w',d:'Combine d4 and c4 with a bishop on g2 that pressures the long diagonal.'},
  {n:'Sicilian Defense',p:['Sicilian Defense'],s:'b',d:'Answer 1. e4 with c5 for an unbalanced fight. The most popular reply to e4.'},
  {n:'French Defense',p:['French Defense'],s:'b',d:'Build a solid wall with e6 and d5, then hit back at White\'s centre.'},
  {n:'Caro-Kann Defense',p:['Caro-Kann Defense'],s:'b',d:'Support d5 with c6 for a sturdy position without blocking your light-squared bishop.'},
  {n:'Scandinavian Defense',p:['Scandinavian Defense'],s:'b',d:'Challenge e4 right away with d5. Simple and direct.'},
  {n:'Pirc Defense',p:['Pirc Defense'],s:'b',d:'Let White build a centre, then attack it with pieces.'},
  {n:'Alekhine Defense',p:['Alekhine Defense'],s:'b',d:'Tempt White\'s pawns forward with Nf6, then attack them.'},
  {n:'Petrov\'s Defense',p:['Russian Game','Petrov\'s Defense'],s:'b',d:'Mirror White with Nf6 and counter-attack e4. Very solid.'},
  {n:'Slav Defense',p:['Slav Defense'],s:'b',d:'Defend d5 with c6 against the Queen\'s Gambit.'},
  {n:'Queen\'s Gambit Declined',p:['Queen\'s Gambit Declined'],s:'b',d:'Hold the centre with e6 and develop calmly.'},
  {n:'King\'s Indian Defense',p:['King\'s Indian Defense'],s:'b',d:'Fianchetto, castle, then strike with e5 or c5. A fighting defence.'},
  {n:'Nimzo-Indian Defense',p:['Nimzo-Indian Defense'],s:'b',d:'Pin the knight with Bb4 to fight for e4.'},
  {n:'Grünfeld Defense',p:['Grünfeld Defense'],s:'b',d:'Let White take the centre, then attack it with pieces and pawns.'},
  {n:'Dutch Defense',p:['Dutch Defense'],s:'b',d:'Play f5 against d4 to fight for e4 and attack on the kingside.'},
  {n:'Benoni Defense',p:['Benoni Defense'],s:'b',d:'Play c5 against d4 for a sharp, unbalanced pawn structure.'}
];

/* ================= profile & persistence ================= */
const DEF_PROFILE={prate:800,pstreak:0,pbest:0,psolved:{},phist:[],learned:{},games:{w:0,d:0,l:0},last:null,bot:'tariq',colorPref:'w',coach:true,evalbar:false,daily:null};
let P=Object.assign({},DEF_PROFILE);
try{Object.assign(P,JSON.parse(localStorage.getItem('sfprofile')||'{}'))}catch(_){}
const saveP=()=>{try{localStorage.setItem('sfprofile',JSON.stringify(P))}catch(_){}};

/* ================= state ================= */
let game=new Chess();
let moves=[],fens=[START],cls=[],viewIdx=0;
let tab='home',mode='cpu',color='w',depth=12,flipped=false,hint=false,hdr={};
let sel=null,drag=null,thinking=false,gen=0,engineOk=true,engineReady=false;
let BOT=botById(P.bot);
const an={},pending={},termCache={};
const TS={}; // per-tab boards
let G={active:false,over:false,result:null,resigned:false,ack:-1,hintMove:null,recorded:false}; // play state
let PZ=null; // puzzle state
let TR=null; // trainer state
let flash=null; // {sq,until}
let hintSq=null;

/* ================= engine ================= */
const LOCAL=/^(appassets\.androidplatform\.net|localhost|127\.0\.0\.1)$/.test(location.hostname);
function makeEngine(){
  const eng={cb:null,q:Promise.resolve()};
  try{
    if(LOCAL)eng.w=new Worker('stockfish.js');
    else{const src='https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.asm.js';eng.w=new Worker(URL.createObjectURL(new Blob(['importScripts("'+src+'")'],{type:'text/javascript'})))}
  }catch(e){engineOk=false;return eng}
  eng.w.onmessage=e=>{const d=typeof e.data==='string'?e.data:'';if(eng.cb)eng.cb(d)};
  eng.w.onerror=()=>{engineOk=false;setStatus('Stockfish could not start here.')};
  return eng;
}
function cmd(eng,list,done){
  const p=eng.q.then(()=>new Promise(res=>{
    if(!eng.w)return res([]);
    const acc=[];eng.cb=l=>{acc.push(l);if(done(l)){eng.cb=null;res(acc)}};
    list.forEach(x=>eng.w.postMessage(x));
  }));
  eng.q=p.catch(()=>{});return p;
}
const AE=makeEngine(),OE=makeEngine();
const ready=Promise.all([
  cmd(AE,['uci'],l=>l==='uciok').then(()=>cmd(AE,['setoption name MultiPV value 2','isready'],l=>l==='readyok')),
  cmd(OE,['uci'],l=>l==='uciok').then(()=>cmd(OE,['isready'],l=>l==='readyok'))
]).then(()=>{engineReady=true;render()});

function parseLines(acc,stm){
  const lines=[];
  for(const l of acc){
    if(!l.startsWith('info')||l.indexOf(' pv ')<0)continue;
    const sc=l.match(/ score (cp|mate) (-?\d+)/);if(!sc)continue;
    const mp=+((l.match(/ multipv (\d+)/)||[0,1])[1]);
    let v=+sc[2];if(stm==='b')v=-v;
    lines[mp-1]={cp:sc[1]==='cp'?v:null,mate:sc[1]==='mate'?v:null,pv:l.split(' pv ')[1].trim().split(' ')};
  }
  return lines.filter(Boolean);
}
function analyze(fen){
  if(an[fen])return Promise.resolve(an[fen]);
  if(pending[fen])return pending[fen];
  const g=gen,stm=fen.split(' ')[1],d=depth;
  const p=ready.then(()=>g!==gen?null:cmd(AE,['position fen '+fen,'go depth '+d],l=>l.startsWith('bestmove'))).then(acc=>{
    delete pending[fen];
    if(!acc||g!==gen&&!acc.length)return null;
    const r={lines:parseLines(acc,stm)};an[fen]=r;return r;
  });
  pending[fen]=p;return p;
}

/* ================= evaluation ================= */
function termEval(fen){
  if(fen in termCache)return termCache[fen];
  const g=new Chess(fen);let r=null;
  if(g.in_checkmate())r={win:g.turn()==='w'?0:100,mate:0,mated:g.turn()};
  else if(g.in_stalemate()||g.insufficient_material())r={win:50,cp:0};
  return termCache[fen]=r;
}
function wp(e){
  if(!e)return 50;if(e.win!=null)return e.win;
  if(e.mate!=null)return e.mate>0?100:0;
  return 50+50*(2/(1+Math.exp(-0.00368208*e.cp))-1);
}
const evalOf=f=>termEval(f)||(an[f]&&an[f].lines[0])||null;
function evalAt(j,hops=4){
  const t=termEval(fens[j]);if(t)return t;
  const a=an[fens[j]];if(!a||!a.lines[0])return null;
  const m=moves[j];
  if(hops>0&&m&&a.lines[0].pv[0]===uciOf(m)){const n=evalAt(j+1,hops-1);if(n)return n}
  return a.lines[0];
}
function evText(e){
  if(!e)return '';
  if(e.mated)return e.mated==='w'?'0-1':'1-0';
  if(e.win===50&&e.cp===0&&e.pv==null)return '½-½';
  if(e.mate!=null)return (e.mate>0?'M':'-M')+Math.abs(e.mate);
  const v=e.cp/100;return (v>0?'+':'')+v.toFixed(1);
}
const accOf=loss=>Math.max(0,Math.min(100,103.1668100711649*Math.exp(-0.04354415386753951*loss)-3.166924740191411+1));
function uciToSan(fen,u){const g=new Chess(fen);const m=g.move(mvObj(u));return m?m.san:u}
function pvSan(fen,pv,n){const g=new Chess(fen);const out=[];for(const u of pv.slice(0,n)){const m=g.move(mvObj(u));if(!m)break;out.push(m.san)}return out}

/* ================= classification ================= */
function threat(fen){
  const g=new Chess();if(!g.load(fen))return 0;let best=0;
  for(const c of g.moves({verbose:true})){
    if(!c.captured||c.flags.indexOf('e')>=0)continue;
    const v=V[c.captured];if(v<3)continue;
    g.move(c);const def=g.moves({verbose:true}).some(r=>r.to===c.to);g.undo();
    const net=def?v-V[c.piece]:v;if(net>best)best=net;
  }
  return best;
}
function flipSide(fen){const f=fen.split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-';return f.join(' ')}
function isSac(fb,fa,m){
  const after=threat(fa);if(after<2)return false;
  const before=threat(flipSide(fb));
  const gained=(m.captured?V[m.captured]:0)+(m.promotion?V[m.promotion]-1:0);
  return after-gained>=2&&after>before;
}
let OP=null;
const pkey=f=>f.split(' ').slice(0,4).join(' ');
function bookDepth(){
  if(!OP||fens[0]!==START)return -1;
  let d=0;while(d<moves.length&&OP.book.has(pkey(fens[d+1])))d++;
  return d;
}
function openingAt(idx){
  if(!OP||fens[0]!==START)return null;
  for(let j=Math.min(idx,fens.length-1);j>0;j--){const k=OP.byKey.get(pkey(fens[j]));if(k!=null)return OP.rows[k]}
  return null;
}
function classify(i,bd){
  const fb=fens[i],fa=fens[i+1],m=moves[i],A0=an[fb],Ea=evalAt(i+1);
  if(!A0||!A0.lines[0]||!Ea)return null;
  const mw=x=>m.color==='w'?x:100-x;
  const best=A0.lines[0],uci=uciOf(m);
  const isBest=best.pv[0]===uci;
  let bestWin=mw(wp(best));
  let played=mw(wp(Ea));if(isBest)bestWin=played;
  const loss=Math.max(0,bestWin-played);
  const r={loss,bestWin,played,best:best.pv[0],acc:accOf(loss),k:null};
  if(new Chess(fb).moves().length===1){r.k='forced';r.acc=100;return r}
  if(bd>=0&&i<bd){r.k='book';return r}
  let k=isBest?'best':loss<=2?'excellent':loss<=5?'good':loss<=10?'inaccuracy':loss<=20?'mistake':'blunder';
  if(loss<=2&&played>=40&&isSac(fb,fa,m))k='brilliant';
  else if((isBest||loss<=1)&&A0.lines[1]){
    const sec=mw(wp(A0.lines[1])),pm=moves[i-1];
    const recap=pm&&pm.captured&&m.captured&&pm.to===m.to;
    if(bestWin-sec>=15&&sec<=75&&played>=35&&!recap)k='great';
  }
  const pk=i>0&&cls[i-1]?cls[i-1].k:null;
  if((pk==='mistake'||pk==='blunder')&&BAD.includes(k)&&bestWin>=60&&played>=30)k='miss';
  r.k=k;return r;
}
function classifyAll(){
  cls=[];const bd=bookDepth();
  for(let i=0;i<moves.length;i++){const c=classify(i,bd);if(!c)break;cls[i]=c}
}

/* ================= coach: explain a move in plain words ================= */
function lineMaterial(fen,pv,side,plies){
  const g=new Chess(fen);let bal=0,lost=null,won=null;
  for(const u of pv.slice(0,plies)){
    const m=g.move(mvObj(u));if(!m)break;
    if(m.captured){const v=V[m.captured];if(m.color===side){bal+=v;if(!won||v>V[won.p])won={p:m.captured,sq:m.to}}else{bal-=v;if(!lost||v>V[lost.p])lost={p:m.captured,sq:m.to}}}
    if(m.promotion){bal+=(m.color===side?1:-1)*(V[m.promotion]-1)}
  }
  return {bal,lost,won};
}
function explain(i){
  const m=moves[i],c=cls[i];if(!m||!c)return '';
  const side=m.color,fb=fens[i],fa=fens[i+1],A0=an[fb],A1=an[fa],out=[];
  const g=new Chess(fa);
  if(g.in_checkmate())return 'Checkmate! The game is over.';
  const bestSan=A0&&A0.lines[0]?uciToSan(fb,A0.lines[0].pv[0]):null;
  const sideMate=l=>l&&l.mate!=null&&(side==='w'?l.mate>0:l.mate<0);
  const oppMate=l=>l&&l.mate!=null&&(side==='w'?l.mate<0:l.mate>0);
  if(BAD.includes(c.k)){
    const reply=A1&&A1.lines[0];
    if(oppMate(reply))out.push(`This lets your opponent force checkmate in ${Math.abs(reply.mate)}, starting with ${uciToSan(fa,reply.pv[0])}.`);
    else if(reply){const L=lineMaterial(fa,reply.pv,side,5);if(L.bal<=-2&&L.lost)out.push(`After ${uciToSan(fa,reply.pv[0])}, you lose your ${PN[L.lost.p]}${L.lost.sq?' on '+L.lost.sq:''}.`)}
    const best=A0&&A0.lines[0];
    if(sideMate(best))out.push(`You had checkmate in ${Math.abs(best.mate)} with ${bestSan}.`);
    else if(best&&best.pv[0]!==uciOf(m)){const L=lineMaterial(fb,best.pv,side,6);
      if(L.bal>=2&&L.won)out.push(`${bestSan} would have won a ${PN[L.won.p]}.`);
      else if(!out.length)out.push(`${bestSan} was stronger. This move gives away about ${Math.max(1,Math.round(c.loss))}% of your winning chances.`);
      else out.push(`${bestSan} was the better move.`)}
    if(c.k==='miss')out.unshift('Your opponent had just made a mistake, and this move doesn\'t punish it.');
    return out.join(' ');
  }
  if(c.k==='brilliant')out.push('A brilliant sacrifice: you give up material, but it works out.');
  else if(c.k==='great')out.push('The only good move here. Every other move was clearly worse.');
  else if(c.k==='forced')out.push('This was the only legal move.');
  else if(c.k==='book'){const o=openingAt(i+1);out.push(o?`A well-known move in the ${o[1]}.`:'A well-known opening move.')}
  if(m.flags.includes('k')||m.flags.includes('q'))out.push('Castling tucks your king away and connects your rooks.');
  else if(m.captured){const L=A1&&A1.lines[0]?lineMaterial(fa,A1.lines[0].pv,side,4):{bal:0};const net=V[m.captured]+L.bal;
    out.push(net>=2?`Wins a ${PN[m.captured]}.`:`Captures a ${PN[m.captured]}${net<=0&&V[m.captured]>=3?', an even trade':''}.`)}
  else if(m.promotion)out.push(`Promotes the pawn to a ${PN[m.promotion]}.`);
  else if(i<20&&(m.piece==='n'||m.piece==='b')&&/[18]/.test(m.from[1]))out.push('Develops a piece toward the centre.');
  else if(i<16&&m.piece==='p'&&/^[de][45]$/.test(m.to))out.push('Claims space in the centre.');
  if(m.san.includes('+')&&!out.length)out.push('Gives check and keeps the initiative.');
  const reply=A1&&A1.lines[0];
  if(sideMate(reply)&&c.k!=='forced')out.push(`You now have checkmate in ${Math.abs(reply.mate)}.`);
  if(!out.length)out.push(c.k==='best'?'The engine\'s top choice.':c.k==='excellent'?'Nearly as good as the best move.':'A reasonable move that keeps the balance.');
  return out.slice(0,2).join(' ');
}

/* ================= analysis loop (play and review only) ================= */
let running=false;
async function runAnalysis(){
  if(running||!engineOk||(mode!=='cpu'&&mode!=='pvp'))return;running=true;const g=gen;
  try{
    for(let i=0;i<fens.length;i++){
      if(g!==gen)break;
      const f=fens[i];
      if(!termEval(f)&&!an[f]){await analyze(f);if(g!==gen)break;classifyAll();render();afterClassify()}
    }
    classifyAll();render();afterClassify();
  }finally{running=false}
  if((mode==='cpu'||mode==='pvp')&&(g!==gen||fens.some(f=>!termEval(f)&&!an[f])))setTimeout(runAnalysis,30);
}

/* ================= board state helpers ================= */
function resetTo(startFen,list){
  gen++;for(const k in pending)delete pending[k];
  game=new Chess(startFen);moves=[];fens=[game.fen()];cls=[];
  for(const mv of list||[]){const r=game.move(mv);if(!r)break;moves.push(r);fens.push(game.fen())}
  viewIdx=moves.length;sel=null;thinking=false;
}
function pushMove(mv){ // plays a move without any mode hooks
  if(viewIdx<moves.length){while(game.history().length>viewIdx)game.undo();moves=moves.slice(0,viewIdx);fens=fens.slice(0,viewIdx+1);cls=cls.slice(0,viewIdx)}
  const r=game.move(mv);if(!r)return null;
  moves.push(r);fens.push(game.fen());viewIdx=moves.length;sel=null;
  return r;
}
function applyMove(mv){
  const r=pushMove(mv);if(!r)return false;
  render();runAnalysis();
  if(mode==='cpu')afterPlayMove(r);
  return true;
}
function showToast(t,ms=900){const b=$('toastbox');b.innerHTML=`<div class="toast">${esc(t)}</div>`;setTimeout(()=>{if(b.textContent===t)b.innerHTML=''},ms)}
function flashSq(sq){flash={sq,until:Date.now()+700};renderBoard();setTimeout(()=>{flash=null;renderBoard()},720)}

/* ================= PLAY vs bots ================= */
function botSay(kind){
  const a=BOT.say[kind];if(!a||mode!=='cpu')return;
  const b=$('bubble');b.hidden=false;b.innerHTML=`<b>${esc(BOT.name)}:</b> ${esc(rand(a))}`;
  clearTimeout(botSay.t);botSay.t=setTimeout(()=>{b.hidden=true},4500);
}
function startGame(){
  const pref=P.colorPref;color=pref==='r'?(Math.random()<.5?'w':'b'):pref;
  mode='cpu';resetTo(START,[]);flipped=color==='b';
  G={active:true,over:false,result:null,resigned:false,ack:-1,hintMove:null,recorded:false,bot:BOT.id,color};
  showPlayUI();render();botSay('hi');runAnalysis();maybeCpu();
}
function showPlayUI(){
  const inG=mode==='cpu'&&G.active;
  $('setup').hidden=inG;$('ingame').hidden=!inG||G.over;$('overcard').hidden=!G.over;
  document.body.classList.toggle('ingame',inG&&!G.over);
}
function gameOverCheck(){
  if(!G.active||G.over)return;
  let res=null,why='';
  if(G.resigned){res=color==='w'?'0-1':'1-0';why='You resigned.'}
  else if(game.in_checkmate()){res=game.turn()==='w'?'0-1':'1-0';why='Checkmate.'}
  else if(game.in_stalemate()){res='1/2';why='Stalemate.'}
  else if(game.in_threefold_repetition()){res='1/2';why='Threefold repetition.'}
  else if(game.insufficient_material()){res='1/2';why='Insufficient material.'}
  else if(game.in_draw()){res='1/2';why='50-move rule.'}
  if(!res)return;
  G.over=true;G.result=res;
  const won=(res==='1-0'&&color==='w')||(res==='0-1'&&color==='b'),drawn=res==='1/2';
  if(!G.recorded){G.recorded=true;P.games[drawn?'d':won?'w':'l']++;P.last={bot:BOT.name,res:drawn?'draw':won?'win':'loss',when:Date.now()};saveP()}
  $('overtitle').textContent=drawn?'Draw':won?'You won!':`${BOT.name} won`;
  $('overtext').textContent=why+' '+(drawn?'':won?'Well played.':'Review the game to see what happened.');
  botSay(drawn?'draw':won?'lose':'win');
  showPlayUI();
}
function afterPlayMove(r){
  gameOverCheck();
  if(r.color!==color){ // bot moved
    if(r.captured&&V[r.captured]>=3)botSay('cap');else if(r.san.includes('+'))botSay('chk');
  }else{
    if(r.captured&&V[r.captured]>=3&&Math.random()<.6)botSay('ouch');
    G.hintMove=null;
  }
  maybeCpu();
}
function afterClassify(){
  if(mode!=='cpu'||!G.active||G.over)return;
  const i=moves.length-1;
  if(i>=0&&moves[i].color===color&&cls[i]&&cls[i].k==='blunder'&&G.saidBl!==i){G.saidBl=i;botSay('pbl')}
  maybeCpu();
}
function coachHold(){ // true if the bot should wait for the coach
  if(!P.coach||!G.active||G.over)return false;
  const i=moves.length-1;if(i<0||moves[i].color!==color||i<(G.fromPly||0))return false;
  if(!cls[i])return true; // still checking the move
  if(['mistake','blunder','miss'].includes(cls[i].k)&&G.ack!==i)return true;
  return false;
}
function bookChoices(fen,gambit){
  if(!OP)return [];
  const g=new Chess(fen),out=[];
  for(const m of g.moves({verbose:true})){g.move(m);const k=pkey(g.fen());if(OP.book.has(k)){const row=OP.byKey.get(k);out.push({m,named:row!=null?OP.rows[row][1]:'',w:Math.pow(OP.pop.get(k)||1,1.6)})}g.undo()}
  if(gambit){const gs=out.filter(x=>/Gambit/.test(x.named));if(gs.length)return gs}
  return out;
}
async function chooseBotMove(fen){
  const g=new Chess(fen),legal=g.moves({verbose:true});
  if(!legal.length)return null;
  const ply=moves.length;
  if(ply<BOT.book){const bc=bookChoices(fen,BOT.style==='gambit');if(bc.length){let t=bc.reduce((x,y)=>x+y.w,0)*Math.random();for(const c of bc){t-=c.w;if(t<=0)return uciOf(c.m)}return uciOf(bc[0].m)}}
  if(Math.random()<BOT.blunder){
    let pool=legal;
    if(BOT.style==='aggressive'){const cap=legal.filter(m=>m.captured||m.san.includes('+'));if(cap.length&&Math.random()<.7)pool=cap}
    return uciOf(rand(pool));
  }
  const mpv=BOT.style==='best'||BOT.style==='random'?1:3;
  const acc=await cmd(OE,['setoption name Skill Level value '+BOT.skill,'setoption name MultiPV value '+mpv,'position fen '+fen,'go depth '+BOT.depth],l=>l.startsWith('bestmove'));
  const bm=(acc[acc.length-1]||'').split(' ')[1];
  if(mpv>1){
    const L=parseLines(acc,'w').map(l=>({u:l.pv[0],v:l.mate!=null?(l.mate>0?1e5:-1e5):l.cp}));
    const stm=fen.split(' ')[1],sv=x=>stm==='w'?x.v:-x.v;
    if(L.length>1){
      const top=Math.max(...L.map(sv)),near=L.filter(x=>sv(x)>=top-45);
      const kind=u=>{const mm=legal.find(z=>uciOf(z)===u);return mm?{cap:!!mm.captured,chk:mm.san.includes('+'),castle:/[kq]/.test(mm.flags)}:{}};
      if(BOT.style==='aggressive'){const a=near.filter(x=>{const k=kind(x.u);return k.cap||k.chk});if(a.length)return a[0].u}
      if(BOT.style==='solid'){const a=near.filter(x=>{const k=kind(x.u);return k.castle||!k.cap});if(a.length)return a[0].u}
    }
  }
  return bm&&bm!=='(none)'?bm:uciOf(rand(legal));
}
function maybeCpu(){
  if(mode!=='cpu'||!G.active||G.over||game.game_over()||game.turn()===color||viewIdx!==moves.length||thinking)return;
  if(coachHold()){render();return}
  thinking=true;render();
  const fen=game.fen(),g=gen;
  ready.then(()=>sleep(250+Math.random()*450)).then(()=>chooseBotMove(fen)).then(u=>{
    thinking=false;
    if(g!==gen||game.fen()!==fen||mode!=='cpu'){render();return}
    if(!u){render();return}
    viewIdx=moves.length;applyMove(mvObj(u));
  });
}
function takeBack(){
  if(!moves.length||G.over)return;
  thinking=false;gen++;for(const k in pending)delete pending[k];
  const pop=()=>{game.undo();moves.pop();fens.pop();cls.length=Math.min(cls.length,moves.length)};
  pop();while(moves.length&&game.turn()!==color)pop();
  viewIdx=moves.length;sel=null;G.ack=-1;G.hintMove=null;render();runAnalysis();
}

/* ================= board ================= */
const boardEl=$('board');
let vg=new Chess();
function sqName(r,c){return flipped?'hgfedcba'[c]+(r+1):'abcdefgh'[c]+(8-r)}
function sqXY(s){const f=s.charCodeAt(0)-97,rk=+s[1];return flipped?[7-f+.5,rk-1+.5]:[f+.5,8-rk+.5]}
function sqAt(e){
  const b=boardEl.getBoundingClientRect();
  const c=Math.floor((e.clientX-b.left)/b.width*8),r=Math.floor((e.clientY-b.top)/b.height*8);
  if(c<0||c>7||r<0||r>7)return null;return sqName(r,c);
}
function canMove(){
  if(thinking)return false;
  if(mode==='cpu')return G.active&&!G.over&&viewIdx===moves.length&&game.turn()===color&&!game.game_over()&&!coachHold();
  if(mode==='puzzle')return PZ&&PZ.state==='solving'&&!PZ.busy&&viewIdx===moves.length&&game.turn()===PZ.side;
  if(mode==='learn')return TR&&TR.state==='going'&&!TR.busy&&viewIdx===moves.length&&game.turn()===TR.side;
  return !vg.game_over();
}
const targets=s=>vg.moves({square:s,verbose:true}).map(m=>m.to);
function arrow(u,col){
  const [x1,y1]=sqXY(u.slice(0,2)),[x2,y2]=sqXY(u.slice(2,4));
  const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
  const hx=x2-ux*.42,hy=y2-uy*.42,px=-uy,py=ux;
  return `<g opacity=".82" fill="${col}"><line x1="${x1+ux*.15}" y1="${y1+uy*.15}" x2="${hx}" y2="${hy}" stroke="${col}" stroke-width=".18" stroke-linecap="round"/><polygon points="${x2-ux*.05},${y2-uy*.05} ${hx+px*.26},${hy+py*.26} ${hx-px*.26},${hy-py*.26}"/></g>`;
}
function renderBoard(){
  vg=new Chess(fens[viewIdx]);
  const bd=vg.board(),lm=viewIdx>0?moves[viewIdx-1]:null;
  const showCls=mode==='cpu'||mode==='pvp';
  const c=showCls&&viewIdx>0?cls[viewIdx-1]:null;
  const tg=sel?vg.moves({square:sel,verbose:true}):[];
  let kingSq=null;
  if(vg.in_check())for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=bd[r][f];if(p&&p.type==='k'&&p.color===vg.turn())kingSq='abcdefgh'[f]+(8-r)}
  let h='';
  for(let r=0;r<8;r++)for(let cc=0;cc<8;cc++){
    const s=sqName(r,cc),f=s.charCodeAt(0)-97,rk=+s[1],p=bd[8-rk][f];
    const cl=['sq',(f+rk)%2?'l':'d'];
    if(lm&&(s===lm.from||s===lm.to))cl.push('last');
    if(s===sel)cl.push('sel');
    if(s===hintSq)cl.push('hintsq');
    if(flash&&flash.sq===s)cl.push('wrong');
    if(s===kingSq)cl.push('check');
    const t=tg.find(m=>m.to===s);if(t)cl.push(p?'cap':'dot');
    let inner=p?`<div class="pc ${p.color}${p.type}"></div>`:'';
    if(cc===0)inner+=`<span class="co r">${rk}</span>`;
    if(r===7)inner+=`<span class="co f">${s[0]}</span>`;
    if(lm&&c&&s===lm.to)inner+=`<span class="badge" style="background:${CL[c.k].c}">${CL[c.k].s}</span>`;
    if(lm&&s===lm.to&&mode==='puzzle'&&PZ&&PZ.mark&&PZ.mark.ply===viewIdx)inner+=`<span class="badge" style="background:${PZ.mark.c}">${PZ.mark.s}</span>`;
    h+=`<div class="${cl.join(' ')}" data-sq="${s}">${inner}</div>`;
  }
  boardEl.innerHTML=h;
  let a='';
  if(c&&BAD.includes(c.k)&&(mode==='pvp'||(mode==='cpu'&&G.over)||(mode==='cpu'&&P.coach)))a+=arrow(c.best,'#4f9d3a');
  const cur=an[fens[viewIdx]];
  if(mode==='pvp'&&hint&&cur&&cur.lines[0])a+=arrow(cur.lines[0].pv[0],'#3b78c4');
  if(mode==='cpu'&&G.hintMove&&viewIdx===moves.length)a+=arrow(G.hintMove,'#3b78c4');
  if(mode==='learn'&&TR&&TR.arrow)a+=arrow(TR.arrow,'#3b78c4');
  if(mode==='puzzle'&&PZ&&PZ.arrow)a+=arrow(PZ.arrow,'#3b78c4');
  $('arrows').innerHTML=a;
}

/* ================= panels ================= */
function badgeHtml(k){return `<i style="background:${CL[k].c}">${CL[k].s}</i>`}
function setStatus(t){$('status').textContent=t}
function renderEval(){
  const show=mode==='pvp'||(mode==='cpu'&&(P.evalbar||G.over));
  $('evalbar').classList.toggle('off',!show);
  const e=evalOf(fens[viewIdx]);
  const w=wp(e);
  $('evalfill').style.height=(e?w:50)+'%';
  $('evalbar').classList.toggle('flip',flipped);
  const txt=e?evText(e).replace(/^\+/,''):'';
  const whiteAhead=w>=50,topWhite=flipped;
  $('evtop').textContent=(whiteAhead===topWhite)?txt.replace(/^-/,''):'';
  $('evbot').textContent=(whiteAhead!==topWhite)?txt.replace(/^-/,''):'';
  $('evtop').style.color=topWhite?'#403d39':'#f4f3ef';
  $('evbot').style.color=topWhite?'#f4f3ef':'#403d39';
}
function avatar(b,size){return `<span class="ava pc ${b.piece}" style="position:static;background-color:${b.bg};${size?'width:'+size+'px;height:'+size+'px':''}"></span>`}
function renderPlayers(){
  const top=flipped?'w':'b',bot=flipped?'b':'w';
  const pn=s=>{const n=hdr[s==='w'?'White':'Black'],el=hdr[s==='w'?'WhiteElo':'BlackElo'];return n?esc(n)+(el?' <small>('+esc(el)+')</small>':''):(s==='w'?'White':'Black')};
  const ga=(mode==='pvp'||(mode==='cpu'&&G.over))?gameAccuracy():{};
  const acc=s=>ga[s]==null?'':'accuracy '+ga[s].toFixed(1);
  const name=s=>{
    if(mode==='cpu')return s===color?`<span class="who"><span class="ava pc ${color}k" style="position:static;background-color:var(--acc)"></span>You</span>`:`<span class="who">${avatar(BOT)}${esc(BOT.name)} <small>${esc(BOT.lvl)}</small></span>`;
    if(mode==='puzzle')return s===(PZ&&PZ.side)?'<span class="who">You</span>':'<span class="who">Opponent</span>';
    if(mode==='learn')return s===(TR&&TR.side)?'<span class="who">You</span>':'<span class="who">Book</span>';
    return `<span class="who">${pn(s)}</span>`;
  };
  $('ptop').innerHTML=`${name(top)}<small>${acc(top)}</small>`;
  $('pbot').innerHTML=`${name(bot)}<small>${acc(bot)}</small>`;
}
function renderVerdict(){
  const i=viewIdx-1,v=$('verdict'),cb=$('coachbox');
  cb.innerHTML='';
  if(i<0){v.innerHTML=`<div class="vt"><b>Starting position</b><div>${mode==='cpu'?(G.active?(color==='w'?'You play White. Make your first move.':`You play Black. ${esc(BOT.name)} moves first.`):'Pick a bot and press Play.'):'Move pieces for either side, or load a game below.'}</div></div>`}
  else{
    const m=moves[i],c=cls[i],num=Math.floor(i/2)+1+(m.color==='w'?'. ':'… ');
    const hideBot=mode==='cpu'&&!G.over&&m.color!==color&&!P.coach;
    if(!c)v.innerHTML=`<div class="vb" style="background:var(--line)">…</div><div class="vt"><b>${num}${m.san}</b><div>${mode==='cpu'&&P.coach&&m.color===color?'Coach is checking your move…':'Stockfish is reviewing this move…'}</div></div>`;
    else{
      const k=CL[c.k];let sub='';
      if(!['best','forced','book'].includes(c.k)&&c.best!==uciOf(m))sub=`Best was <b>${uciToSan(fens[i],c.best)}</b>. `;
      if(mode==='pvp'||G.over||P.evalbar)sub+=`Evaluation ${evText(evalOf(fens[i+1]))}`;
      v.innerHTML=`<div class="vb" style="background:${k.c}">${k.s}</div><div class="vt"><b>${m.san} ${k.t}</b><div>${sub}</div></div>`;
      if((mode==='pvp'||P.coach||G.over)&&!hideBot){
        const text=explain(i);
        let btns='';
        if(mode==='cpu'&&coachHold()&&i===moves.length-1)btns=`<div class="row" style="margin-top:8px"><button class="btn go" id="cTake">Take back</button><button class="btn" id="cOn">Play on</button></div>`;
        if(text)cb.innerHTML=`<div class="coach"><span class="ava pc wn" style="position:static;background-color:#5c8bb0;background-size:80%"></span><div><b>Coach</b><div>${esc(text)}</div>${btns}</div></div>`;
        if(btns){$('cTake').onclick=takeBack;$('cOn').onclick=()=>{G.ack=i;render();maybeCpu()}}
      }
    }
  }
  const cur=an[fens[viewIdx]],t=termEval(fens[viewIdx]);
  let l='';
  if(mode==='pvp'||(mode==='cpu'&&G.over)){
    if(t)l=`<div>${t.mated?'Checkmate.':'Draw.'}</div>`;
    else if(cur)l=cur.lines.map(x=>`<div><span class="ev ${wp(x)>=50?'w':'b'}">${evText(x)}</span><span>${pvSan(fens[viewIdx],x.pv,8).join(' ')}</span></div>`).join('');
    else l=`<div style="color:var(--mute)">${engineOk?'Engine thinking…':'Engine unavailable'}</div>`;
  }
  $('lines').innerHTML=l;$('lines').hidden=!l;
}
function renderOpening(){
  const o=openingAt(viewIdx)||openingAt(moves.length);
  $('opening').innerHTML=o?`<span class="eco">${esc(o[0])}</span><span>${esc(o[1])}</span>`:(moves.length&&OP&&fens[0]===START?'<span style="color:var(--mute);font-weight:500">Out of the opening book</span>':'');
}
function renderMoves(){
  renderOpening();
  if(!moves.length){$('moves').innerHTML='<div class="empty">No moves yet.</div>';return}
  const startBlack=fens[0].split(' ')[1]==='b';
  const cells=moves.map((m,i)=>{const c=cls[i];return `<button class="mv${viewIdx===i+1?' on':''}" data-i="${i+1}">${c?badgeHtml(c.k):'<i class="pend"></i>'}${m.san}</button>`});
  if(startBlack)cells.unshift('<span class="mv">…</span>');
  let h='<table>';const n0=+fens[0].split(' ')[5]||1;
  for(let k=0;k<cells.length;k+=2)h+=`<tr><td class="n">${n0+k/2}.</td><td>${cells[k]}</td><td>${cells[k+1]||''}</td></tr>`;
  $('moves').innerHTML=h+'</table>';
  const on=$('moves').querySelector('.mv.on');
  if(on){const box=$('moves'),r=on.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.top<b.top||r.bottom>b.bottom)box.scrollTop+=r.top-b.top-b.height/2}
}
function gameAccuracy(){
  const n=cls.length,res={w:null,b:null};
  if(!n||cls.some(c=>!c))return res;
  const wins=cls.map((c,i)=>moves[i].color==='w'?c.bestWin:100-c.bestWin);
  const lc=cls[n-1];wins.push(moves[n-1].color==='w'?lc.played:100-lc.played);
  const ws=Math.max(2,Math.min(8,Math.floor(n/10)));
  const wins2=wins.length>=ws?wins:wins.concat(Array(ws-wins.length).fill(wins[wins.length-1]));
  const windows=[];
  for(let k=0;k<ws-2;k++)windows.push(wins2.slice(0,ws));
  for(let k=0;k+ws<=wins2.length;k++)windows.push(wins2.slice(k,k+ws));
  const sd=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)};
  for(const side of ['w','b']){
    let sw=0,sa=0,inv=0,cnt=0;
    cls.forEach((c,i)=>{
      if(moves[i].color!==side)return;
      const w=Math.max(0.5,Math.min(12,sd(windows[Math.min(i,windows.length-1)])));
      sw+=w;sa+=c.acc*w;inv+=1/Math.max(c.acc,1);cnt++;
    });
    if(cnt)res[side]=(sa/sw+cnt/inv)/2;
  }
  return res;
}
const TIERS=[[90,'Excellent','#1fa37a'],[80,'Strong','#81b64c'],[70,'Solid','#c3a32a'],[55,'Shaky','#e58f2a'],[0,'Rough','#ca3431']];
function drawGraph(){
  const svg=$('graph');if(!svg||tab!=='review')return;
  const W=svg.clientWidth||300,H=96,n=moves.length;
  if(!n){svg.innerHTML='';return}
  const pts=fens.map(f=>{const e=evalOf(f);return e?wp(e):null});
  pts[0]=pts[0]??50;
  for(let j=1;j<pts.length;j++)if(pts[j]==null)pts[j]=pts[j-1];
  const x=j=>j/n*W,y=v=>H-v/100*H;
  const d=`M0 ${H} `+pts.map((v,j)=>`L${x(j).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')+` L${W} ${H} Z`;
  let dots='';
  cls.forEach((c,i)=>{if(!c||!['brilliant','great','mistake','miss','blunder'].includes(c.k))return;dots+=`<circle cx="${x(i+1).toFixed(1)}" cy="${y(pts[i+1]).toFixed(1)}" r="4" fill="${CL[c.k].c}" stroke="#fff" stroke-width="1.5"/>`});
  svg.innerHTML=`<rect width="${W}" height="${H}" fill="#403d39"/><path d="${d}" fill="#f4f3ef"/><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#8a867d" stroke-width="1" stroke-dasharray="3 3"/><line x1="${x(viewIdx).toFixed(1)}" x2="${x(viewIdx).toFixed(1)}" y1="0" y2="${H}" stroke="#81b64c" stroke-width="2"/>${dots}`;
}
function renderSummary(){
  if(tab!=='review')return;
  const ga=gameAccuracy();
  for(const s of ['w','b']){
    const v=ga[s],ring=$('ring'+s),t=TIERS.find(x=>v!=null&&v>=x[0]);
    $('acc'+s).textContent=v==null?'–':v.toFixed(1);
    ring.style.strokeDashoffset=v==null?169.65:(169.65*(1-v/100)).toFixed(2);
    ring.style.stroke=t?t[2]:'transparent';
    $('tier'+s).textContent=t?t[1]:'';$('tier'+s).style.background=t?t[2]:'transparent';
    $('accn'+s).textContent=hdr[s==='w'?'White':'Black']||(s==='w'?'White':'Black');
  }
  drawGraph();
  const cnt=(k,s)=>cls.filter((c,i)=>c&&c.k===k&&moves[i].color===s).length;
  $('counts').innerHTML=ORDER.map(k=>`<tr><td>${cnt(k,'w')}</td><td>${badgeHtml(k)}${CL[k].n}</td><td>${cnt(k,'b')}</td></tr>`).join('');
  const tot=fens.filter(f=>!termEval(f)).length,done=fens.filter(f=>!termEval(f)&&an[f]).length;
  $('progbar').style.width=(tot?done/tot*100:100)+'%';
  $('prognote').textContent=!engineReady?'Starting Stockfish…':done<tot?`Reviewing positions: ${done} of ${tot}`:`All ${moves.length} moves reviewed at depth ${depth}.`;
}
function renderStatus(){
  if(!engineReady&&engineOk&&mode!=='puzzle'&&mode!=='learn')return setStatus('Loading Stockfish…');
  if(mode==='puzzle'){setStatus(PZ?(PZ.state==='solving'?`Find the best move for ${PZ.side==='w'?'White':'Black'}.`:PZ.state==='solved'?'Solved!':'Puzzle over. Try the next one.'):'');return}
  if(mode==='learn'){setStatus(TR?(TR.state==='done'?'Line complete!':`Play the book move for ${TR.side==='w'?'White':'Black'}.`):'Choose an opening to practise.');return}
  if(game.in_checkmate())return setStatus('Checkmate. '+(game.turn()==='w'?'Black':'White')+' wins.');
  if(game.in_stalemate())return setStatus('Stalemate. Draw.');
  if(game.in_threefold_repetition())return setStatus('Draw by threefold repetition.');
  if(game.insufficient_material())return setStatus('Draw by insufficient material.');
  if(game.in_draw())return setStatus('Draw by the 50-move rule.');
  if(mode==='cpu'){
    if(!G.active)return setStatus('Pick a bot and press Play.');
    if(G.over)return setStatus('Game over. Review it or play again.');
    if(thinking)return setStatus(`${BOT.name} is thinking…`);
    if(coachHold())return setStatus(cls[moves.length-1]?'Coach: take back or play on?':'Coach is checking your move…');
    if(viewIdx!==moves.length)return setStatus('Looking at an earlier move. Go to the latest move to keep playing.');
    return setStatus(game.turn()===color?'Your move.':`${BOT.name} to move.`);
  }
  setStatus((vg.turn()==='w'?'White':'Black')+' to move.');
}
let saveT=0;
function render(){
  if(drag)return;
  renderBoard();renderEval();renderPlayers();
  if(mode==='cpu'||mode==='pvp'){renderVerdict();renderMoves();}
  renderSummary();renderStatus();
  if(mode==='puzzle')renderPuzzlePanel();
  if(mode==='learn')renderTrainerPanel();
  $('navbtns').hidden=mode==='learn';
  clearTimeout(saveT);saveT=setTimeout(saveState,300);
}

/* ================= promotion & input ================= */
function pickPromo(col){
  return new Promise(res=>{
    const box=$('promo');
    $('promobtns').innerHTML=['q','r','b','n'].map(p=>`<button class="pc ${col}${p}" style="position:static" data-p="${p}" aria-label="Promote to ${PN[p]}"></button>`).join('');
    box.classList.add('on');
    box.onclick=e=>{const b=e.target.closest('button');box.classList.remove('on');box.onclick=null;res(b?b.dataset.p:null)};
  });
}
async function tryMove(from,to){
  const ms=vg.moves({square:from,verbose:true}).filter(m=>m.to===to);
  if(!ms.length)return;
  let promo;
  if(ms[0].promotion){promo=await pickPromo(ms[0].color);if(!promo){sel=null;render();return}}
  sel=null;hintSq=null;
  const mv={from,to,promotion:promo};
  if(mode==='puzzle')return puzzleMove(mv);
  if(mode==='learn')return learnMove(mv);
  applyMove(mv);
}
boardEl.addEventListener('pointerdown',e=>{
  const s=sqAt(e);if(!s)return;
  if(sel&&targets(sel).includes(s)&&canMove()){tryMove(sel,s);return}
  const p=vg.get(s);
  if(p&&canMove()&&p.color===vg.turn()){
    sel=s;render();
    const el=boardEl.querySelector(`[data-sq="${s}"] .pc`);
    if(el){drag={sq:s,el,x:e.clientX,y:e.clientY,moved:false};el.classList.add('drag');try{boardEl.setPointerCapture(e.pointerId)}catch(_){}}
    e.preventDefault();
  }else if(sel){sel=null;render()}
});
boardEl.addEventListener('pointermove',e=>{
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>4)drag.moved=true;
  drag.el.style.transform=`translate(${dx}px,${dy}px)`;
});
function endDrag(e){
  if(!drag)return;const d=drag;drag=null;
  d.el.classList.remove('drag');d.el.style.transform='';
  if(d.moved){const s=e?sqAt(e):null;if(s&&s!==d.sq&&targets(d.sq).includes(s))tryMove(d.sq,s);else render()}
}
boardEl.addEventListener('pointerup',endDrag);
boardEl.addEventListener('pointercancel',()=>endDrag(null));
const go=i=>{viewIdx=Math.max(0,Math.min(moves.length,i));sel=null;render();if(mode==='cpu')maybeCpu()};
$('first').onclick=()=>go(0);$('prev').onclick=()=>go(viewIdx-1);
$('next').onclick=()=>go(viewIdx+1);$('last').onclick=()=>go(moves.length);
document.addEventListener('keydown',e=>{
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(e.key==='ArrowLeft'){go(viewIdx-1);e.preventDefault()}
  if(e.key==='ArrowRight'){go(viewIdx+1);e.preventDefault()}
});
$('moves').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b)go(+b.dataset.i)});
{const g=$('graph');g.addEventListener('click',e=>{const b=g.getBoundingClientRect();if(moves.length)go(Math.round((e.clientX-b.left)/b.width*moves.length))});new ResizeObserver(()=>drawGraph()).observe(g)}

/* ================= tabs ================= */
const MODE_OF={home:null,play:'cpu',review:'pvp',puzzles:'puzzle',learn:'learn'};
function snapBoard(){return {start:fens[0],ms:moves.map(m=>({from:m.from,to:m.to,promotion:m.promotion})),viewIdx,flipped,hdr}}
function loadBoard(s){
  if(!s){resetTo(START,[]);flipped=false;hdr={};return}
  resetTo(s.start||START,s.ms||[]);viewIdx=Math.min(s.viewIdx??moves.length,moves.length);flipped=!!s.flipped;hdr=s.hdr||{};
}
function switchTab(t,keep){
  if(MODE_OF[tab])TS[tab]=snapBoard();
  tab=t;document.body.dataset.tab=t;
  for(const b of $('tabs').children)b.classList.toggle('on',b.dataset.t===t);
  $('bubble').hidden=true;
  if(t==='home'){renderHome();saveState();return}
  mode=MODE_OF[t];
  if(!keep)loadBoard(TS[t]);
  if(t==='play'){showPlayUI();if(G.active&&!G.over){color=G.color||color}}
  if(t==='puzzles'&&!PZ)nextPuzzle();
  if(t==='learn'&&!TR){resetTo(START,[]);flipped=false}
  if(t==='learn'&&TR&&TR.state==='going')setTimeout(autoBook,50);
  render();runAnalysis();if(t==='play')maybeCpu();
  window.scrollTo({top:0});
}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b&&b.dataset.t!==tab)switchTab(b.dataset.t)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)switchTab(b.dataset.go)});

/* ================= PLAY panel wiring ================= */
function renderBots(){
  $('bots').innerHTML=BOTS.map(b=>`<button class="bot${b.id===BOT.id?' on':''}" data-b="${b.id}">${avatar(b,40)}<b>${esc(b.name)}</b><small>${esc(b.lvl)}</small></button>`).join('');
  $('botinfo').innerHTML=`<b>${esc(BOT.name)}</b> · ${esc(BOT.lvl)}<br><span style="color:var(--mute)">${esc(BOT.bio)}</span>`;
  for(const b of $('colorseg').children)b.classList.toggle('on',b.dataset.c===P.colorPref);
  $('coachchk').checked=P.coach;$('evalchk').checked=P.evalbar;
}
$('bots').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b)return;BOT=botById(b.dataset.b);P.bot=BOT.id;saveP();renderBots()});
$('colorseg').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;P.colorPref=b.dataset.c;saveP();renderBots()});
$('coachchk').onchange=e=>{P.coach=e.target.checked;saveP();render();maybeCpu()};
$('evalchk').onchange=e=>{P.evalbar=e.target.checked;saveP();render()};
$('startgame').onclick=startGame;
$('rematch').onclick=startGame;
$('newbot').onclick=()=>{G={active:false,over:false};resetTo(START,[]);showPlayUI();render()};
$('resign').onclick=()=>{if(!G.active||G.over)return;G.resigned=true;gameOverCheck();render()};
$('undo').onclick=takeBack;
$('flip').onclick=()=>{flipped=!flipped;render()};
$('hintbtn').onclick=async()=>{
  if(!G.active||G.over||game.turn()!==color)return;
  const f=game.fen();const a=an[f]||await analyze(f);
  if(a&&a.lines[0]&&game.fen()===f){G.hintMove=a.lines[0].pv[0];render()}
};
$('toreview').onclick=()=>{
  TS.review={start:fens[0],ms:moves.map(m=>({from:m.from,to:m.to,promotion:m.promotion})),viewIdx:0,flipped:color==='b',hdr:{White:color==='w'?'You':BOT.name,Black:color==='b'?'You':BOT.name}};
  switchTab('review');
};

/* ================= REVIEW panel wiring ================= */
$('depth').onchange=e=>{depth=+e.target.value;gen++;for(const k in an)delete an[k];for(const k in pending)delete pending[k];cls=[];render();runAnalysis()};
$('hint').onchange=e=>{hint=e.target.checked;render()};
$('rflip').onclick=()=>{flipped=!flipped;render()};
$('rnew').onclick=()=>{hdr={};resetTo(START,[]);flipped=false;render();runAnalysis()};
function cleanPgn(t){
  t=t.replace(/\r/g,'').replace(/^\uFEFF/,'').replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ');
  let prev;do{prev=t;t=t.replace(/\([^()]*\)/g,' ')}while(t!==prev);
  const head=(t.match(/^(\s*\[[^\]\n]*\]\s*)*/)||[''])[0],body=t.slice(head.length);
  return head+body.replace(/\$\d+/g,' ').replace(/([a-hNBRQKO1-8x=+#-])[!?]+/g,'$1').replace(/\d+\.\.\./g,' ').replace(/[ \t]+/g,' ');
}
function splitGames(t){return t.replace(/\r/g,'').split(/\n\s*\n(?=\s*\[)/).map(x=>x.trim()).filter(x=>/\d\.|^\[FEN/m.test(x)||/[a-h][1-8]/.test(x.replace(/\[[^\]]*\]/g,'')))}
function hdrOf(t){const h={};for(const m of t.matchAll(/\[(\w+)\s+"([^"]*)"\]/g))h[m[1]]=m[2];return h}
function loadText(t){
  t=t.trim();if(!t)return false;
  const g=new Chess();
  if(/^[rnbqkpRNBQKP1-8\/]+ [wb] /.test(t)&&g.load(t)){hdr={};resetTo(t,[]);return true}
  if(!g.load_pgn(cleanPgn(t),{sloppy:true}))return false;
  const h=g.history({verbose:true}),fen=g.header().FEN||START;
  hdr=hdrOf(t);resetTo(fen,h.map(m=>({from:m.from,to:m.to,promotion:m.promotion})));viewIdx=0;return true;
}
function gameLabel(t,i){const h=hdrOf(t);return (i+1)+'. '+(h.White||'White')+' vs '+(h.Black||'Black')+(h.Result&&h.Result!=='*'?' ('+h.Result+')':'')+(h.Date&&!/\?/.test(h.Date)?' · '+h.Date:'')}
let fileGames=[];
function loadGames(text,from){
  if(tab!=='review')switchTab('review');
  if(/^\s*https?:\/\//.test(text)&&!/\[|\d\./.test(text)){$('pgnmsg').textContent='That is a link, not a PGN. In the chess.com or Lichess app, choose Share → PGN (or Copy PGN) instead.';return false}
  fileGames=splitGames(text);
  const pick=$('gamepick');
  if(fileGames.length>1){pick.innerHTML=fileGames.map((g,i)=>`<option value="${i}">${esc(gameLabel(g,i))}</option>`).join('');pick.hidden=false;pick.value='0'}
  else{pick.hidden=true;fileGames=[text]}
  $('pgn').value=fileGames[0];
  const ok=reviewNow();
  if(ok&&fileGames.length>1)$('pgnmsg').textContent=`${from} has ${fileGames.length} games. Showing game 1; pick another above.`;
  return ok;
}
function reviewNow(){
  const ok=loadText($('pgn').value);
  $('pgnmsg').textContent=ok?'Loaded. Stockfish is reviewing every move; step through with the arrows.':'That doesn\'t look like a valid PGN or FEN.';
  if(ok){flipped=false;render();runAnalysis();window.scrollTo({top:0,behavior:'smooth'})}
  return ok;
}
$('openfile').onclick=()=>{$('pgnfile').value='';$('pgnfile').click()};
$('pgnfile').onchange=e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  if(f.size>5e6){$('pgnmsg').textContent='That file is too big to be a PGN.';return}
  const rd=new FileReader();rd.onload=()=>loadGames(String(rd.result||''),'This file');rd.onerror=()=>{$('pgnmsg').textContent='Could not read that file.'};rd.readAsText(f);
};
$('gamepick').onchange=e=>{$('pgn').value=fileGames[+e.target.value]||'';reviewNow()};
window.loadSharedPgn=t=>{$('pgnbox').open=true;loadGames(String(t||''),'The shared text')};
$('loadpgn').onclick=()=>{$('gamepick').hidden=true;loadGames($('pgn').value,'This text')};
$('sample').onclick=()=>{$('pgn').value=SAMPLE;$('loadpgn').onclick()};
$('copypgn').onclick=async()=>{const g=new Chess(fens[0]);for(const m of moves)g.move(m);try{await navigator.clipboard.writeText(g.pgn());$('pgnmsg').textContent='PGN copied.'}catch(_){$('pgn').value=g.pgn();$('pgnmsg').textContent='Copy blocked, so the PGN is in the box above.'}};

/* ================= PUZZLES ================= */
let PUZ=null,pfilter='all';
function puzzleMatches(p,f){
  if(f==='all')return true;
  if(f==='mate1')return p.mate===1;if(f==='mate2')return p.mate===2;if(f==='mate3')return p.mate>=3;
  if(f==='material')return !p.mate;
  return (p.t||[]).includes(f);
}
function pickPuzzle(){
  const pool=PUZ.filter(p=>puzzleMatches(p,pfilter)&&!(p.id in P.psolved));
  const src=pool.length?pool:PUZ.filter(p=>puzzleMatches(p,pfilter));
  if(!src.length)return null;
  const near=src.filter(p=>Math.abs(p.r-P.prate)<=150);
  return rand(near.length?near:src.slice().sort((a,b)=>Math.abs(a.r-P.prate)-Math.abs(b.r-P.prate)).slice(0,20));
}
function startPuzzle(p){
  if(!p){PZ=null;render();return}
  mode='puzzle';
  resetTo(p.fen,[]);
  const side=game.turn()==='w'?'b':'w'; // the solver moves after the opponent's first move
  flipped=side==='b';
  PZ={p,side,k:0,state:'intro',busy:true,rated:false,failed:false,hints:0,arrow:null,mark:null};
  render();
  setTimeout(()=>{if(!PZ||PZ.p!==p||mode!=='puzzle')return;pushMove(mvObj(p.first));PZ.state='solving';PZ.busy=false;render()},650);
}
function ratePuzzle(win){
  if(PZ.rated)return;PZ.rated=true;
  const E=1/(1+Math.pow(10,(PZ.p.r-P.prate)/400)),K=P.phist.length<20?40:24;
  const d=Math.round(K*((win?1:0)-E));PZ.delta=d;
  P.prate=Math.max(100,P.prate+d);
  P.psolved[PZ.p.id]=win?1:0;
  P.pstreak=win?P.pstreak+1:0;P.pbest=Math.max(P.pbest,P.pstreak);
  P.phist=[win?1:0].concat(P.phist).slice(0,24);
  if(PZ.daily)P.daily={day:PZ.daily,win};
  saveP();
}
function puzzleMove(mv){
  if(!PZ||PZ.state!=='solving')return;
  const exp=PZ.p.sol[PZ.k];
  const g=new Chess(game.fen());const r=g.move(mv);if(!r)return;
  const ok=uciOf(r)===exp||(g.in_checkmate()); // any checkmate counts
  if(!ok){
    flashSq(mv.to);showToast('✗ Not the move');
    if(!PZ.failed){PZ.failed=true;ratePuzzle(false)}
    PZ.mark=null;render();return;
  }
  pushMove(mv);PZ.k++;PZ.arrow=null;hintSq=null;
  if(PZ.k>=PZ.p.sol.length||game.in_checkmate()){
    PZ.state='solved';PZ.mark={ply:viewIdx,c:'#81b64c',s:'✓'};
    if(!PZ.failed)ratePuzzle(PZ.hints===0);
    showToast(PZ.failed?'Solved':'✓ Solved!');render();return;
  }
  PZ.mark={ply:viewIdx,c:'#81b64c',s:'✓'};PZ.busy=true;render();
  setTimeout(()=>{if(!PZ||PZ.state!=='solving'||mode!=='puzzle')return;pushMove(mvObj(PZ.p.sol[PZ.k]));PZ.k++;PZ.busy=false;render()},450);
}
async function showSolution(){
  if(!PZ||PZ.state==='intro')return;
  if(!PZ.failed&&PZ.state==='solving'){PZ.failed=true;ratePuzzle(false)}
  PZ.state='shown';PZ.busy=true;render();
  while(PZ&&PZ.k<PZ.p.sol.length){await sleep(550);if(!PZ||PZ.state!=='shown'||mode!=='puzzle')return;pushMove(mvObj(PZ.p.sol[PZ.k]));PZ.k++;render()}
  if(PZ)PZ.busy=false;
}
function renderPuzzlePanel(){
  $('prate').innerHTML=`${P.prate}<small>your rating</small>`;
  $('pstreak').textContent=P.pstreak;
  $('phist').innerHTML=P.phist.map(w=>`<i style="background:${w?'#81b64c':'#ca3431'}">${w?'✓':'✕'}</i>`).join('');
  if(!PUZ){$('ptitle').textContent='Loading puzzles…';return}
  if(!PZ){$('ptitle').textContent='No puzzles for this theme yet';$('pfb').innerHTML='';return}
  const p=PZ.p;
  $('ptitle').textContent=PZ.daily?'Daily puzzle':`Puzzle ${p.id}`;
  $('pmeta').textContent=PZ.state==='solving'||PZ.state==='intro'?'':`Rated ${p.r}`;
  const sideName=PZ.side==='w'?'White':'Black';
  let fb='';
  if(PZ.state==='intro')fb=`<div class="vb" style="background:var(--line)">…</div><div class="vt"><b>Watch your opponent's move</b></div>`;
  else if(PZ.state==='solving')fb=`<div class="vb" style="background:${PZ.side==='w'?'#f4f3ef;color:#2b2926':'#403d39'}">${PZ.side==='w'?'♔':'♚'}</div><div class="vt"><b>${PZ.failed?'Keep trying':'Your turn'}</b><div>${PZ.failed?'That wasn\'t it. Find a better move.':`Find the best move for ${sideName}.`}${p.mate?` Mate in ${p.mate}.`:''}</div></div>`;
  else if(PZ.state==='solved')fb=`<div class="vb" style="background:#81b64c">✓</div><div class="vt"><b>${PZ.failed?'Solved, after a miss':'Correct!'}</b><div>${PZ.delta!=null?`Rating ${PZ.delta>=0?'+':''}${PZ.delta}`:'Not rated (already played)'}</div></div>`;
  else fb=`<div class="vb" style="background:#ca3431">✕</div><div class="vt"><b>Here's the solution</b><div>${PZ.delta!=null?`Rating ${PZ.delta}`:''}</div></div>`;
  $('pfb').innerHTML=fb;
  const done=PZ.state==='solved'||PZ.state==='shown';
  $('ptags').hidden=!done;
  if(done)$('ptags').innerHTML=puzzleTags(p).map(t=>`<span>${esc(t)}</span>`).join('');
  $('phint').disabled=PZ.state!=='solving';$('psol').disabled=done||PZ.state==='intro';
  $('pretry').hidden=!(done&&PZ.failed);$('panalyze').hidden=!done;
}
function puzzleTags(p){const t=[];if(p.mate)t.push('Mate in '+p.mate);else t.push('Win material');const N={fork:'Fork',sacrifice:'Sacrifice',quiet:'Quiet move',endgame:'Endgame',promotion:'Promotion',check:'Check'};for(const x of p.t||[])if(N[x])t.push(N[x]);return t}
function nextPuzzle(){PZ=null;hintSq=null;if(!PUZ){render();return}startPuzzle(pickPuzzle())}
$('pnext').onclick=nextPuzzle;
$('phint').onclick=()=>{if(!PZ||PZ.state!=='solving')return;PZ.hints++;
  const u=PZ.p.sol[PZ.k];if(PZ.hints===1){hintSq=u.slice(0,2);if(!PZ.failed){PZ.failed=true;ratePuzzle(false)}}else PZ.arrow=u;render()};
$('psol').onclick=showSolution;
$('pretry').onclick=()=>{const p=PZ.p,d=PZ.daily;startPuzzle(p);PZ.rated=true;PZ.daily=d};
$('panalyze').onclick=()=>{TS.review={start:PZ.p.fen,ms:[mvObj(PZ.p.first)].concat(PZ.p.sol.map(mvObj)),viewIdx:1,flipped:PZ.side==='b',hdr:{}};switchTab('review')};
$('pchips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pfilter=b.dataset.f;for(const x of $('pchips').children)x.classList.toggle('on',x===b);renderPCount();nextPuzzle()});
function renderPCount(){if(!PUZ)return;const n=PUZ.filter(p=>puzzleMatches(p,pfilter)).length,s=PUZ.filter(p=>puzzleMatches(p,pfilter)&&p.id in P.psolved).length;$('pcount').textContent=`${n} puzzles in this theme, ${s} played.`}
function dailyPuzzle(){if(!PUZ||!PUZ.length)return null;const day=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);return {p:PUZ[(day*7919)%PUZ.length],day}}

/* ================= LEARN: opening trainer ================= */
const famRows=c=>OP?OP.rows.map((r,i)=>[r,i]).filter(([r])=>c.p.some(px=>r[1]===px||r[1].startsWith(px+':')||r[1].startsWith(px+','))&&r[2].split(' ').length<=16).sort((a,b)=>a[0][2].split(' ').length-b[0][2].split(' ').length||a[0][1].localeCompare(b[0][1])).slice(0,80):[];
const learnKey=r=>r[0]+'|'+r[1];
let course=null;
function renderCourses(){
  if(!OP){$('courses').innerHTML='<div class="empty">Loading opening book…</div>';return}
  $('courses').hidden=!!course;$('coursedetail').hidden=!course;
  $('chead').textContent=course?course.n:'Opening courses';
  if(!course){
    $('courses').innerHTML=COURSES.map((c,i)=>{const rows=famRows(c),done=rows.filter(([r])=>P.learned[learnKey(r)]).length;
      return `<button class="course" data-c="${i}"><b>${esc(c.n)}</b><small>${c.s==='w'?'For White':'For Black'} · ${done}/${rows.length} lines</small><span class="bar"><i style="width:${rows.length?done/rows.length*100:0}%"></i></span></button>`}).join('');
    return;
  }
  const rows=famRows(course);
  $('cside').textContent=`You play ${course.s==='w'?'White':'Black'} · ${rows.filter(([r])=>P.learned[learnKey(r)]).length} of ${rows.length} lines learned`;
  $('cdesc').textContent=course.d;
  $('clist').innerHTML=rows.map(([r,i])=>`<div class="orow"><span class="eco">${esc(r[0])}</span><span class="nm${P.learned[learnKey(r)]?' done':''}">${esc(r[1])}</span><span class="mv2">${esc(fmtLine(r[2]))}</span><span class="acts"><button class="go" data-o="${i}" data-a="practice">Practise</button><button data-o="${i}" data-a="view">View</button></span></div>`).join('');
}
$('courses').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;course=COURSES[+b.dataset.c];renderCourses()});
$('cback').onclick=()=>{course=null;renderCourses()};
$('cpractice').onclick=()=>{const rows=famRows(course);const r=rows.find(([r])=>!P.learned[learnKey(r)])||rand(rows);if(r)startTrainer(r[1],course.s)};
$('clist').addEventListener('click',onOpeningBtn);
function guessSide(r){return /Defen[cs]e|Countergambit/.test(r[1])&&!/Attack$/.test(r[1])?'b':'w'}
function startTrainer(i,side){
  if(tab!=='learn')switchTab('learn');
  const r=OP.rows[i];mode='learn';
  side=side||guessSide(r);
  resetTo(START,[]);flipped=side==='b';hintSq=null;
  TR={i,row:r,line:r[2].split(' '),side,k:0,state:'going',misses:0,arrow:null,busy:false,shown:false};
  $('trainer').hidden=false;
  render();window.scrollTo({top:0,behavior:'smooth'});
  autoBook();
}
function autoBook(){
  if(!TR||TR.state!=='going')return;
  if(TR.k>=TR.line.length){finishLine();return}
  if(game.turn()!==TR.side){
    TR.busy=true;render();
    setTimeout(()=>{if(!TR||TR.state!=='going'||mode!=='learn'){if(TR)TR.busy=false;return}const m=game.move(TR.line[TR.k]);if(m){game.undo();pushMove({from:m.from,to:m.to,promotion:m.promotion})}TR.k++;TR.busy=false;render();autoBook()},420);
  }
}
function learnMove(mv){
  if(!TR||TR.state!=='going')return;
  const g=new Chess(game.fen());const r=g.move(mv);if(!r)return;
  const want=TR.line[TR.k].replace(/[+#]/g,'');
  if(r.san.replace(/[+#]/g,'')!==want){
    TR.misses++;flashSq(mv.to);
    const inBook=OP&&OP.book.has(pkey(g.fen()));
    TR.msg=inBook?'That\'s a real opening move too, but this line goes differently. Try again.':'Not the book move here. Try again.';
    if(TR.misses>=2){const m=new Chess(game.fen()).move(TR.line[TR.k]);if(m)TR.arrow=uciOf(m)}
    render();return;
  }
  pushMove(mv);TR.k++;TR.arrow=null;TR.msg=null;render();autoBook();
}
function finishLine(){
  TR.state='done';
  if(!TR.shown){P.learned[learnKey(TR.row)]=Date.now();saveP()}
  showToast(TR.shown?'Line complete':'✓ Line learned!',1200);render();renderCourses();
}
function renderTrainerPanel(){
  $('trainer').hidden=!TR;if(!TR)return;
  $('tname').innerHTML=`<span class="eco">${esc(TR.row[0])}</span> ${esc(TR.row[1])}`;
  $('tprog').style.width=(TR.k/TR.line.length*100)+'%';
  let fb;
  if(TR.state==='done')fb=`<div class="vb" style="background:#81b64c">✓</div><div class="vt"><b>${TR.shown?'Line complete':'Line learned!'}</b><div>${TR.shown?'Play it again without help to mark it learned.':'Saved to your progress.'}</div></div>`;
  else if(TR.msg)fb=`<div class="vb" style="background:#ca3431">✕</div><div class="vt"><b>Try again</b><div>${esc(TR.msg)}${TR.arrow?' The arrow shows the book move.':''}</div></div>`;
  else fb=`<div class="vb" style="background:${TR.side==='w'?'#f4f3ef;color:#2b2926':'#403d39'}">${TR.side==='w'?'♔':'♚'}</div><div class="vt"><b>${TR.busy?'Opponent is moving…':'Your move'}</b><div>Play the book move for ${TR.side==='w'?'White':'Black'}. Move ${Math.floor(TR.k/2)+1} of ${Math.ceil(TR.line.length/2)}.</div></div>`;
  $('tfb').innerHTML=fb;
  $('tnext').textContent=course?'Next line':'Random line';
}
$('thint').onclick=()=>{if(!TR||TR.state!=='going')return;const m=new Chess(game.fen()).move(TR.line[TR.k]);if(m){TR.arrow=uciOf(m);TR.shown=true;render()}};
$('trestart').onclick=()=>{if(TR)startTrainer(TR.i,TR.side)};
$('tnext').onclick=()=>{
  if(course){const rows=famRows(course);const r=rows.find(([r])=>!P.learned[learnKey(r)]&&r!==TR.row)||rand(rows);if(r)startTrainer(r[1],course.s);return}
  const c=rand(COURSES);const rows=famRows(c);if(rows.length)startTrainer(rand(rows)[1],c.s);
};
/* full opening list */
let ofilter='all';
const fmtLine=m=>m.split(' ').map((x,i)=>(i%2?'':(i/2+1)+'. ')+x).join(' ');
function renderOpeningList(){
  const box=$('olist');if(!box||!OP)return;
  const q=$('osearch').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const res=[];let total=0;
  for(let i=0;i<OP.rows.length;i++){
    const o=OP.rows[i],f=o[2].split(' ')[0];
    if(ofilter==='gambit'&&!/gambit/i.test(o[1]))continue;
    if(ofilter==='e4'&&f!=='e4')continue;
    if(ofilter==='d4'&&f!=='d4')continue;
    if(ofilter==='other'&&(f==='e4'||f==='d4'))continue;
    const hay=(o[0]+' '+o[1]+' '+o[2]).toLowerCase();
    if(q.some(w=>!hay.includes(w)))continue;
    total++;if(res.length<80)res.push(i);
  }
  box.innerHTML=res.length?res.map(i=>{const o=OP.rows[i];return `<div class="orow"><span class="eco">${esc(o[0])}</span><span class="nm${P.learned[learnKey(o)]?' done':''}">${esc(o[1])}</span><span class="mv2">${esc(fmtLine(o[2]))}</span><span class="acts"><button class="go" data-o="${i}" data-a="practice">Practise</button><button data-o="${i}" data-a="view">View</button><button data-o="${i}" data-a="play">Play it</button></span></div>`}).join(''):'<div class="empty">No openings match.</div>';
  $('onote').textContent=(total>res.length?`Showing ${res.length} of ${total}. Type more to narrow it down. `:`${total} opening${total===1?'':'s'}. `)+'Names: Lichess opening database (CC0).';
}
function onOpeningBtn(e){
  const b=e.target.closest('button[data-o]');if(!b)return;
  const i=+b.dataset.o,a=b.dataset.a,r=OP.rows[i];
  if(a==='practice'){startTrainer(i,course&&e.currentTarget.id==='clist'?course.s:guessSide(r));return}
  const ms=[],g=new Chess();for(const s of r[2].split(' ')){const m=g.move(s);if(!m)break;ms.push({from:m.from,to:m.to,promotion:m.promotion})}
  if(a==='view'){TS.review={start:START,ms,viewIdx:ms.length,flipped:false,hdr:{}};switchTab('review');return}
  if(a==='play'){switchTab('play');P.colorPref=P.colorPref==='r'?'w':P.colorPref;startGame();resetTo(START,ms);G.fromPly=ms.length;flipped=color==='b';render();runAnalysis();maybeCpu()}
}
$('olist').addEventListener('click',onOpeningBtn);
{let t;$('osearch').addEventListener('input',()=>{clearTimeout(t);t=setTimeout(renderOpeningList,120)})}
$('ochips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;ofilter=b.dataset.f;for(const x of $('ochips').children)x.classList.toggle('on',x===b);renderOpeningList()});

/* ================= HOME ================= */
function renderHome(){
  const h=new Date().getHours();
  $('hello').textContent=h<12?'Good morning!':h<18?'Good afternoon!':'Good evening!';
  $('herotext').textContent=P.last?`Last game: ${P.last.res} against ${P.last.bot}. Ready for another?`:'Pick a bot, solve a puzzle or drill an opening.';
  $('hrate').innerHTML=`${P.prate}<small>puzzle rating</small>`;
  $('hsolved').textContent=Object.values(P.psolved).filter(x=>x).length;
  $('hstreak').textContent=P.pstreak;$('hbest').textContent=P.pbest;
  $('hw').textContent=P.games.w;$('hd').textContent=P.games.d;$('hl').textContent=P.games.l;
  $('hlast').textContent=P.last?`Last game: ${P.last.res} vs ${P.last.bot}.`:'No games yet.';
  $('hlearn').innerHTML=`${Object.keys(P.learned).length}<small>lines learned</small>`;
  const dp=dailyPuzzle();
  if(dp){
    const g=new Chess(dp.p.fen);g.move(mvObj(dp.p.first));const side=g.turn(),bd=g.board();let s='';
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const rr=side==='w'?r:7-r,cc=side==='w'?c:7-c,p=bd[rr][cc];s+=`<div class="${(rr+cc)%2?'d':'l'}">${p?`<span class="pc ${p.color}${p.type}"></span>`:''}</div>`}
    $('dailyb').innerHTML=s;
    const done=P.daily&&P.daily.day===dp.day;
    $('dailytxt').textContent=`${side==='w'?'White':'Black'} to move${dp.p.mate?`, mate in ${dp.p.mate}`:''}. ${done?(P.daily.win?'Solved today ✓':'Tried today'):''}`;
  }else{$('dailyb').innerHTML='';$('dailytxt').textContent='Loading…'}
}
$('dailybtn').onclick=()=>{const dp=dailyPuzzle();if(!dp)return;switchTab('puzzles');startPuzzle(dp.p);PZ.daily=dp.day;if(P.daily&&P.daily.day===dp.day)PZ.rated=true;render()};
$('dailyb').onclick=()=>$('dailybtn').click();

/* ================= data loading ================= */
function initData(){
  fetch('openings.json').then(r=>r.json()).then(arr=>{
    const rows=[],byKey=new Map(),book=new Set(),pop=new Map();
    for(const a of arr){book.add(a[3]);pop.set(a[3],a[4]||1);if(a[0]){byKey.set(a[3],rows.length);rows.push(a)}}
    OP={rows,byKey,book,pop};
    $('ohead').textContent=`All openings (${rows.length.toLocaleString()})`;
    renderOpeningList();renderCourses();classifyAll();render();
  }).catch(()=>{$('olist').innerHTML='<div class="empty">Could not load the opening book.</div>'});
  fetch('puzzles.json').then(r=>r.json()).then(arr=>{
    PUZ=arr;renderPCount();if(tab==='home')renderHome();
    if(tab==='puzzles'&&!PZ)nextPuzzle();
  }).catch(()=>{$('ptitle').textContent='Could not load puzzles.'});
}

/* ================= save / boot ================= */
function saveState(){
  if(MODE_OF[tab])TS[tab]=snapBoard();
  try{localStorage.setItem('sfchess2',JSON.stringify({tab,TS,G:{active:G.active,over:G.over,result:G.result,color:G.color,bot:G.bot,recorded:G.recorded,ack:G.ack,fromPly:G.fromPly||0},depth,hint}))}catch(_){}
}
function boot(){
  let s=null;try{s=JSON.parse(localStorage.getItem('sfchess2')||'null')}catch(_){}
  if(s){Object.assign(TS,s.TS||{});depth=s.depth||12;hint=!!s.hint;
    if(s.G&&s.G.active){G=Object.assign({active:false,over:false,resigned:false,hintMove:null},s.G);BOT=botById(G.bot||P.bot);color=G.color||'w'}}
  $('depth').value=depth;$('hint').checked=hint;
  renderBots();initData();
  const t=s&&s.tab&&s.tab!=='puzzles'&&s.tab!=='learn'?s.tab:'home';
  tab='home';switchTab(t);
}
boot();
}
