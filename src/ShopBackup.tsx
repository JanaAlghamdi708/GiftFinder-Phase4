import { useState } from 'react'
import { readShop, writeShop, shoppingData, type Shopping } from './shopCloud'
import type { CartItem } from './utils/cart'
import type { Order } from './utils/orders'

type Props = {
  cart: CartItem[]
  favorites: string[]
  orders: Order[]
  restore: (items: CartItem[], ids: string[]) => void
}
export default function ShopBackup({cart,favorites,orders,restore}: Props) {
  const [busy,setBusy] = useState(false)
  const [status,setStatus] = useState('')
  const [history,setHistory] = useState<Shopping['orders']>()
  const [preview,setPreview] = useState<Shopping|null>(null)
  const [saved,setSaved] = useState('')
  const data = shoppingData(cart,favorites,orders)
  const current = JSON.stringify(data)
  async function act(save:boolean) {
    if (busy) return
    if (save && !window.confirm('Replace this browser’s cloud cart and favorites with the current selection and save recent order summaries?')) return
    setBusy(true)
    setStatus(save ? 'Saving…' : 'Loading…')
    setPreview(null)
    setHistory(undefined)
    try {
      if (save) {
        setHistory(await writeShop(data))
        setSaved(current)
        setStatus('Saved to Firestore.')
      } else {
        const result = await readShop()
        if (result) {
          setHistory(result.orders)
          setPreview(result)
          setStatus('Cloud copy loaded.')
        } else setStatus('No backup found for this browser.')
      }
    } catch {
      setStatus('Cloud unavailable. Check your connection and Firestore permissions. Your local data is unchanged.')
    } finally { setBusy(false) }
  }
  const button = {background:'#502260',color:'white',padding:'10px 15px',borderRadius:18,border:0,fontWeight:700,minHeight:44,cursor:'pointer'}
  return <details style={{margin:'12px 0',padding:'12px 14px',border:'1px solid currentColor',borderRadius:16,fontSize:14,lineHeight:1.45}}>
    <summary style={{cursor:'pointer',fontWeight:700}}>Cloud backup</summary>
    <p>Manually save your cart, favorites and last 20 order summaries. Notes, delivery and payment details stay on this device. The backup is shared by demo profiles in this browser. Clearing site data can remove access.</p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
      <button type="button" style={button} disabled={busy} onClick={()=>act(true)}>Save to cloud</button>
      <button type="button" style={button} disabled={busy} onClick={()=>act(false)}>Load backup</button>
    </div>
    <div role="status" style={{marginTop:8}}>{status==='Saved to Firestore.' && current!==saved ? 'Changes since last save. Save again to update the backup.' : status}</div>
    {preview && <>
      <p>{preview.cart.length} cart products · {preview.favorites.length} favorites. Restoring replaces the current cart and favorites. Notes are kept for matching products only.</p>
      <button type="button" style={button} onClick={()=>{
        restore(preview.cart.map(({giftId,quantity,giftWrap})=>({giftId,quantity,giftWrap,giftNote:cart.find(c=>c.giftId===giftId)?.giftNote??''})),preview.favorites)
        setPreview(null)
        setStatus('Cart and favorites restored from Firestore.')
      }}>Restore cart &amp; favorites</button>
    </>}
    {history && <><h3>Cloud orders ({history.length})</h3>
      {history.map(o=><div key={o.orderNumber+o.createdAt}>{o.orderNumber} · {new Date(o.createdAt).toLocaleDateString()} · Qty {o.itemCount} · SAR {o.total.toFixed(2)}</div>)}</>}
  </details>
}
