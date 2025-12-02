import admin from 'firebase-admin'
import nodemailer from 'nodemailer'

// Initialize Firebase Admin once
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  })
}
const db = admin.firestore()

// Nodemailer transport (simple)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
})

export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { name, phone, procedure, datetime } = req.body || {}
  if(!name || !phone || !procedure || !datetime) return res.status(400).json({ error: 'Missing fields' })

  try {
    // Save to Firestore
    const docRef = await db.collection('bookings').add({
      name, phone, procedure, datetime, createdAt: admin.firestore.FieldValue.serverTimestamp()
    })

    // Send Telegram if configured
    const tgToken = process.env.TELEGRAM_BOT_TOKEN
    const chatId = process.env.TELEGRAM_CHAT_ID
    if(tgToken && chatId){
      const text = `📅 *Новая запись*\n*Имя:* ${name}\n*Телефон:* ${phone}\n*Процедура:* ${procedure}\n*Дата:* ${datetime}`
      await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' })
      })
    }

    // Send email to owner
    if(process.env.EMAIL_TO){
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: process.env.EMAIL_TO,
        subject: `Crio Time — новая запись: ${name}`,
        text: `Имя: ${name}\nТелефон: ${phone}\nПроцедура: ${procedure}\nДата: ${datetime}`
      })
    }

    return res.status(200).json({ ok: true, id: docRef.id })
  } catch (err){
    console.error(err)
    return res.status(500).json({ error: 'Internal error' })
  }
}
