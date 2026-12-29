// Cloudflare Worker. Both secrets must be set on the server.
const origin = 'https://n1k1tz1993.github.io'
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'Authorization, X-Spectre',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer'
}
const empty = status => new Response(null,{status,headers})
let cached, pending
async function issue(token) {
  const res = await fetch('https://turnix.io/api/v1/credentials/ice', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(7000),
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({ttl:3600})
  })
  if (!res.ok) throw Error()
  const {iceServers,expiresAt} = await res.json()
  const ttl = Date.parse(expiresAt)-Date.now()
  if (!(ttl>15000 && ttl<=7200000) || !Array.isArray(iceServers)) throw Error()
  const list = iceServers.flatMap(({urls,username,credential})=>{
    const allowed = [].concat(urls).filter(u=>typeof u==='string' && /^turns?:[a-z0-9-]+\.turnix\.io:(3478|443)\?transport=(tcp|udp)$/.test(u))
    return allowed.length && typeof username==='string' && typeof credential==='string' ? [{urls:allowed,username,credential}] : []
  })
  if (!list.length) throw Error()
  return {iceServers:list,expiresAt}
}
export default {
  async fetch(req,env) {
    if (new URL(req.url).pathname!=='/turnix/ice' || req.headers.get('Origin')!==origin) return empty(403)
    if (req.method==='OPTIONS') return empty(204)
    if (req.method!=='POST' || req.headers.get('X-Spectre')!=='turnix') return empty(405)
    if (!env.TURNIX_API_TOKEN || !/^[a-zA-Z0-9_-]{32,100}$/.test(env.ARENA_PASS||'') || env.ARENA_PASS===env.TURNIX_API_TOKEN) return empty(503)
    if (req.headers.get('Authorization')!=='Bearer '+env.ARENA_PASS) return empty(403)
    try {
      if (!cached || Date.parse(cached.expiresAt)<Date.now()+310000) {
        pending ??= issue(env.TURNIX_API_TOKEN).finally(()=>{pending=null})
        cached = await pending
      }
      return Response.json(cached,{headers})
    } catch { return empty(502) }
  }
}
