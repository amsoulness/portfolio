import {test,expect} from '@playwright/test';

for(const width of [390,1920]) test(`film layout ${width}`,async({page})=>{
 await page.setViewportSize({width,height:width===390?844:1080});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/experience/index.html');
 await expect(page.locator('#film-world img')).toBeVisible();
 await expect.poll(()=>page.locator('#film-world img').evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBeGreaterThan(0);
 await expect(page.locator('#pre')).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 const heading=page.locator('.h-hero');await expect(heading).toBeVisible();
 const box=await heading.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width);
 await page.screenshot({path:`test-results/film-${width}.png`});
 await page.locator('#eternity').scrollIntoViewIfNeeded();
 await expect(page.locator('#film-world')).toHaveAttribute('data-chapter',/skills|contact/);
 expect(await page.locator('#film-world video').count()).toBe(0);
 expect(errors).toEqual([]);
});
test('motion scrubs video and WebGL failure stays still',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/experience/index.html');
 await page.evaluate(()=>localStorage.setItem('aslns-film-motion','on'));await page.reload();
 await page.mouse.wheel(0,200);
 await expect.poll(()=>page.locator('#film-world video').count()).toBeGreaterThan(0);
 await expect.poll(()=>page.locator('#film-world video').first().evaluate((v:HTMLVideoElement)=>v.currentTime)).toBeGreaterThan(0);
 await page.goto('/experience/index.html?webgl=0');await page.mouse.wheel(0,300);
 expect(await page.locator('#film-world video').count()).toBe(0);
});
for(const route of ['/tools','/session','/deploy','/plugins'])test(`route ${route}`,async({page})=>{
 await page.goto(route);const frame=page.frameLocator('iframe').first();
 await expect(frame.locator('#experience-workspace')).not.toBeEmpty();
 await expect(frame.locator('#film-world img')).toBeVisible();
});

test('private invitation remains locked and scenery loads',async({page})=>{
 await page.goto('/our-space');await expect(page.locator('input[type=password]')).toBeVisible();
 await expect(page.frameLocator('iframe').first().locator('#film-world img')).toBeVisible();
 await page.reload();await expect(page.locator('input[type=password]')).toBeVisible();
});
test('pointer moves scenery and particles; pause stops both',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/experience/index.html');
 await page.evaluate(()=>localStorage.setItem('aslns-film-motion','on'));await page.reload();
 await page.mouse.move(1100,500);await expect(page.locator('#film-world canvas')).toBeVisible();
 await expect.poll(()=>page.locator('#film-world').evaluate(e=>e.style.transform)).toContain('translate3d');
 const before=await page.locator('#film-world').evaluate(e=>e.style.transform);
 await page.mouse.move(100,100);await expect.poll(()=>page.locator('#film-world').evaluate(e=>e.style.transform)).not.toBe(before);
 await page.locator('[data-film-toggle]').click();await expect(page.locator('#film-world canvas')).toBeHidden();
 expect(await page.locator('#film-world').evaluate(e=>e.style.transform)).toBe('');
});

test('shared interface highlights and progress respect the motion toggle',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/experience/index.html');
 await expect(page.locator('body')).toHaveClass(/film-ui-motion/);
 const card=page.locator('.card').first();await card.scrollIntoViewIfNeeded();await card.hover();
 await expect(card).toHaveClass(/film-lit/);
 await expect.poll(()=>page.locator('.film-reading-progress').evaluate(e=>e.style.transform)).not.toBe('scaleX(0)');
 await page.screenshot({path:'test-results/film-motion-cards.png'});
 await page.locator('[data-film-toggle]').click();
 await expect(page.locator('body')).not.toHaveClass(/film-ui-motion/);
 await expect(card).not.toHaveClass(/film-lit/);
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page.locator('[data-film-toggle]')).toBeHidden();
});

for(const width of [390,1366])test(`native-height scene and crisp dock ${width}`,async({page})=>{
 await page.setViewportSize({width,height:width===390?844:768});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/experience/index.html');
 await page.evaluate(()=>localStorage.setItem('aslns-film-motion','on'));await page.reload();
 await page.mouse.wheel(0,120);
 await expect.poll(()=>page.locator('#film-world video').first().evaluate((v:HTMLVideoElement)=>v.videoHeight)).toBe(1080);
 await expect.poll(()=>page.locator('#film-world video').first().evaluate((v:HTMLVideoElement)=>v.videoWidth)).toBe(width===390?864:1920);
 await expect(page.locator('.site-dock .atd-modern__bar')).toHaveCSS('backdrop-filter','none');
 await expect(page.locator('#pre')).toBeHidden();
 await page.screenshot({path:`test-results/sharp-${width}.png`});
});
