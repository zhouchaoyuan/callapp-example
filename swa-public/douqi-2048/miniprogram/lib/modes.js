;(function(exports){
  const rules=typeof module==='object'?require('./rules'):window.DouRules
  const names={classic:'经典',cultivate:'修炼',daily:'每日渡劫'}
  const levels=[4,6,8]
  const skills=[
    {name:'焚天诀',symbol:'焚',tone:'#c54b1a',desc:'连击每满 5，焚去一个低阶角色'},
    {name:'雷霆诀',symbol:'雷',tone:'#3169aa',desc:'每 12 步，新角色额外升一阶'},
    {name:'吞天诀',symbol:'吞',tone:'#8042aa',desc:'主动移除一个角色（斗师及以下）'}
  ]
  const missions=[
    {label:'突破斗王',limit:35,rank:6},
    {label:'达成 10 连击',limit:45,combo:10},
    {label:'同时拥有两个斗灵',limit:42,pair:5},
    {label:'一步合成三组',limit:30,groups:3},
    {label:'获得 480 分',limit:50,score:480},
    {label:'突破斗皇',limit:100,rank:7},
    {label:'同时拥有两个斗王',limit:95,pair:6}
  ]
  // Days are counted from 1970-01-01 at UTC+8. Use the step as part of the
  // stream key so retries, undos and a resumed save all use the same rolls.
  const dayOf=ms=>Math.floor((ms+28800000)/86400000)
  const stamp=day=>new Date(day*86400000).toISOString().slice(5,10).replace('-','.')
  const mission=day=>missions[(day+3)%7]
  function rolls(seed,step){
    let x=(seed^Math.imul(step+1,0x9e3779b1))>>>0
    return ()=>{
      x=(x+0x6d2b79f5)>>>0
      let z=Math.imul(x^(x>>>15),1|x)
      z^=z+Math.imul(z^(z>>>7),61|z)
      return ((z^(z>>>14))>>>0)/4294967296
    }
  }
  function fresh(mode,seed){
    const r=rules.fresh()
    if(mode==='daily'){
      const rand=rolls(seed,0)
      for(let i=15;i>0;i--){
        const j=Math.floor(rand()*(i+1))
        const at=r.cells[i];r.cells[i]=r.cells[j];r.cells[j]=at
      }
    }
    return {...r,seed,mode,maxCombo:0,groups:0,powers:[0,0,0],used:0,rescued:false}
  }
  function won(r){
    const m=mission(r.seed)
    if(m.rank)return Math.max(...r.cells)>=m.rank
    if(m.combo)return r.maxCombo>=m.combo
    if(m.pair)return r.cells.filter(n=>n===m.pair).length>=2
    if(m.groups)return r.groups>=m.groups
    return r.score>=m.score
  }
  function status(r){
    if(r.mode==='daily'){
      if(won(r))return 'win'
      if(r.steps>=mission(r.seed).limit)return 'lost'
    }
    return rules.status(r.cells)
  }
  const choices=r=>r.powers.reduce((s,n)=>s+n,0)
  const needsPick=r=>r.mode==='cultivate'&&Math.max(...r.cells)>=levels[choices(r)]
  const canEat=(r,n)=>r.mode==='cultivate'&&r.powers[2]>r.used&&n>0&&n<=3
  const period=r=>[0,12,8,6][r.powers[1]]
  const fireRate=r=>[0,5,4,3][r.powers[0]]
  function advance(r,dir,random){
    const m=rules.advance(r,dir,random||rolls(r.seed,r.steps+1))
    if(!m)return null
    const next=m.round={...r,...m.round,powers:r.powers.slice(),maxCombo:Math.max(r.maxCombo,m.round.combo),groups:m.merges.length}
    if(r.mode==='cultivate'){
      const every=period(r),rate=fireRate(r)
      if(every&&next.steps%every===0){
        m.next[m.spawn]++
        m.thunder=true
      }
      if(rate&&Math.floor(next.combo/rate)>Math.floor(r.combo/rate)){
        // Do not destroy the result of a merge; the new tile is always eligible.
        const small=m.next.map((n,i)=>n&&n<=3&&!m.merges.includes(i)?n:99)
        m.burn=small.indexOf(Math.min(...small))
        m.next[m.burn]=0
      }
    }
    return m
  }
  function lesson(r,i){
    const lv=r.powers[i]
    if(!lv)return skills[i].desc
    if(i===0)return '焚去一张低阶牌所需连击 '+fireRate(r)+' → '+(fireRate(r)-1)
    if(i===1)return '新角色升阶间隔 '+period(r)+' → '+[8,6][lv-1]+' 步'
    return '额外获得一次主动吞噬机会'
  }
  function safe(mode,seed){
    return Object.prototype.hasOwnProperty.call(names,mode)&&Number.isSafeInteger(seed)&&seed>=0&&
      seed<=(mode==='daily'?100000:4294967295)
  }
  function restore(slot,mode,newSeed){
    const data=rules.load(slot||{})
    const normalize=r=>{
      if(!r)return null
      const base=fresh(mode,newSeed)
      if(!r.mode&&mode==='classic')return {...base,...r,maxCombo:r.combo}
      if(r.mode!==mode||!safe(mode,r.seed)||!Array.isArray(r.powers)||r.powers.length!==3||
        !r.powers.every(n=>Number.isInteger(n)&&n>=0&&n<=3)||choices(r)>3||
        !Number.isInteger(r.used)||r.used<0||r.used>r.powers[2])return null
      return {...base,...r}
    }
    const round=normalize(data.round)||fresh(mode,newSeed)
    const previous=normalize(data.previous)
    return {round,previous:previous&&previous.seed===round.seed?previous:null,best:data.best}
  }
  function invite(q){
    if(!q||!/^\d{1,10}$/.test(String(q.seed))||!safe(q.mode,Number(q.seed)))return null
    return {mode:q.mode,seed:Number(q.seed)}
  }
  function report(r){
    const rank=Math.max(...r.cells)
    const daily=r.mode==='daily',m=daily?mission(r.seed):null
    const title=daily?stamp(r.seed)+' 渡劫 · '+(won(r)?r.steps+' 步通关，你能更快吗？':m.limit+' 步内'+m.label+'，来试试！')
      :r.steps===0?'斗气 2048 · 来比比谁先修到斗帝！'
      :'我用 '+r.steps+' 步修到'+rules.ranks[rank]+'，最高 '+r.maxCombo+' 连击！来挑战同一局'
    return {title,query:'mode='+r.mode+'&seed='+r.seed,rank,mode:r.mode,steps:r.steps,score:r.score,combo:r.maxCombo,
      label:daily?stamp(r.seed)+' · '+m.label:names[r.mode]+'模式 · '+(status(r)==='win'?'斗帝降世':'修炼战绩'),
      result:daily&&won(r)?'渡劫成功':rules.ranks[rank]}
  }
  Object.assign(exports,{names,skills,levels,choices,lesson,mission,dayOf,stamp,fresh,status,advance,
    needsPick,canEat,period,fireRate,restore,invite,report})
})(typeof module==='object'?module.exports:(window.DouModes={}))
