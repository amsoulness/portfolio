import {test,expect} from '@playwright/test'
for(const host of ['heroku','koyeb'])test(`${host} setup helper focuses the right private field`,async({page})=>{
 await page.goto(`/session/deploy/${host}`)
 const frame=page.frameLocator('iframe').first()
 const helper=frame.getByRole('complementary')
 await helper.getByRole('button',{name:'Go to paste field'}).click()
 await expect(frame.locator('#cloud-apiKey')).toBeFocused()
 await helper.getByRole('button',{name:'2. Update key'}).click()
 await helper.getByRole('button',{name:'Go to paste field'}).click()
 await expect(frame.locator('#cloud-updateApiKey')).toBeFocused()
 await expect(frame.locator('#cloud-updateApiKey')).toHaveAttribute('type','password')
})
