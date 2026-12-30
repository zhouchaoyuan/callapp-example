// All coordinates are in logical portrait units. Hit boxes use the same transform.
;(function(exports){
  const ink='#143b3e', cream='#fff4d4', gold='#f8d78c'
  const tau=Math.PI*2
  function primitives(c) {
    function path(x,y,w,h,r) {
      r=Math.min(r,w/2,h/2)
      c.beginPath();c.moveTo(x+r,y)
      c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
      c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
    }
    function box(x,y,w,h,r,bg,outline,lw=1){
      path(x,y,w,h,r)
      if(bg){c.fillStyle=bg;c.fill()}
      if(outline){c.lineWidth=lw;c.strokeStyle=outline;c.stroke()}
    }
    function grad(y,h,...colors){
      const g=c.createLinearGradient(0,y,0,y+h)
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
    }
    function circle(x,y,r,bg,border,lw=1){
      c.beginPath();c.arc(x,y,r,0,tau)
      if(bg){c.fillStyle=bg;c.fill()}
      if(border){c.strokeStyle=border;c.lineWidth=lw;c.stroke()}
    }
    function line(ps,col,w=1,fill){
      c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    }
    function text(s,x,y,size,color,weight='bold',stroke,lw=3){
      c.font=weight+' '+size+'px Arial, "PingFang SC", sans-serif'
      c.textAlign='center';c.textBaseline='middle'
      if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeText(String(s),x,y)}
      c.fillStyle=color;c.fillText(String(s),x,y)
    }
    function star(x,y,r,color){
      line([[x,y-r],[x+r*.24,y-r*.23],[x+r*.84,y],[x+r*.24,y+r*.23],[x,y+r],[x-r*.24,y+r*.23],[x-r*.84,y],[x-r*.24,y-r*.23]],null,1,color)
    }
    function at(x,y,scale,fn,rot=0) {
      c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);fn();c.restore()
    }
    function icon(key,x,y,s=1,color=ink){
      at(x,y,s,()=>{
        const dark='#713c1b'
        if(key==='sound'||key==='mute'){
          line([[-11,-4],[-7,-4],[0,-10],[0,10],[-7,4],[-11,4]],color,1.6,color)
          if(key==='mute'){
            line([[5,-4],[12,4]],color,2.8);line([[5,4],[12,-4]],color,2.8)
          }else for(const r of [7,12]){
            c.beginPath();c.arc(-1,0,r,-.76,.76);c.strokeStyle=color;c.lineWidth=2.45;c.stroke()
          }
        }else if(key==='music'){
          line([[-6,6],[-6,-7],[8,-10],[8,3]],color,2.8)
          line([[-6,-4],[8,-7]],color,2.3)
          for(const [x,y] of [[-9,7],[5,4]])at(x,y,1,()=>{
            c.scale(1.25,.9);circle(0,0,4,color)
          },-.4)
        }else if(key==='help'){
          text('?',0,1,27,color,'900')
        }else if(key==='undo'||key==='restart'){
          if(key==='restart'){
            c.beginPath();c.arc(0,1,9.2,-2.35,2.99);c.strokeStyle=color;c.lineWidth=3.3;c.stroke()
            line([[-7,-11],[-8,-3],[-.5,-5]],color,2,color)
          } else {
            line([[-11,-3],[-2,-11],[-2,4]],color,1.2,color)
            c.beginPath();c.moveTo(-3,-7);c.quadraticCurveTo(13,-6,11,10)
            c.quadraticCurveTo(7,0,-3,0);c.closePath();c.fillStyle=color;c.fill()
          }
        }else if(key==='book'){
          for(const side of [-1,1]){
            c.save();c.scale(side,1)
            line([[0,-7],[5,-10],[12,-10],[12,8],[6,8],[0,11]],color,1.9,'#fff5cd')
            line([[3,-3],[8,-4]],'#b55328',1.6);line([[3,1],[8,0]],'#b55328',1.6);c.restore()
          }
        }else if(key==='crown'){
          line([[-12,-7],[-6,-2],[0,-10],[6,-2],[12,-7],[9,6],[-9,6]],dark,1.55,grad(-10,18,'#fff995','#ffbf26','#f3960e'))
          box(-9,6,18,4,2,'#ffcf39',dark,1.55)
          for(const i of [-1,0,1])circle(i*12,i?-7:-10,2,'#ffdb57',dark,1.3)
          line([[0,-4],[2.6,0],[0,4],[-2.6,0]],dark,1,'#eb532c')
        }else if(key==='fire'){
          c.beginPath();c.moveTo(-2,-13);c.bezierCurveTo(6,-9,3,-6,6,-3)
          c.lineTo(8,-7);c.bezierCurveTo(18,13,-7,18,-10,6)
          c.quadraticCurveTo(-12,1,-7,-5);c.lineTo(-6,-1);c.quadraticCurveTo(0,-6,-2,-13)
          c.fillStyle=grad(-10,21,'#ffb51d','#ff5420','#e43c18');c.fill()
          c.strokeStyle='#8d3918';c.lineWidth=1.4;c.stroke()
          c.beginPath();c.moveTo(0,-2);c.bezierCurveTo(10,8,-4,15,-5,6);c.quadraticCurveTo(-5,5,0,-2)
          c.fillStyle='#ffe968';c.fill()
        }else if(key==='report'){
          for(const [i,h] of [[-8,12],[0,21],[8,16]])box(i-3,10-h,6,h,2,color)
        }else if(key==='classic'){
          for(const x of [-10,1])for(const y of [-10,1])box(x,y,9,9,2,color)
        }else if(key==='daily'){
          line([[3,-12],[-9,2],[-1,2],[-4,12],[10,-3],[2,-3]],color,1.2,color)
        }else if(key==='close'){
          line([[-6,-6],[6,6]],color,2.6);line([[-6,6],[6,-6]],color,2.6)
        }
      })
    }
    return {path,box,grad,circle,line,text,star,at,icon}
  }
  function layout(w,h,safe){
    const top=safe.top||0,bottom=safe.bottom||0
    const scale=Math.min(w/420,(h-top-bottom)/730)
    const span=(h-top-bottom)/scale
    const extra=Math.min(180,span-730)
    const offset=top/scale+(span-730-extra)/2
    const title=offset+40+extra*.15
    const tabs=offset+104+extra*.23
    const stats=offset+165+extra*.31
    const board=offset+208+extra*.39
    const hint=board+417+extra*.05
    const actions=board+475+extra*.10
    return {scale,dx:(w-420*scale)/2,top:top/scale,bottom:bottom/scale,
      title,tabs,stats,board,hint,actions,H:h/scale,W:w/scale,cy:(h+top-bottom)/(2*scale)}
  }
  function pos(i,board){
    return [74.25+90.5*(i%4),board+56.25+90.5*Math.floor(i/4)]
  }
  Object.assign(exports,{primitives,layout,pos,ink,gold,cream,tau})
})(typeof module==='object'?module.exports:(window.DouDraw={}))
