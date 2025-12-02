import { useState } from 'react'
import Head from 'next/head'

export default function Home(){
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [procedure, setProcedure] = useState('Криосессия')
  const [datetime, setDatetime] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState(null)

  async function handleSubmit(e){
    e.preventDefault()
    if(!name || !phone || !datetime){ setMsg({type:'error', text:'Пожалуйста, заполните все поля'}); return }
    setLoading(true)
    try{
      const res = await fetch('/api/submit', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ name, phone, procedure, datetime })
      })
      const data = await res.json()
      if(res.ok){
        setMsg({type:'ok', text:'Вы успешно записаны! Мы свяжемся с вами.'})
        setName(''); setPhone(''); setDatetime('')
      } else {
        setMsg({type:'error', text: data.error || 'Ошибка при отправке'})
      }
    }catch(err){
      setMsg({type:'error', text:'Ошибка сети'})
    } finally { setLoading(false) }
  }

  return (
    <>
      <Head>
        <title>Crio Time — Запись</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-lg card p-6 border-t-4" style={{borderTopColor:'var(--brand)'}} >
          <div className="flex items-center gap-4 mb-4">
            <img src="/logo.svg" alt="Crio Time" style={{width:120, height:'auto'}}/>
            <div>
              <h1 className="text-2xl font-bold text-[var(--brand)]">Crio Time — Онлайн-запись</h1>
              <p className="text-sm text-gray-500">Выберите удобное время для процедуры</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-sm font-semibold">Имя</label>
              <input value={name} onChange={e=>setName(e.target.value)} className="w-full p-3 mt-1 border rounded" placeholder="Иван Иванов" />
            </div>

            <div>
              <label className="text-sm font-semibold">Телефон</label>
              <input value={phone} onChange={e=>setPhone(e.target.value)} className="w-full p-3 mt-1 border rounded" placeholder="+7 900 000 00 00" />
            </div>

            <div>
              <label className="text-sm font-semibold">Процедура</label>
              <select value={procedure} onChange={e=>setProcedure(e.target.value)} className="w-full p-3 mt-1 border rounded">
                <option>Криосессия</option>
                <option>Криотерапия лица</option>
                <option>Криомассаж</option>
                <option>Консультация</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold">Дата и время</label>
              <input value={datetime} onChange={e=>setDatetime(e.target.value)} type="datetime-local" className="w-full p-3 mt-1 border rounded" />
            </div>

            <button className="w-full py-3 rounded text-white font-medium" style={{background:'var(--brand)'}} disabled={loading}>
              {loading ? 'Отправка...' : 'Записаться'}
            </button>
          </form>

          {msg && <div className={`mt-4 p-3 rounded ${msg.type==='ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>{msg.text}</div>}

          <div className="mt-6 text-xs text-gray-400">Crio Time — конфиденциальность и защита данных</div>
        </div>
      </div>
    </>
  )
}
