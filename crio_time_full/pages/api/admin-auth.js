export default function handler(req,res){
  if(req.method !== 'POST') return res.status(405).end()
  const { pass } = req.body || {}
  if(pass === process.env.ADMIN_PASSWORD) return res.status(200).end()
  return res.status(401).end()
}
