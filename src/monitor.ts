import { initializeApp } from 'firebase/app'
import { getAuth, signInAnonymously } from 'firebase/auth'
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot } from 'firebase/firestore'
export const app=initializeApp({
  apiKey:"AIzaSyAEvgwTi0rjCOlW8GJs416qmoLnbu_O2jw",
  authDomain:"gift-finder-cdc62.firebaseapp.com",
  projectId:"gift-finder-cdc62",
  appId:"1:33950842909:web:852d368ca0caff54d686f4"
})
export const labels = {start:'Test started', finder:'Gift Finder', results:'Results', product:'Recommended gift opened', hesitation:'Hesitation', error:'Repeated error', focus:'Focus Mode', contrast:'High Contrast', end:'Test ended'}
type Kind=keyof typeof labels
export type Entry={kind:Kind, run:string, at:number}
let connection: ReturnType<typeof connect> | undefined
async function connect(){
  const auth=getAuth(app)
  await auth.authStateReady()
  const user=auth.currentUser ?? (await signInAnonymously(auth)).user
  return collection(getFirestore(app),'testers',user.uid,'events')
}
function events(){ return connection ??= connect() }
export function watch(receive:(rows:Entry[], cached:boolean)=>void,fail:(e:unknown)=>void){
  let closed=false
  let stop:(()=>void)|undefined
  events().then(ref=>{
    if(closed)return
    stop=onSnapshot(query(ref,orderBy('created','desc'),limit(500)),{includeMetadataChanges:true},snap=>{
      receive(snap.docs.map(d=>d.data() as Entry),snap.metadata.fromCache || snap.metadata.hasPendingWrites)
    },fail)
  }).catch(fail)
  return ()=>{closed=true;stop?.()}
}
export async function save(kind:Kind,run:string){
  const at=Date.now()
  await addDoc(await events(),{kind,run,at,created:serverTimestamp()})
}
export function track(kind:Kind){
  const run=new URLSearchParams(location.search).get('test')
  if(run && run===sessionStorage.getItem('gift.run')) void save(kind,run).catch(()=>{
    window.dispatchEvent(new Event('writeFailed'))
  })
}
