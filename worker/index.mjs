// The Sites gateway handles authentication and sets identity headers.
// Only a pseudonymous, site-specific profile key is sent to the page.
async function profileKey(request) {
  const id = request.headers.get('oai-authenticated-user-id');
  if (!id) return '';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tank-rush:' + id));
  return Array.from(new Uint8Array(digest, 0, 16), b => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request) {
    if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
    const path = new URL(request.url).pathname;
    const headers = new Headers({'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin'});
    if (path === '/' || path === '/index.html') {
      const key = await profileKey(request);
      headers.set('Content-Type','text/html; charset=utf-8');
      headers.set('Cache-Control','private, no-store');
      return new Response(request.method === 'HEAD' ? null : page.replace('data-player=""','data-player="'+key+'"'),{headers});
    }
    if (!Object.hasOwn(assets, path)) return new Response('Not found',{status:404});
    const [mime,encoded] = assets[path];
    headers.set('Content-Type',mime);
    headers.set('Cache-Control','public, max-age=0, must-revalidate');
    if (request.method === 'HEAD') return new Response(null,{headers});
    const decoded = atob(encoded);
    const bytes = new Uint8Array(decoded.length);
    for(let i=0;i<decoded.length;i++)bytes[i]=decoded.charCodeAt(i);
    return new Response(bytes,{headers});
  }
};
