import { test, expect } from '@playwright/test'
test('GitHub connect leaves the embedded deployer in the main tab', async ({ page }) => {
 await page.route('**/api/render/config', route => route.fulfill({json:{githubOAuthAvailable:true}}))
 await page.route('**/api/render/oauth/start?*', route => route.fulfill({contentType:'text/html',body:'<h1>OAuth navigation reached</h1>'}))
 await page.goto('/session/deploy/render')
 const connect=page.frameLocator('iframe').first().getByRole('link',{name:'Continue with GitHub'})
 await expect(connect).toHaveAttribute('target','_top')
 await connect.click()
 await expect(page).toHaveURL(/\/api\/render\/oauth\/start\?/)
 await expect(page.getByRole('heading',{name:'OAuth navigation reached'})).toBeVisible()
 expect(page.frames()).toHaveLength(1)
})
