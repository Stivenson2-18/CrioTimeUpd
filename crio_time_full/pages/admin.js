import { useEffect, useState } from 'react'

export default function Admin(){
  const [pass, setPass] = useState('')
  const [auth, setAuth] = useState(false)
  const [bookings, setBookings] = useState([])

  async function login(e){
    e.preventDefault()
    const res = await fetch('/api/admin-auth', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ pass }) })
    if(res.ok) setAuth(true)
    else alert('Неверный пароль')
  }

  useEffect(()=>{ if(auth){ fetch('/api/admin-list').then(r=>r.json()).then(d=>setBookings(d||[])) } }, [auth])

  if(!auth) return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={login} className="card p-6 max-w-sm w-full">
        <h2 className="text-xl font-semibold mb-3">Админ — Crio Time</h2>
        <input value={pass} onChange={e=>setPass(e.target.value)} type="password" placeholder="Пароль" className="w-full p-3 border rounded" />
        <button className="mt-4 w-full p-3 rounded text-white" style={{background:'var(--brand)'}}>Войти</button>
      </form>
    </div>
  )

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl">Записи</h1>
        <button onClick={()=>{ setAuth(false); setBookings([]) }} className="text-sm">Выйти</button>
      </div>
      <div className="space-y-3">
        {bookings.map(b=>(
          <div key={b.id} className="p-3 border rounded flex justify-between items-start">
            <div>
              <div className="font-semibold">{b.name} — {b.procedure}</div>
              <div className="text-sm text-gray-600">{b.phone} • {b.datetime}</div>
            </div>
            <div className="flex flex-col gap-2">
              <button onClick={async ()=>{ if(confirm('Удалить запись?')){ await fetch('/api/admin-delete',{method:'POST',headers:{'Content-Type':'application/json'},body: JSON.stringify({ id: b.id }) }); setBookings(prev=>prev.filter(x=>x.id!==b.id)) } }} className="text-red-600">Удалить</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
