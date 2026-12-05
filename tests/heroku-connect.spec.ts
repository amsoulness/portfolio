import { test, expect } from '@playwright/test'
const api='https://aslns-pairing-production.up.railway.app'
test('Heroku sign-in leaves the outer window and sends only a challenge',async({page})=>{
 await page.route(`${api}/api/cloud/heroku/oauth/config`,r=>r.fulfill({json:{available:true}}))
 await page.route(`${api}/api/cloud/heroku/oauth/start?**`,r=>r.fulfill({contentType:'text/html',body:'Heroku authorization handoff'}))
 await page.goto('/session/deploy/heroku')
 await page.frameLocator('iframe').first().getByRole('button',{name:'Continue with Heroku'}).click()
 await expect(page).toHaveURL(/oauth\/start/)
 const url=new URL(page.url());expect(url.searchParams.get('challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/)
 expect(url.searchParams.has('verifier')).toBe(false)
})
test('return exchanges ticket once and removes key fields and URL fragment',async({page})=>{
 let exchanges=0
 await page.addInitScript(()=>sessionStorage.setItem('aslns-heroku-verifier','browser-proof'))
 await page.route(`${api}/api/cloud/heroku/oauth/config`,r=>r.fulfill({json:{available:true}}))
 await page.route(`${api}/api/cloud/heroku/oauth/ticket`,r=>{exchanges++;expect(r.request().postDataJSON()).toEqual({ticket:'one-use-ticket',verifier:'browser-proof'});return r.fulfill({json:{id:'opaque-server-connection'}})})
 await page.goto('/session/deploy/heroku#heroku_ticket=one-use-ticket')
 const frame=page.frameLocator('iframe').first()
 await expect(frame.getByRole('heading',{name:'Heroku connected'})).toBeVisible()
 await expect(frame.locator('#cloud-apiKey')).toHaveCount(0)
 await expect(frame.locator('#cloud-updateApiKey')).toHaveCount(0)
 expect(new URL(page.url()).hash).toBe('');expect(exchanges).toBe(1)
 expect(await page.evaluate(()=>sessionStorage.getItem('aslns-heroku-verifier'))).toBeNull()
})
test('unconfigured backend keeps manual credentials usable',async({page})=>{
 await page.route(`${api}/api/cloud/heroku/oauth/config`,r=>r.fulfill({json:{available:false}}))
 await page.goto('/session/deploy/heroku')
 const frame=page.frameLocator('iframe').first()
 await expect(frame.locator('#cloud-apiKey')).toBeVisible()
 await expect(frame.getByRole('button',{name:'Continue with Heroku'})).toHaveCount(0)
})
