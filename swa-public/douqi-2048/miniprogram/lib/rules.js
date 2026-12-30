// Cell values are ranks, not points. Zero means empty; 2^rank is the tile value.
;(function (exports) {
  const ranks = ['','斗之气','斗者','斗师','大斗师','斗灵','斗王','斗皇','斗宗','斗尊','斗圣','斗帝']
  const last = ranks.length - 1
  const directions = ['left','right','up','down']
  const start = [0,1,0,2, 2,1,0,0, 0,3,3,0, 1,0,0,2]
  function fresh() {
    return {cells:start.slice(),score:0,combo:0,steps:0}
  }

  // Always read from the leading edge. A consumed pair cannot merge again this turn.
  function slide(cells, direction) {
    if (!directions.includes(direction)) throw Error('Unknown direction')
    const vertical = direction === 'up' || direction === 'down'
    const reverse = direction === 'right' || direction === 'down'
    const next = Array(16).fill(0), paths = [], merges = []
    let gain = 0
    for (let line=0; line<4; line++) {
      const index = i => {
        const offset = reverse ? 3-i : i
        return vertical ? offset*4+line : line*4+offset
      }
      const src = [0,1,2,3].map(index).filter(i=>cells[i])
      for (let i=0, dest=0; i<src.length; i++,dest++) {
        const from = src[i], to = index(dest), rank = cells[from]
        paths.push({from,to,rank})
        next[to] = rank
        if (rank < last && cells[src[i+1]] === rank) {
          paths.push({from:src[++i],to,rank})
          next[to]++
          gain += 2 ** next[to]
          merges.push(to)
        }
      }
    }
    return {next,paths,merges,gain,changed:paths.some(p=>p.from!==p.to)}
  }
  function status(cells) {
    if (cells.includes(last)) return 'win'
    if (cells.includes(0)) return ''
    for (let i=0;i<16;i++) {
      if ((i%4!==3 && cells[i]===cells[i+1]) || cells[i]===cells[i+4]) return ''
    }
    return 'lost'
  }
  function advance(round, dir, random=Math.random) {
    const move = slide(round.cells,dir)
    if (!move.changed) return null
    const empty = []
    move.next.forEach((v,i)=>{if(!v) empty.push(i)})
    move.spawn = empty[Math.floor(random()*empty.length)]
    move.next[move.spawn] = random()<0.9 ? 1 : 2
    move.round = {
      cells:move.next, score:round.score+move.gain, steps:round.steps+1,
      combo:move.merges.length ? round.combo+move.merges.length : 0
    }
    return move
  }
  function valid(g) {
    return g && Array.isArray(g.cells) && g.cells.length===16 && g.cells.some(Boolean) &&
      g.cells.every(n=>Number.isInteger(n)&&n>=0&&n<=last) &&
      [g.score,g.combo,g.steps].every(n=>Number.isSafeInteger(n)&&n>=0)
  }
  function load(saved={}) {
    const round = valid(saved.round) ? saved.round : fresh()
    return {
      round, previous: valid(saved.previous) && saved.previous.steps+1===round.steps ? saved.previous : null,
      best: Math.max(round.score,Number.isSafeInteger(saved.best)?saved.best:0),
      known: Math.max(3,...round.cells,Number.isInteger(saved.known)&&saved.known<=last?saved.known:0),
      sound:saved.sound!==false
    }
  }
  Object.assign(exports,{ranks,last,fresh,slide,status,advance,load})
})(typeof module==='object'?module.exports:(window.DouRules={}))
