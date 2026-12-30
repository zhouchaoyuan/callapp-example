;(function(exports){
  const wxModule=typeof module==='object'
  const {primitives,layout,pos,ink,gold,cream,tau}=wxModule?require('./draw'):window.DouDraw
  const modes=wxModule?require('./modes'):window.DouModes
  const art=wxModule?require('./effects'):window.DouEffects
  const {ranks,last}=wxModule?require('./rules'):window.DouRules
  const sat=t=>Math.max(0,Math.min(1,t)),out=t=>1-(1-sat(t))**3
  const color=['','#61bcff','#5ef5c7','#cf97ff','#ff8551','#93adff','#ffcc45','#ff9827','#94e4ff','#ca76ff','#ffda70','#ffd02e']
  const captions=['','初凝斗气，修炼启程','聚气成旋，锋芒初露','斗气化衣，攻守兼备','凝气成铠，势如破竹','聚气成器，灵随心动','斗气化翼，凌空而起','一念风动，气贯长虹','踏空而行，纵横天地','掌控空间，万法随心','移山倒海，超凡入圣','一念破苍穹，万世尊斗帝']
  function create(canvas,images){
    const c=canvas.getContext('2d')
    const fx=art.create(c,images)
    const {path,box,grad,circle,line,text,star,at,icon}=primitives(c)
    let L,dpr,buttons=[]
    function resize(w,h,ratio,safe={}){
      dpr=ratio;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
      L=layout(w,h,safe)
    }
    function hit(x,y){
      if(!L)return ''
      x=(x-L.dx)/L.scale;y/=L.scale
      const b=buttons.find(b=>Math.abs(x-b.x)<=b.w/2&&Math.abs(y-b.y)<=b.h/2)
      return b?b.key:''
    }
    function bounds(key){
      const b=buttons.find(b=>b.key===key)
      return b&&{left:L.dx+(b.x-b.w/2)*L.scale,top:(b.y-b.h/2)*L.scale,width:b.w*L.scale,height:b.h*L.scale}
    }
    function register(key,x,y,w,h){buttons.push({key,x,y,w,h})}
    // Keep the frame, rank badge and plaque still. Only the cut-out bust and
    // tiny aura glints move, so the positions of playable cells stay unambiguous.
    const aura=['','#3095ed','#11c293','#9960eb','#fa5e38','#647ae8','#ecaa1b','#f17a14','#4996da','#a736e2','#ebb64d','#c7670e']
    function tile(n,x,y,size,cell=0,idleMs=0,weight=1){
      const i=n-1
      const phase=cell*2.39+n*.87
      const cycle=idleMs*tau/(2180+((cell*47+n*83)%7)*115)
      const amount=weight*out(idleMs/520)
      const bob=amount*Math.sin(cycle+phase)
      const sway=amount*Math.sin(cycle*.57+phase*1.7)
      at(x,y,size/84,()=>{
        box(-42,-40,84,84,14,'#122c35')
        c.save();path(-42,-42,84,84,14);c.clip()
        const halo=c.createRadialGradient(0,-6,9,0,-6,56)
        halo.addColorStop(0,'#fffef0');halo.addColorStop(.7,color[n]);halo.addColorStop(1,aura[n])
        c.fillStyle=halo;c.fillRect(-42,-42,84,84)
        circle(0,-5,36,null,'rgba(255,255,255,.38)',3)
        circle(0,-5,39.5,null,'rgba(255,255,255,.28)',1)
        for(const side of [-1,1]){
          const glow=.5+side*bob*.5
          star(side*34,-17+side*8,2+3*glow,'rgba(255,255,255,.91)')
          star(side*36,16-side*6,1+2.5*(1-glow),'#fff9c5')
        }
        const crowned=n>=5
        const dx=crowned?(n>=7?3.1:1.8):0
        at(dx+1.45*sway,(crowned?-8.4:-9)+3.35*bob,(crowned?.942:1)*(1-.018*bob),()=>{
          c.drawImage(images.heroes,i%4*250,Math.floor(i/4)*250,250,250,-37,-32.5,74,65)
        },sway*.067)
        c.restore()
        box(-41.8,-41.8,83.6,83.6,14,null,'#fff7d9',1.3)
        box(-40,-40,80,80,12.5,null,'rgba(255,255,255,.47)',1)
        const w=n===4?59:56
        c.save();path(-w/2,22,w,19.5,9.75);c.clip()
        c.drawImage(images.ranks,1+(i%4)*258+(n===4?40:44),1+Math.floor(i/4)*258+198,n===4?176:168,56,-w/2,22,w,19.5)
        c.restore()
        box(-w/2,22,w,19.5,9.75,null,'#905f37',.95)
        const str=String(2**n),long=str.length>=3
        const badge=long?9+str.length*6.4:15+str.length*7
        box(-41,-41,badge,long?16:18,8,'rgba(17,44,52,.93)','#ffedb3',1)
        text(str,-41+badge/2,long?-32.4:-31.3,long?11.2:12.8,'#fff6d8','900')
      })
    }
    function paper(x,y,w,h,r,hot=false) {
      const a=x-w/2,b=y-h/2
      box(a-1,b+3,w+2,h+1,r+1,'rgba(50,40,23,.28)')
      box(a,b+2,w,h,r,hot?'#8d3414':'#a37038','#653e20',1.4)
      box(a,b,w,h,r,hot?grad(b,h,'#ffb340','#f96a27','#dc431d'):grad(b,h,'#ffffe8','#fff0cb','#f8d69d'),'#895329',1.5)
      box(a+2,b+2,w-4,h-4,r-2,null,hot?'#ffde88':'#fffceb',1.6)
      if(!hot)box(a+4,b+4,w-8,h-8,r-4,null,'#e7c17c',.9)
    }
    function action(key,x,y,w,label,hot,pressed){
      const s=pressed===key?.95:1
      register(key,x,y,w,55)
      at(x,y,s,()=>{
        paper(0,0,w,49,17,hot)
        const col=hot?'#fff9dc':ink
        const sym=['undo','book','restart','report'].includes(key)
        if(sym)icon(key,-label.length*9-3,0,.91,hot?'#783015':col)
        text(label,sym?15:0,1,17.5,col,'bold',hot?'#ac451b':null,2.5)
      })
    }
    function hud(g,t,pressed){
      const {stats,board,hint,actions,title,tabs}=L
      const r=g.round,daily=r.mode==='daily'
      const logo=Math.min(255,209+(tabs-title-64)*2.4)
      c.drawImage(images.title,210-logo/2,title-logo*.17,logo,logo*.34)
      register('music',377,title,50,50)
      at(377,title,pressed==='music'?.93:1,()=>{
        paper(0,0,43,43,21.5)
        icon('music',0,0,.98,g.music?ink:'#785b45')
        if(!g.music){
          line([[-12,-11],[12,11]],cream,5)
          line([[-12,-11],[12,11]],'#c94b21',2.8)
        }else if(!g.listening){
          circle(14,13,8,'#c74918',cream,1.2)
          line([[12,9.5],[12,16.5],[17,13]],null,1,cream)
        }
      })
      box(24,tabs-21,372,44,21,'#122f34','#894e28',2)
      box(25,tabs-21,370,42,20,grad(tabs-21,42,'#316263','#103a40'),'#ffe4a3',1.5)
      if(g.friend){
        text('好友同局  ·  '+modes.names[r.mode],150,tabs+1,17,cream)
        register('exit',335,tabs,114,44)
        text('返回我的棋局',329,tabs+1,14,gold)
      }else ['classic','cultivate','daily'].forEach((id,i)=>{
        const x=[83,200,326][i],w=i===2?132:114
        const on=r.mode===id,key='mode:'+id
        register(key,x,tabs,w,45)
        if(on||pressed===key){
          box(x-w/2+2,tabs-18,w-4,36,17,grad(tabs-18,36,'#ffbe57','#ed6325','#ce3b17'),'#ffdb8a',1.5)
        }
        const offset=i===2?35:19
        icon(id==='cultivate'?'fire':id,x-offset-10,tabs,.76,on?'#fff9dc':gold)
        text(modes.names[id],x+11,tabs+1,16.5,on?'#fff':'#f8ebc6','bold',on?'#a74420':null,1.8)
      })
      for(const x of [43,377]){
        const key=x===43?'sound':'help'
        register(key,x,stats,52,56)
        at(x,stats,pressed===key?.92:1,()=>{
          paper(0,0,45,45,22.5);icon(key==='sound'&&!g.sound?'mute':key,0,0,.95)
        })
      }
      for(const x of [139,281]){
        const best=x>200
        paper(x,stats,132,60,14)
        icon(best?'crown':'fire',x-32,stats-12,.74)
        const label=daily?(best?'最佳步数':'剩余步数'):(best?'历史最高':'本局得分')
        text(label,x+12,stats-11,13.5,'#714d2e')
        const score=daily?(best?(g.records[r.seed]||'—'):modes.mission(r.seed).limit-r.steps):(best?g.best:r.score)
        const pulse=!best&&t>100&&t<420&&g.move.gain?Math.sin((t-100)/320*Math.PI)*.18:0
        text(score,x,stats+11,(score>=100000?22:26)*(1+pulse),ink,'900')
      }
      action('undo',62,actions,86,'撤回',false,pressed)
      action('book',160,actions,94,'图鉴',false,pressed)
      action('report',260,actions,94,'战绩',true,pressed)
      action('restart',358,actions,86,'重开',false,pressed)
      if(r.mode==='cultivate'&&modes.choices(r)>0){
        const p=r.powers
        box(22,hint-19,376,38,15,'#153e40','#f7d18c',1.4)
        const details=[]
        if(p[0])details.push('焚 · 再连 '+(modes.fireRate(r)-r.combo%modes.fireRate(r)))
        if(p[1])details.push('雷 · '+(modes.period(r)-r.steps%modes.period(r))+' 步')
        const next=modes.levels[modes.choices(r)]
        if(details.length<2&&next)details.push(ranks[next]+' 选功法')
        if(!details.length)details.push('连击 '+r.combo+' · 最高 '+r.maxCombo)
        const eat=p[2]>0
        text(details.join('   /   '),eat?157:210,hint+1,14.5,cream)
        if(eat){
          const left=p[2]-r.used
          box(290,hint-15,103,30,13,left?'#9246a8':'#446766',gold)
          text('吞噬 × '+left,342,hint+1,15,'white')
          if(left)register('eat',342,hint,110,42)
        }
        return
      }
      const m=daily?modes.mission(r.seed):null
      const tip=daily?modes.stamp(r.seed)+'  ·  '+m.limit+' 步内'+m.label+
        (m.score?'（'+r.score+'）':m.combo?'（最佳 '+r.maxCombo+'）':''):
        r.mode==='cultivate'?'合出大斗师，选择第一门功法':
        r.combo>=2?'连击 × '+r.combo+'   ·   继续合成！':'滑动合成相同境界，突破至斗帝'
      text(tip,210,hint,15.5,daily||r.combo>=2?'#9a391a':ink,'bold','#fff1cb',3.8)
      for(const side of [-1,1]){
        const edge=210+side*Math.min(170,tip.length*7.5+12)
        line([[edge,hint],[210+side*175,hint]],'#957040',1.4)
        star(edge,hint,5.4,'#ac6e2c')
      }
    }
    function boardFrame(y){
      box(17,y+5,386,387,23,'rgba(15,35,36,.32)')
      box(18,y+4,384,384,21,'#714622','#173436',2)
      box(18,y,384,384,21,grad(y,384,'#fff4bd','#c68437','#ffe191','#bd742d'),'#694622',1.8)
      box(21,y+3,378,378,18,grad(y,380,'#184a4c','#0c2d34'),'#fff1b3',1.4)
      box(25,y+7,370,370,15,null,'#c9a76b',1)
      for(let i=0;i<16;i++){
        const [x,v]=pos(i,y)
        box(x-41.75,v-40,83.5,83.5,13,'#497271')
        box(x-41.75,v-42.5,83.5,83.5,13,'#0e3035')
        box(x-41.75,v-40.5,83.5,82,13,grad(v-40,82,'#275356','#356364'))
        star(x,v,5.7,'#467472')
      }
      for(let i=0;i<4;i++)at(210,y+192,1,()=>{
        line([[-192,-159],[-192,-181],[-181,-192],[-159,-192],[-166,-185],[-178,-185],[-185,-178],[-185,-166]],'#835125',1,grad(-192,31,'#fff5be','#f9c264','#b6712f'))
        line([[-188,-170],[-188,-180],[-180,-188],[-170,-188]],'#fff9d3',1.6)
        star(-184,-184,4.6,ink)
      },i*tau/4)
    }
    function board(g,t,idleMs){
      const m=g.move, y=L.board
      boardFrame(y)
      if(m&&t<115){
        const u=out(t/115)
        for(const p of m.paths){
          const [x1,y1]=pos(p.from,y),[x2,y2]=pos(p.to,y)
          tile(p.rank,x1+(x2-x1)*u,y1+(y2-y1)*u,83,p.from,m.fromIdle,1-u)
        }
        return
      }
      const pop=sat((t-115)/230)
      g.round.cells.forEach((n,i)=>{
        if(!n||(m&&m.merges.includes(i)))return
        const [x,v]=pos(i,y)
        const f=m&&m.spawn===i?out((t-115)/160):1
        if(f>.01)tile(n,x,v,83*f,i,idleMs)
      })
      if(!m)return
      for(const i of m.merges){
        const [x,v]=pos(i,y), n=m.next[i]
        const size=83*(1+.19*Math.sin(pop*Math.PI*1.5)*(1-pop))
        tile(n,x,v,size)
        if(t>550)continue
        const a=sat((t-115)/435)
        c.save();c.globalAlpha=1-a
        box(x-size/2,v-size/2,size,size,14,'rgba(255,254,198,'+(.5*(1-pop))+')','#fff4a5',4*(1-a))
        for(let k=0;k<11;k++){
          const b=k*tau/11+.23,r=32+out(a)*(24+(k%3)*10)
          star(x+Math.cos(b)*r,v+Math.sin(b)*r,6*(1-a),k%2?'#fffde5':'#ffce44')
        }
        c.restore()
      }
    }
    function feedback(g,t){
      const m=g.move
      if(!m||!m.gain||t<110||t>=950)return
      const u=(t-110)/840
      c.save();c.globalAlpha=sat((1-u)*3)
      for(const i of m.merges){
        const [x,y]=pos(i,L.board)
        text('+'+2**m.next[i],x,y-26-out(u)*35,21,'#fff1a3','900','#833b16',4)
      }
      if(m.burn!==undefined){
        const [x,y]=pos(m.burn,L.board)
        for(let j=0;j<9;j++)icon('fire',x+Math.cos(j*4)*18,y-u*60+Math.sin(j*2)*15,1-u)
      }
      if(m.thunder){
        const [x,y]=pos(m.spawn,L.board)
        line([[x+12,y-65],[x-7,y-30],[x+7,y-30],[x-6,y+8]],'#bcffff',4)
      }
      if(g.round.combo>=2){
        const count=g.round.combo
        const size=count<3?.56:count<5?.73:count<8?.88:1
        const shades=count>=12?['#fffde0','#ffd02f','#ff6930']:count>=8?['#fff','#f1a3ff','#923bff']:count>=5?['#fff','#72faff','#2ba1e6']:['#fffda8','#ffc51b','#ff5a13']
        const k=out(u*5)+.17*Math.sin(sat(u*4)*Math.PI)
        at(210,L.board+(count<5?32:185),k*size,()=>{
          c.transform(1,0,-.13,1,0,0)
          const words='COMBO ×'+g.round.combo
          text(words,0,5,39,'#632511','900','#4c2021',10)
          text(words,0,1,39,'#f37d22','900','#fff7dc',7)
          text(words,0,0,39,grad(-18,34,...shades),'900','#a43a13',3)
          star(-134,10,12,'#fff3a9');star(128,-12,14,'#fffdd2')
        },-.11)
      }
      c.restore()
    }
    function reveal(g,time){
      const rank=g.reveal,tint=color[rank],mid=L.cy-19
      c.save();c.globalAlpha=out(time/240)
      fx.sky(rank,time,mid,L,tint)
      at(210,mid,1,()=>{
        const r=133+Math.sin(time*.003)*4
        circle(0,0,r,null,tint,1.6)
        circle(0,0,r+6,null,'rgba(255,255,255,.4)',.8)
        for(let j=0;j<12;j++){
          c.rotate(tau/12);star(r+3,0,j%3?4:10,cream)
        }
      },-time*.00031)
      for(let j=0;j<54;j++){
        const u=(j*.618+time*.00034)%1,a=j*2.4,r=86+u*285
        const x=210+Math.cos(a)*r,y=mid+Math.sin(a)*r
        star(x,y,(j%4+2)*Math.sin(Math.PI*u),j%2?cream:tint)
      }
      const t=sat(time/560), k=1+2.65*(t-1)**3+1.65*(t-1)**2
      at(210,mid-10+Math.sin(time*.003)*5,k,()=>{
        const i=rank-1
        c.drawImage(images.heroes,i%4*250,Math.floor(i/4)*250,250,250,-118,-118,236,236)
      },-.16*(1-t))
      const head=g.replay?'境 界 回 顾':rank===last?'登 临 巅 峰':g.discovery?'新 境 界 解 锁':'本 局 新 境 界'
      text(head,210,mid-216,21,'#fff5da','bold','#381442',4)
      at(210,mid-169,1,()=>{
        box(-62,-18,124,36,18,tint,'#fff1e0',2)
        text('第 '+rank+' 阶  ·  '+2**rank,0,1,16,'#2d1336','900')
      },-.06)
      text(ranks[rank],210,mid+168,46,'#3a163a','bold','#281039',9)
      text(ranks[rank],210,mid+164,46,grad(mid+142,46,'#ffffff','#fff6cf',tint),'bold','#33133c',4)
      text(captions[rank],210,mid+214,17,cream)
      text('已收集  '+g.known+' / '+last+'  个境界',210,mid+250,14,tint)
      c.globalAlpha=sat((time-(rank===last?900:360))/330)*(.82+.17*Math.cos(time*.004))
      text(g.replay?'轻触返回图鉴':rank===last?'轻触查看战绩':'轻触或滑动继续',210,mid+307,15,'#ffffff')
      c.restore()
    }
    function panel(g,pressed){
      const mode=g.modal,cy=L.cy
      const r=g.round,daily=r.mode==='daily',finished=mode==='win'||mode==='lost'
      const h=({gallery:508,help:442,pick:480,report:465,win:356,lost:356})[mode]||272
      const top=cy-h/2
      c.fillStyle='rgba(9,29,32,.68)';c.fillRect(210-L.W/2,0,L.W,L.H)
      paper(210,cy,354,h,24)
      const titles={gallery:'境界图鉴',help:'玩法说明',restart:'重新开局？',pick:'择一门功法',report:'我的战绩',
        win:daily?'渡劫成功':'斗帝降世',lost:daily?'渡劫未成':'棋盘已满'}
      text(titles[mode],210,top+40,25,ink)
      if(!finished&&mode!=='pick'){
        register('close',354,top+36,48,48)
        icon('close',354,top+36,1,ink)
      }
      if(mode==='report'){
        at(50,top+78,.8,()=>fx.card(modes.report(r)))
        text('同样的开局和落子规则，邀好友来挑战',210,top+360,14,'#74471a')
        if(g.web)action('download',127,top+411,143,'保存战绩图',false,pressed)
        action('share',g.web?291:210,top+411,g.web?146:218,g.shareLabel,true,pressed)
      }else if(mode==='pick'){
        text('突破'+ranks[modes.levels[modes.choices(r)]]+'  ·  本局生效，可叠加',210,top+78,15,'#794722')
        modes.skills.forEach((s,i)=>{
          const y=top+150+i*106,key='skill:'+i
          register(key,210,y,315,98)
          at(210,y,pressed===key?.96:1,()=>{
            box(-156,-45,312,91,16,grad(-45,91,'#fffdf1','#ffeac0'),s.tone,1.6)
            circle(-119,0,26,s.tone,'#ffcf76',2)
            circle(-119,0,22,null,cream,.9)
            text(s.symbol,-119,1,24,cream)
            text(s.name,-51,-16,19,s.tone)
            text(r.powers[i]?'升至 '+(r.powers[i]+1)+' 级':'习得',104,-16,14,s.tone)
            text(modes.lesson(r,i),27,15,13,ink)
          })
        })
        text(['下次选择：斗王','下次选择：斗宗','本局最后一次选择'][modes.choices(r)],210,top+439,14,'#72432b')
      }else if(mode==='gallery'){
        text('已收集 '+g.known+' / '+last+'    ·    点击已解锁角色回看',210,top+75,14,'#7b5832')
        for(let n=1;n<=last;n++){
          const col=(n-1)%4,row=Math.floor((n-1)/4)
          const x=(row===2?131:91.5)+col*79,y=top+139+row*111
          if(n<=g.known){
            tile(n,x,y,70)
            register('rank'+n,x,y,78,101)
          }else{
            box(x-35,y-35,70,70,13,'#c8b995','#ab905d',1)
            const i=n-1
            c.save();c.globalAlpha=.26
            c.drawImage(images.heroes,i%4*250,Math.floor(i/4)*250,250,250,x-31,y-32,62,62);c.restore()
            circle(x,y,16,'#725e43');text('?',x,y+1,22,cream)
          }
          text(ranks[n]+' · '+2**n,x,y+52,12,n<=g.known?ink:'#816942')
        }
        action('close',210,top+462,150,'继续修炼',true,pressed)
      }else if(mode==='help'){
        const tips=['滑动棋盘，相同境界合成更高一阶。','连续合成或一步合成多组可积累连击。','经典 · 合出斗帝（2048）即获胜。',
          '修炼 · 大斗师、斗王、斗宗各选功法。','达到 12 连击，满盘可涅槃一次。','点吞噬后选牌，使用后不能撤回。','每日渡劫 · 北京时间零点更新试炼。','切换模式自动存档，战绩可邀好友同局。']
        tips.forEach((s,i)=>text(s,210,top+86+i*36,15,ink,'normal'))
        action('close',210,top+h-48,155,'知道了',true,pressed)
      }else if(finished){
        const win=mode==='win',rescue=!win&&r.mode==='cultivate'&&r.maxCombo>=12&&!r.rescued
        text(ranks[Math.max(...r.cells)]+'   ·   '+r.score+' 分',210,top+91,22,'#97461b')
        text('共 '+r.steps+' 步    /    最高连击 ×'+r.maxCombo,210,top+126,16,ink)
        text(daily?(modes.stamp(r.seed)+'  ·  '+modes.mission(r.seed).label+'   最佳 '+(g.records[r.seed]?g.records[r.seed]+' 步':'—')):
          rescue?'涅槃可清除三张最低阶角色':'已收集 '+g.known+' / '+last+' 个境界',210,top+161,14,'#7f562d')
        const second=rescue?'rescue':!win&&g.previous?'undo':'report'
        action(second,130,top+224,140,rescue?'涅槃重生':second==='undo'?'撤回':'晒战绩',false,pressed)
        action('new',290,top+224,140,'再来一局',true,pressed)
        if(second!=='report'){
          register('report',125,top+300,138,48);text('晒战绩',125,top+300,16,'#964015')
        }
        const x=second==='report'?210:285
        register('exit',x,top+300,154,48)
        text(g.friend?'回到我的棋局':r.mode==='classic'?'前往修炼':'返回经典',x,top+300,16,ink)
      }else{
        text('当前棋局将被重置',210,cy-35,21,ink)
        text('保留历史最高分和已收集的境界',210,cy+7,15,'#765636')
        action('close',136,cy+78,126,'取消',false,pressed)
        action('new',284,cy+78,126,'确认重开',true,pressed)
      }
    }
    function draw(g,now,idleMs=0,tilesOnly=false){
      const t=g.move?now-g.movedAt:Infinity
      c.save()
      c.scale(dpr*L.scale,dpr*L.scale);c.translate(L.dx/L.scale,0)
      c.lineJoin='round';c.lineCap='round'
      if(tilesOnly){
        // The idle layer never extends beyond the occupied cells.
        g.round.cells.forEach((n,i)=>{
          if(n){
            const [x,y]=pos(i,L.board)
            tile(n,x,y,83,i,idleMs)
          }
        })
        c.restore()
        return
      }
      buttons=[]
      c.drawImage(images.valley,210-L.W/2,0,L.W,L.H)
      hud(g,t,g.pressed);board(g,t,idleMs);feedback(g,t)
      if(g.aim){
        buttons=[]
        c.fillStyle='rgba(5,18,26,.75)';c.fillRect(210-L.W/2,0,L.W,L.H)
        g.round.cells.forEach((n,i)=>{
          if(!modes.canEat(g.round,n))return
          const [x,y]=pos(i,L.board)
          tile(n,x,y,83);box(x-42,y-42,84,84,14,null,gold,3)
          register('cell:'+i,x,y,88,88)
        })
        text('点选一个要吞噬的低阶角色',210,L.stats,19,cream)
        action('close',210,L.actions,145,'取消吞噬',false,'')
      }
      if(g.modal){
        buttons=[]
        if(g.modal==='reveal')reveal(g,now-g.shownAt)
        else panel(g,g.pressed)
      }
      if(g.toast&&now<g.toastUntil){
        const width=Math.max(170,Math.min(366,32+g.toast.length*16))
        const y=g.modal?L.cy-265:L.board+192
        box(210-width/2,y-23,width,46,18,'rgba(6,31,36,.92)')
        text(g.toast,210,y,16,cream)
      }
      c.restore()
    }
    return {draw,resize,hit,bounds}
  }
  exports.create=create
})(typeof module==='object'?module.exports:(window.DouView={}))
