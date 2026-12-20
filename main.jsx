import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Gift,History,RotateCcw,VolumeX,Volume2,X} from 'lucide-react'
import '@fontsource/great-vibes/latin-400.css'
import './style.css'
import {numbers,key,read,update} from './draw'

const range = n=>Array.from({length:n},(_,i)=>i)
const snow = range(88).map(i=><i key={i} style={{left:Math.random()*100+'%',width:1+Math.random()*4,animationDuration:9+Math.random()*17+'s',animationDelay:-Math.random()*26+'s'}}/>)
const lights = range(35).map(i=>{
  const y=30+Math.random()*44
  return <i key={i} style={{left:50+(Math.random()-.5)*(y-24)*.62+'%',top:y+'%',animationDelay:-i*.27+'s'}}/>
})
function present(n){
  const i=n-100, row=Math.floor(i/17), col=i%17
  const type=(i*5+row*2)%9
  return {left:((col-8)*5.7+(row===1?2:0)+50)+'%',bottom:(2-row)*17+Math.sin(i*8)*5+Math.abs(col-8)*1.25+'%',
    width:(6.5+Math.cos(i*4)*1.6+row*.36)+'%',height:(48+Math.sin(i*4)*13+row*3)+'%',
    backgroundPosition:(type%3)*50+'% '+Math.floor(type/3)*50+'%'}
}
let audio
function bells(){
  audio ??= new AudioContext()
  ;[659,784,988,1318].forEach((hz,i)=>{
    const tone=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime+i*.14
    tone.frequency.value=hz
    gain.gain.setValueAtTime(.085,t)
    gain.gain.exponentialRampToValueAtTime(.0001,t+1)
    tone.connect(gain).connect(audio.destination)
    tone.start(t)
    tone.stop(t+1)
  })
}
function saved(){
  try{return read()}catch{return null}
}
function App(){
  const [used,setUsed]=useState(saved)
  const [sound,setSound]=useState(false)
  const [panel,setPanel]=useState('')
  const [winner,setWinner]=useState(null)
  const busy=useRef(false), dialog=useRef()
  const count=used?.length??0
  const done=count===numbers.length
  const blocked=done||!used||!!panel
  useEffect(()=>{
    function sync(e){if(!e.key||e.key===key)setUsed(saved())}
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  useEffect(()=>{
    if(panel) dialog.current.showModal()
    else dialog.current.close()
  },[panel])
  function close(){
    if(panel==='opening')return
    setPanel('')
    busy.current=false
  }
  async function change(reset=false){
    if(busy.current||(!reset&&blocked))return
    busy.current=true
    try{
      const commit=()=>{
        if(!reset&&read().length===51){setUsed(read());close();return}
        const next=update(reset)
        setUsed(next)
        if(reset){close();return}
        setWinner(next.at(-1))
        setPanel('opening')
        setTimeout(()=>setPanel('result'),matchMedia('(prefers-reduced-motion: reduce)').matches?10:1250)
        if(sound)bells()
      }
      if(navigator.locks)await navigator.locks.request(key,commit)
      else commit()
    }catch{setPanel('error');busy.current=false}
  }
  const draw=()=>change()
  return <main>
    <div className="scene"><div className="lights">{lights}</div>
      <button className="tree" aria-label="Elegir un regalo del árbol" disabled={blocked} onClick={draw}/>
    </div>
    <div className="snow">{snow}</div>
    <nav>
      <button title="Sonido" aria-label="Sonido" aria-pressed={sound} onClick={()=>{if(!sound)bells();setSound(!sound)}}>{sound?<Volume2/>:<VolumeX/>}</button>
      <button onClick={()=>setPanel('history')}><History/> Historial</button>
      <button title="Reiniciar sorteo" aria-label="Reiniciar sorteo" onClick={()=>setPanel('reset')}><RotateCcw/></button>
    </nav>
    <header><h1>Sorteo de Navidad</h1><p>Abre un regalo y descubre tu número de la suerte</p></header>
    <div className="pile">{numbers.filter(n=>!used?.includes(n)).map(n=>
      <button key={n} tabIndex={-1} aria-label="Elegir regalo aleatorio" disabled={blocked} style={present(n)} onClick={draw}/>)}</div>
    <section>
      {!used?<button onClick={()=>setPanel('reset')}>Datos ilegibles. Reiniciar sorteo</button>:done?<strong>¡Todos los regalos han sido repartidos! ¡Feliz Navidad! 🎄</strong>:
      <button className="primary" disabled={blocked} onClick={draw}><Gift/>¡Elegir mi regalo!</button>}
      <footer aria-live="polite"><span><b>{count}</b> de 51 repartidos</span><progress max="51" value={count} aria-label="Progreso"/><span><b>{51-count}</b> disponibles</span></footer>
    </section>
    <dialog ref={dialog} aria-label="Sorteo de Navidad" onCancel={e=>{e.preventDefault();close()}}>
      {panel==='opening'?<div className="opening" style={{backgroundPosition:present(winner).backgroundPosition}}><div/></div>:
      panel==='result'?<>
        <div className="confetti">{range(58).map(i=><i key={i} style={{left:i*1.73+'%',animationDelay:Math.random()*.6+'s'}}/>)}</div>
        <div className="card"><img src="/tarjeta.png" alt="Tu número de la suerte"/><b>{winner}</b></div>
        <button onClick={close}>Continuar</button></>:
      <article><button aria-label="Cerrar" onClick={close}><X/></button>
        {panel==='history'?<><h2>Historial del sorteo</h2>{count?<ol>{used.map(n=><li key={n}>{n}</li>)}</ol>:'Todavía no se ha repartido ningún regalo.'}</>:
        panel==='reset'?<><h2>¿Reiniciar el sorteo?</h2><p>Se borrará el historial y volverán los 51 regalos.</p>
        <div><button onClick={close}>Cancelar</button><button className="primary" onClick={()=>change(true)}>Reiniciar</button></div></>:
        <p>No se pudo guardar el sorteo. Comprueba el almacenamiento del navegador.</p>}
      </article>}
    </dialog>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
