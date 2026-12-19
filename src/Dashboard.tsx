import {useEffect,useState} from 'react'
import {labels,save,watch,type Entry} from './monitor'
import './dashboard.css'

export function TestBar({run}:{run:string}){
  const [status,set]=useState('Recording test')
  useEffect(()=>{
    const failed=()=>set('Write failed. Check Firebase.')
    window.addEventListener('writeFailed',failed)
    return ()=>window.removeEventListener('writeFailed',failed)
  },[])
  return <div className="testbar">{status} <button disabled={status==='Saving…'} onClick={async()=>{
    set('Saving…')
    try{ await save('end',run); sessionStorage.removeItem('gift.run'); location.search='?dashboard' }
    catch{set('Save failed. Retry.')}
  }}>Finish &amp; view dashboard</button> <a href="?dashboard">Exit</a></div>
}

export default function Dashboard(){
  const [rows,setRows]=useState<Entry[]>([])
  const [state,setState]=useState('Connecting…')
  const [busy,setBusy]=useState(false)
  function fail(e:unknown){
    setState('Check Anonymous Auth and Firestore rules · '+(e as {code?:string})?.code)
    setBusy(false)
  }
  useEffect(()=>watch((data,cached)=>{
    setRows(data)
    setState(cached?'Waiting for server…':'Connected')
  },fail),[])
  async function start(){
    setBusy(true)
    try{
      const run=crypto.randomUUID()
      await save('start',run)
      sessionStorage.setItem('gift.run',run)
      location.search='?test='+run
    }catch(e){fail(e)}
  }
  const count=(kind:Entry['kind'])=>rows.filter(r=>r.kind===kind).length
  const runs=rows.filter(r=>r.kind==='start').map(start=>rows.filter(r=>r.run===start.run).reverse())
  const tasks=runs.filter(r=>r.some(e=>e.kind==='finder'))
  const finished=tasks.filter(r=>r.some(e=>e.kind==='product'))
  const durations=finished.map(r=>r.find(e=>e.kind==='product')!.at-r.find(e=>e.kind==='finder')!.at)
  const rate=tasks.length?Math.round(100*finished.length/tasks.length)+'%':'—'
  const avg=durations.length?Math.round(durations.reduce((a,b)=>a+b,0)/durations.length/1000)+'s':'—'
  const metrics=[['Finder runs',tasks.length],['Completion',rate],['Avg. time',avg],['Results reached',tasks.filter(r=>r.some(e=>e.kind==='results')).length],['Repeated errors',count('error')],['Hesitations',count('hesitation')],['Focus Mode',count('focus')],['High Contrast',count('contrast')]]
  return <main className="ux">
    <header><b>Gift Finder</b><span role="status">{state}</span></header>
    <h1>Usability dashboard</h1>
    <p>This browser · Latest 500 events · From Gift Finder to a recommended product</p>
    <div className="metrics">{metrics.map(([key,val])=><div key={key}>{key}<strong>{state==='Connected'?val:'—'}</strong></div>)}</div>
    <section><h2>Recent activity</h2>
    {rows.slice(0,5).map((r,i)=><div className="event" key={i}><span>{labels[r.kind]}</span><time>{new Date(r.at).toLocaleTimeString()}</time></div>)}
    {!rows.length && <p>{state==='Connected'?'Start a test to see events here.':'Waiting for Firestore data.'}</p>}</section>
    <footer><p>Start only with consent. This test sends event types, timestamps and a random test ID to Firestore. Use fictional checkout details.</p>
    <button disabled={busy||state!=='Connected'} onClick={start}>{busy?'Starting…':'Start test'}</button>
    <a href="?">Open without tracking</a></footer>
  </main>
}
