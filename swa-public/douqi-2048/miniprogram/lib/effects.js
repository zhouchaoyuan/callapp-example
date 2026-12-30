;(function(exports){
  const {primitives,tau,ink,cream,gold}=typeof module==='object'?require('./draw'):window.DouDraw
  const tones=[[],['#46adff','#10274b'],['#37e2a9','#0a393a'],['#b48aff','#371958'],['#ff834f','#591a36'],
    ['#34d9fb','#132965'],['#ffb52e','#692b17'],['#ffd379','#492038'],['#7af8ff','#162444'],
    ['#c469ff','#300e52'],['#ffcd74','#572664'],['#ffcf44','#731600']]
  function create(c,images){
    const {box,grad,circle,line,text,star,at}=primitives(c)
    function sky(n,t,mid,L,tint){
      const [light,deep]=tones[n]
      const bg=c.createRadialGradient(210,mid,10,210,mid,L.H*.59)
      bg.addColorStop(0,light);bg.addColorStop(.58,deep);bg.addColorStop(1,'#0b061e')
      c.save();c.globalAlpha*=.95
      c.fillStyle=bg;c.fillRect(210-L.W/2,0,L.W,L.H)
      const rise=1-(1-Math.min(1,t/680))**3
      at(210,mid,1,()=>{
        const length=Math.hypot(L.W,L.H)
        c.save();c.globalAlpha*=.22
        c.rotate(t*.00013)
        for(let i=0;i<19;i++){
          c.rotate(tau/19)
          line([[0,0],[length,-length*.058],[length,length*.058]],null,1,light)
        }
        c.restore()
        if(n===3||n===5||n===9||n===10){
          for(let k=0;k<4;k++)at(0,0,rise,()=>{
            c.scale(1,.37+.1*k)
            circle(0,0,155+9*k,null,tint,1.8)
            const a=t*.002+k*1.56,r=155+9*k
            star(Math.cos(a)*r,Math.sin(a)*r,13,cream)
          },t*.00028+k*.85)
        }
        if(n===4||n===11){
          for(let j=0;j<32;j++){
            const f=(j*.39+t*.00065)%1
            at(Math.sin(j*23)*174,123-f*240,Math.sin(f*Math.PI)*rise,()=>{
              c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-31,5,0,-17,-8,-51)
              c.bezierCurveTo(12,-26,22,1,0,12);c.fillStyle=grad(-45,53,'#ff4538','#ffa322','#fff8a5');c.fill()
            },Math.sin(t*.005+j)*.5)
          }
        }
        if(n===6||n===10||n===11){
          for(const side of [-1,1]){
            c.save();c.scale(side*rise,1)
            c.rotate(Math.sin(t*.004)*.065)
            for(let i=0;i<9;i++){
              const x=207-6*i,y=-156+28*i
              c.beginPath();c.moveTo(60,63)
              c.quadraticCurveTo(116,y+68,x,y);c.quadraticCurveTo(x-12,y+96,60,75)
              c.fillStyle=grad(y,Math.max(60,125-y),'#fffce0',n===10?'#dcb1ff':'#ffe265','#ba532a')
              c.fill();c.strokeStyle='#ffefb8';c.lineWidth=1.5;c.stroke()
            }
            c.restore()
          }
        }
        if(n===7||n===8||n===11){
          for(let j=0;j<8;j++){
            const points=[]
            for(let k=0;k<=13;k++){
              const r=82+k*17,a=j*tau/8+.11*Math.sin(20*j+8*k+Math.floor(t/160)*.8)
              points.push([r*Math.cos(a),r*Math.sin(a)])
            }
            c.save();c.globalAlpha*=.45+.42*Math.sin(j+t*.011)
            line(points,n===8?'#09112b':'#f89535',n===8?9:6)
            line(points,n===8?'#77ffff':'#fffce2',1.8);c.restore()
          }
        }
        if(n===11)at(0,0,rise,()=>{
          for(let i=76;i>=0;i--){
            const a=i*.067,r=155+12*Math.sin(5*a+t*.004)
            const x=Math.cos(a)*r,y=Math.sin(a)*r
            circle(x,y,(1-i/89)*12,'#ffb519','#ffe068',1)
            if(i%2===0)star(x*1.07,y*1.07,10-i/9,'#ffee92')
          }
          at(155+12*Math.sin(t*.004),0,1,()=>{
            for(const d of [-1,1]){
              line([[d*5,0],[d*24,23],[d*19,5],[d*24,8],[d*10,-12]],'#fff5a2',2,'#ef9d19')
              line([[d*6,2],[d*10,21],[d*7,30]],cream,2.8)
            }
            line([[-15,0],[0,10],[15,0],[9,-10],[7,-24],[-7,-24],[-10,-10]],'#fff7ad',2,'#ffbc26')
            for(const d of [-1,1])circle(7*d,-7,2.5,'#ac210b')
          })
        },-t*.00175)
      })
      c.restore()
    }
    function card(info){
      // 400 × 320: identical artwork for the on-screen card, PNG and WeChat cover.
      c.save()
      c.lineJoin='round';c.lineCap='round'
      c.drawImage(images.valley,0,0,400,320)
      box(4,4,392,312,14,null,'#f8d992',4)
      box(10,10,380,300,10,null,'#916438',1)
      c.drawImage(images.title,113,11,174,59)
      box(86,69,228,29,14,ink,gold,1.6)
      text(info.label,200,84,16,cream)
      const i=info.rank-1
      c.drawImage(images.heroes,i%4*250,Math.floor(i/4)*250,250,250,42,98,126,126)
      text(info.result,265,145,32,ink,'bold',cream,4)
      text('第 '+info.rank+' 阶  ·  '+2**info.rank,265,186,18,'#823512','bold',cream,3)
      box(25,225,350,70,14,'#143b3e',gold,2)
      ;['本局得分','修炼步数','最高连击'].forEach((s,j)=>{
        const x=86+j*114
        if(j)line([[x-57,238],[x-57,281]],'#ae9965',1)
        text(s,x,244,14,gold)
        text([info.score,info.steps,'×'+info.combo][j],x,272,24,'#fff9e2','900')
      })
      c.restore()
    }
    return {sky,card}
  }
  function render(canvas,images,info){
    canvas.width=1000;canvas.height=800
    const ctx=canvas.getContext('2d')
    ctx.save();ctx.scale(2.5,2.5);create(ctx,images).card(info);ctx.restore()
    return canvas
  }
  Object.assign(exports,{create,render})
})(typeof module==='object'?module.exports:(window.DouEffects={}))
