import { getAuth, signInAnonymously } from 'firebase/auth'
import { getFirestore, doc, getDocFromServer, runTransaction, serverTimestamp } from 'firebase/firestore'
import { app } from './monitor'
import { GIFT_CATALOG } from './data/giftCatalog'
import type { CartItem } from './utils/cart'
import type { Order } from './utils/orders'

const ids = new Set(GIFT_CATALOG.map(g => g.id))
export function shoppingData(cart: CartItem[], favorites: string[], orders: Order[]) {
  return {
    cart: cart.map(({giftId, quantity, giftWrap}) => ({giftId, quantity, giftWrap})),
    favorites: [...favorites],
    orders: orders.slice(0,20).map(({orderNumber, createdAt, itemCount, total}) =>
      ({orderNumber, createdAt, itemCount, total})),
  }
}
export type Shopping = ReturnType<typeof shoppingData>
function checked(value: unknown): Shopping {
  const s = value as Shopping
  if (!s || !Array.isArray(s.cart) || !Array.isArray(s.favorites) || !Array.isArray(s.orders)
    || s.cart.length > 100 || s.favorites.length > 100 || s.orders.length > 20
    || !s.favorites.every(id => ids.has(id))
    || !s.cart.every(c => c && ids.has(c.giftId) && Number.isInteger(c.quantity)
      && c.quantity >= 1 && c.quantity <= 10 && typeof c.giftWrap === 'boolean')
    || !s.orders.every(o => o && /^GF[0-9]{6}$/.test(o.orderNumber) && typeof o.orderNumber==='string'
      && typeof o.createdAt==='string' && Number.isFinite(Date.parse(o.createdAt))
      && Number.isInteger(o.itemCount) && o.itemCount>0 && Number.isFinite(o.total) && o.total>=0))
    throw new Error('Invalid shopping record')
  return s
}
async function target(){
  const auth = getAuth(app)
  await auth.authStateReady()
  const user = auth.currentUser ?? (await signInAnonymously(auth)).user
  return doc(getFirestore(app), 'shoppers', user.uid)
}
export async function readShop(){
  const snap = await getDocFromServer(await target())
  return snap.exists() ? checked(snap.data()) : null
}
export async function writeShop(data: Shopping) {
  checked(data)
  const ref = await target()
  return runTransaction(ref.firestore, async tx => {
    const previous = await tx.get(ref)
    const history = previous.exists() ? checked(previous.data()).orders : []
    const all = [...history, ...data.orders].map(({orderNumber,createdAt,itemCount,total}) =>
      ({orderNumber,createdAt,itemCount,total}))
    const orders = [...new Map(all.map(o => [o.orderNumber + o.createdAt, o])).values()]
      .sort((a,b) => Date.parse(b.createdAt)-Date.parse(a.createdAt)).slice(0,20)
    tx.set(ref,{...data, orders, updatedAt:serverTimestamp()})
    return orders
  })
}
