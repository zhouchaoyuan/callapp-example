// One transport per game, independent of the short, retriggered merge effects.
;(function(exports){
  const normal=.60,quiet=.18
  function media(create,url){
    let player,restore
    function pause(){
      clearTimeout(restore)
      if(player)player.pause()
    }
    return {
      start(){
        if(!player){
          player=create()
          player.loop=true
          player.volume=normal
          player.src=url
        }
        if(player.paused===false)return
        player.volume=normal
        const ready=player.play()
        if(ready&&ready.catch)ready.catch(()=>{}) // retry on the next gesture
      },
      pause,
      duck(ms){
        if(!player)return
        clearTimeout(restore)
        player.volume=quiet
        restore=setTimeout(()=>{player.volume=normal},ms)
      },
      destroy(){pause();if(player&&player.destroy)player.destroy();player=null}
    }
  }
  function web(url){
    const Context=window.AudioContext||window.webkitAudioContext
    let onPlayback=()=>{}
    const fallback=media(()=>{
      const audio=new Audio()
      audio.onplaying=()=>onPlayback(enabled)
      audio.onpause=audio.onerror=()=>onPlayback(false)
      return audio
    },url)
    // Browser file URLs cannot reliably fetch/decode local assets.
    let basic=!Context||location.protocol==='file:'
    let ctx,gain,source,loading,enabled=false
    function report(){
      if(!basic)onPlayback(!!(enabled&&source&&ctx.state==='running'))
    }
    function fade(value){
      gain.gain.cancelScheduledValues(ctx.currentTime)
      gain.gain.setTargetAtTime(value,ctx.currentTime,.045)
    }
    function start(){
      enabled=true
      if(basic)return fallback.start()
      try{
        if(!ctx){
          ctx=new Context()
          ctx.onstatechange=report
          gain=ctx.createGain()
          gain.gain.value=normal
          gain.connect(ctx.destination)
        }
        // Autoplay may leave resume() pending. Retry synchronously on gestures
        // and decode in parallel so a blocked attempt never stalls the game.
        if(ctx.state!=='running')ctx.resume().catch(()=>{})
        if(source||loading)return
        loading=fetch(url).then(res=>{
          if(!res.ok)throw Error('Music unavailable')
          return res.arrayBuffer()
        }).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
          source=ctx.createBufferSource()
          source.buffer=buffer
          source.loop=true
          source.connect(gain)
          source.start()
          report()
        }).catch(()=>{
          basic=true
          if(enabled)fallback.start()
        })
      }catch{
        basic=true;fallback.start()
      }
    }
    return {
      start,
      onPlaybackChange(fn){onPlayback=fn},
      pause(){
        enabled=false
        onPlayback(false)
        if(basic)return fallback.pause()
        if(ctx){fade(normal);ctx.suspend().catch(()=>{})}
      },
      duck(ms){
        if(basic)return fallback.duck(ms)
        if(!gain||!enabled)return
        fade(quiet)
        gain.gain.setTargetAtTime(normal,ctx.currentTime+ms/1000,.16)
      }
    }
  }
  Object.assign(exports,{media,web})
})(typeof module==='object'?module.exports:(window.DouMusic={}))
