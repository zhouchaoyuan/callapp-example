;(function(exports){
  const wxModule=typeof module==='object'
  const rules=wxModule?require('./rules'):window.DouRules
  const modes=wxModule?require('./modes'):window.DouModes
  const view=wxModule?require('./view'):window.DouView
  const files={valley:wxModule?'valley-wx.jpg':'valley.jpg',ranks:'ranks.jpg',heroes:'heroes.png',title:'title.png'}
  function preload(makeImage,root){
    const images={}
    return Promise.all(Object.keys(files).map(key=>new Promise((resolve,reject)=>{
      const img=makeImage()
      img.onload=()=>{images[key]=img;resolve()}
      img.onerror=()=>reject(Error(files[key]))
      img.src=root+files[key]
    }))).then(()=>images)
  }
  function start(canvas,images,platform){
    const v=view.create(canvas,images),clock=platform.clock||Date.now
    const today=()=>modes.dayOf(clock()),seed=()=>Math.floor(Math.random()*4294967296)
    const old=platform.load()||{},data=rules.load(old)
    const slots=old.slots||{classic:old}
    const g={known:data.known,sound:data.sound,records:old.records||{},web:!!platform.web,
      shareLabel:platform.shareLabel||'分享战绩'}
    // Respect a previous all-sound mute when upgrading older saves.
    g.music=old.music==null?data.sound:old.music===true
    g.listening=false
    const music=platform.music
    if(music&&music.onPlaybackChange)music.onPlaybackChange(playing=>{
      if(g.listening===playing)return
      g.listening=playing
      request()
    })
    function listen(){
      if(!active||!g.music||!music)return
      if(!music.onPlaybackChange)g.listening=true
      music.start()
    }
    let frame=null,active=false,drag=null,queued='',pending='',soundDue=false
    let idleStart=null,lastIdle=0,fullDraw=true
    const idleEnabled=platform.idleMotion!==false
    let slot,home='classic',returnTo=''
    const end=()=>modes.status(g.round)
    const nextPanel=()=>end()||(modes.needsPick(g.round)?'pick':'')
    function save(){
      const {round,previous,best,known,sound,records}=g
      slots[slot]={round,previous,best}
      platform.save({round,previous,best,known,sound,music:g.music,records,slots,slot,home})
    }
    function clear(){
      idleStart=null;lastIdle=0
      g.move=null;g.pressed='';g.toast='';g.aim=false
      pending='';queued='';soundDue=false;drag=null
    }
    function select(key,challenge){
      clear()
      slot=key
      if(slot!=='friend')home=key
      g.friend=slot==='friend'
      const mode=g.friend?challenge.mode:key
      const s=mode==='daily'?today():seed()
      const current=slots[key]
      Object.assign(g,modes.restore(current,mode,s))
      if(g.friend&&(!current||g.round.seed!==challenge.seed||g.round.mode!==challenge.mode)){
        g.round=modes.fresh(mode,challenge.seed);g.previous=null;g.best=0
      }
      if(!g.friend&&mode==='daily'&&g.round.seed!==s){
        g.round=modes.fresh(mode,s);g.previous=null;g.best=0
      }
      g.known=Math.max(g.known,...g.round.cells)
      g.modal=nextPanel()
      save();request()
    }
    const friend=old.slots&&old.slots.friend&&modes.invite(old.slots.friend.round)
    if(old.slot==='friend'&&friend){
      home=modes.names[old.home]?old.home:'classic'
      select('friend',friend)
    }else select(['daily','cultivate','classic'].includes(old.slot)?old.slot:'classic')
    function enter(q){
      const challenge=modes.invite(q)
      if(!challenge)return
      if(challenge.mode==='daily'&&challenge.seed===today())select('daily')
      else select('friend',challenge)
    }
    if(platform.query)enter(platform.query)
    function play(name){
      if(!g.sound)return
      if(g.listening&&music&&(name==='unlock'||name==='ascend'))music.duck(name==='ascend'?2000:1050)
      platform.sound(name)
    }
    function request(idle=false){
      if(!idle)fullDraw=true
      if(active&&frame===null)frame=platform.raf(update)
    }
    function toast(s){g.toast=s;g.toastUntil=clock()+1300;request()}
    function update(){
      frame=null
      if(!active)return
      const now=clock()
      if(!fullDraw){
        const elapsed=now-idleStart
        // Cap decorative animation at 30 fps. Interaction always bypasses the cap.
        if(elapsed>0&&Math.floor(elapsed*.03)>Math.floor(lastIdle*.03)){
          lastIdle=elapsed
          v.draw(g,now,lastIdle,true)
        }
        request(true)
        return
      }
      if(g.move){
        const elapsed=now-g.movedAt
        if(soundDue&&elapsed>=110){
          soundDue=false;play(g.round.combo>1?'combo':'merge')
        }
        if(pending&&elapsed>=(g.round.combo>=2?810:520)){
          g.modal=pending;pending='';g.move=null;drag=null;g.pressed=''
          g.shownAt=now
          if(g.modal==='reveal')play(g.reveal===rules.last?'ascend':'unlock')
        }else if(queued&&elapsed>=205){
          const next=queued;queued='';step(next)
        }else if(elapsed>960)g.move=null
      }
      if(g.toast&&now>=g.toastUntil)g.toast=''
      const floating=idleEnabled&&!g.move&&!g.modal&&!g.aim&&!g.toast
      if(!floating||idleStart===null){
        idleStart=floating?now+280:null
        lastIdle=0
      }
      v.draw(g,now,lastIdle)
      if(platform.shareBox)platform.shareBox(g.modal==='report'?v.bounds('share'):null)
      if(g.move||g.toast||g.modal==='reveal')request()
      else if(floating){
        fullDraw=false
        request(true)
      }
    }
    function step(dir){
      if(g.modal||pending||g.aim)return
      if(slot==='daily'&&g.round.seed!==today()){select('daily');toast('新一天的挑战已开启');return}
      if(g.move&&clock()-g.movedAt<205){queued=dir;return}
      const m=modes.advance(g.round,dir,platform.random)
      if(!m)return
      m.fromIdle=lastIdle
      g.previous=g.round;g.move=m;g.round=m.round
      g.toast='';g.movedAt=clock()
      g.best=Math.max(g.best,g.round.score)
      const peak=Math.max(...m.next)
      // The gallery spans games, but each run celebrates its own milestones.
      if(peak>Math.max(...g.previous.cells)){
        g.discovery=peak>g.known
        g.known=Math.max(g.known,peak)
        g.reveal=peak;g.replay=false
        pending='reveal'
      }else pending=nextPanel()
      if(g.round.mode==='daily'&&end()==='win'){
        const day=g.round.seed
        g.records[day]=Math.min(g.records[day]||Infinity,g.round.steps)
      }
      soundDue=!!m.gain
      if(!soundDue)play('slide')
      if(m.round.combo>=5&&platform.vibrate)platform.vibrate()
      save();request()
    }
    function dismiss(dir){
      if(g.modal!=='reveal'||clock()-g.shownAt<(g.reveal===rules.last?900:330))return
      g.modal=g.replay?'gallery':nextPanel()
      if(dir&&!g.modal)step(dir)
      request()
    }
    function shareData(){return modes.report(g.round)}
    function button(key){
      if(!key||pending)return
      queued=''
      const r=g.round
      if(key==='music'){
        g.music=!g.listening
        if(g.music)listen()
        else {g.listening=false;if(music)music.pause()}
        save();toast(g.music?'音乐已开启':'音乐已关闭')
        return
      }
      if(key==='sound'){
        g.sound=!g.sound;save()
        if(!g.sound&&platform.silence)platform.silence()
        toast(g.sound?'音效已开启':'音效已关闭')
      }else if(key==='help'||key==='restart')g.modal=key
      else if(key==='book')g.modal='gallery'
      else if(key==='report'){
        returnTo=g.modal;g.modal='report'
        if(platform.prepare)platform.prepare(shareData())
      }else if(key==='share'||key==='download'){
        if(platform.share)platform.share(key,shareData(),toast)
      }else if(key==='close'){
        if(g.aim)g.aim=false
        else g.modal=g.modal==='report'?returnTo:''
      }else if(key==='exit')select(g.friend?home:slot==='classic'?'cultivate':'classic')
      else if(key.startsWith('mode:')){
        const mode=key.slice(5)
        if(slot!==mode||mode==='daily'&&r.seed!==today())select(mode)
      }else if(key.startsWith('skill:')&&g.modal==='pick'){
        const i=Number(key.slice(6))
        r.powers[i]++;g.modal=nextPanel();save();toast('习得 '+modes.skills[i].name)
      }else if(key==='eat'){
        if(!r.cells.some(n=>modes.canEat(r,n)))return toast('没有可吞噬的低阶角色')
        g.aim=true
      }else if(key.startsWith('cell:')&&g.aim){
        const i=Number(key.slice(5))
        if(modes.canEat(r,r.cells[i])){
          r.cells[i]=0;r.used++;g.aim=false;g.move=null
          g.previous=null;save();toast('吞噬成功')
        }else toast('请选择斗师或更低阶角色')
      }else if(key==='rescue'&&g.modal==='lost'&&r.mode==='cultivate'&&!r.rescued&&r.maxCombo>=12){
        const byRank=r.cells.map((n,i)=>i).sort((a,b)=>r.cells[a]-r.cells[b])
        for(const i of byRank.slice(0,3))r.cells[i]=0
        r.rescued=true;r.combo=0;g.previous=null;g.modal='';save();toast('涅槃重生 · 清除三张牌')
      }else if(key==='new'||key==='undo'){
        if(key==='undo'&&!g.previous)return toast('暂无可撤回的步数')
        clear()
        if(key==='undo')g.round=g.previous
        else g.round=modes.fresh(r.mode,g.friend?r.seed:slot==='daily'?today():seed())
        g.previous=null;g.modal=nextPanel();save()
      }else if(key.startsWith('rank')){
        g.reveal=Number(key.slice(4));g.replay=true;g.shownAt=clock();g.modal='reveal'
        play(g.reveal===rules.last?'ascend':'unlock');request();return
      }
      play('tap');request()
    }
    function direction(dir){
      if(!active)return
      listen()
      if(g.modal==='reveal')dismiss(dir)
      else step(dir)
    }
    function input(phase,x,y){
      if(!active)return
      if(phase==='down'){
        drag={x,y,key:v.hit(x,y),modal:g.modal}
        if(drag.key!=='music'&&drag.key!=='sound')listen()
        g.pressed=drag.key;request();return
      }
      if(phase==='up'&&(!drag||(drag.key!=='music'&&drag.key!=='sound')))listen()
      if(!drag)return
      const {key,modal}=drag,dx=x-drag.x,dy=y-drag.y
      const swiped=Math.max(Math.abs(dx),Math.abs(dy))>=18
      if(phase==='move'&&!swiped)return
      drag=null;g.pressed='';request()
      if(phase==='cancel'||modal!==g.modal)return
      if(swiped){
        if(!key)direction(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))
      }else if(modal==='reveal')dismiss()
      else if(key===v.hit(x,y))button(key)
    }
    function hide(){
      active=false;drag=null;g.pressed='';queued='';idleStart=null;lastIdle=0
      if(frame!==null)platform.cancel(frame)
      frame=null
      if(platform.silence)platform.silence()
      if(music)music.pause()
    }
    return {
      input,direction,hit:v.hit,hide,enter,shareData,listen,
      show(){
        active=true
        if(g.web||g.listening)listen()
        if(slot==='daily'&&g.round.seed!==today())select('daily')
        request()
      },
      resize(...args){v.resize(...args);request()},
      back(){if(g.modal==='reveal')dismiss();else if(g.aim||['report','gallery','help','restart'].includes(g.modal))button('close')},
      score:()=>g.round.score
    }
  }
  Object.assign(exports,{preload,start})
})(typeof module==='object'?module.exports:(window.DouSession={}))
