import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:3000';
let checks = 0;
for (const role of ['creator', 'brand', 'manager']) {
  for (const section of ['dashboard', 'board', 'discover', 'calendar', 'campaigns', 'projects', 'inbox', 'portfolio', 'settings', ...(role === 'manager' ? ['clients'] : [])]) {
    const response = await fetch(`${base}/demo/${role}/${section}`);
    assert.equal(response.status, 200, `${role}/${section}`); await response.arrayBuffer(); checks++;
  }
}
for (const path of ['/', '/login', '/about', '/auth/update-password', '/demo/creator/projects/everyday']) {
  const response = await fetch(base + path); assert.equal(response.status, 200, path); await response.arrayBuffer(); checks++;
}
for (const path of ['/app/creator/dashboard', '/app/brand/projects', '/app/manager/inbox']) {
  const response = await fetch(base + path, { redirect: 'manual' }); assert.equal(response.status, 307); assert.equal(response.headers.get('location'), '/login'); checks++;
}
for (const path of ['/demo/unknown/dashboard', '/demo/creator/unknown']) {
  const response = await fetch(base + path); assert.equal(response.status, 404); checks++;
}
const denied = await fetch(base + '/api/workspace/creator'); assert.equal(denied.status, 401); checks++;
const crossSite = await fetch(base + '/api/workspace/creator', { method: 'POST', headers: { Origin: 'https://example.invalid', 'Content-Type': 'application/json' }, body: '{}' }); assert.equal(crossSite.status, 403); checks++;
const unauthenticated = await fetch(base + '/api/workspace/creator', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{}' }); assert.equal(unauthenticated.status, 401); checks++;
const video = await fetch(base + '/media/soshss-intro-v2.mp4', { headers: { Range: 'bytes=0-31' } }); assert.equal(video.status, 206); assert.match(video.headers.get('content-type'), /video\/mp4/); checks++;
const aiStatus = await fetch(base + '/api/ai'); assert.equal(aiStatus.status, 200); assert.match(aiStatus.headers.get('cache-control'), /no-store/);
const aiConfig = await aiStatus.json(); assert.equal(aiConfig.provider, 'Gemini'); assert.equal(aiConfig.requiresSignIn, true); assert.equal('apiKey' in aiConfig, false); checks++;
const aiCrossSite = await fetch(base + '/api/ai', { method: 'POST', headers: { Origin: 'https://example.invalid', 'Content-Type': 'application/json' }, body: '{}' }); assert.equal(aiCrossSite.status, 403); checks++;
const aiBadType = await fetch(base + '/api/ai', { method: 'POST', headers: { Origin: base, 'Content-Type': 'text/plain' }, body: '{}' }); assert.equal(aiBadType.status, 415); checks++;
const aiDenied = await fetch(base + '/api/ai', { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{}' }); assert.equal(aiDenied.status, aiConfig.enabled ? 401 : 503); checks++;
console.log(`${checks} HTTP route, authentication, origin and video checks passed.`);
assert.equal((await fetch(base+'/api/community')).status,401);
assert.equal((await fetch(base+'/api/community',{method:'POST',headers:{Origin:'https://example.invalid','Content-Type':'application/json'},body:'{}'})).status,403);
for(const path of ['/auth/callback?code=invalid','/auth/confirm?token_hash=invalid&type=signup']) {
 const response=await fetch(base+path,{redirect:'manual'}); assert.equal(response.status,307); assert.ok(response.headers.get('location').endsWith('/login?error=verification'));
}
const about=await (await fetch(base+'/about')).text(); assert.ok(about.includes('SOSH')); assert.ok(about.includes('/media/soshss-intro-v2.mp4')); assert.equal(about.includes('What you can use today'),false); assert.equal(about.includes('What is available in this release'),false);
console.log('Community API guards, invalid confirmation links, brand name, About film and removed release note checked.');
