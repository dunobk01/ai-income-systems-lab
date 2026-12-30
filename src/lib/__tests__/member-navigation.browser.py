import asyncio
from pathlib import Path
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport={"width":1280,"height":1800})
        errors=[]
        def attach(page):
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('console',lambda m: print('CONSOLE ERROR:',m.text.split('\n')[0]) if m.type == 'error' else None)
            page.on('response',lambda r: errors.append(f'HTTP {r.status}: {r.url}') if r.status >= 400 and r.url.startswith('http://localhost:8080') and not (r.status == 504 and '/node_modules/.vite/' in r.url) else None)
            page.on('requestfailed',lambda r: errors.append(f'Request failed: {r.url}') if r.url.startswith('http://localhost:8080') and 'ERR_ABORTED' not in (r.failure or '') else None)
        context.on('page',attach)
        release=asyncio.Event()
        async def hold_profile(route):
            await release.wait()
            await route.continue_()
        await context.route('**/rest/v1/profiles?*',hold_profile)
        # Never send test activity to advertising services.
        await context.route('**/*', lambda route: route.abort() if any(host in route.request.url for host in ['analytics.tiktok.com','s.pinimg.com','ct.pinterest.com','googletagmanager.com']) else route.fallback())
        page=await context.new_page()
        try:
            await page.goto('http://localhost:8080/checkout/return',wait_until='domcontentloaded')
            heading=page.get_by_role('heading',name='Order confirmation',exact=True)
            await expect(heading).to_be_visible()
            await expect(page.get_by_role('link',name='Manage billing',exact=True)).to_be_visible()
            await heading.evaluate('(el)=>{window.originalHeading=el; el.dataset.mountProof="original"}')
            release.set()
            await expect(page.get_by_role('button',name='Toggle member menu',exact=True)).to_be_visible()
            retained=await heading.evaluate('(el)=>el===window.originalHeading')
            print('Heading retained through member profile loading:',retained)
            if not retained: raise AssertionError('Order-confirmation page remounted when the member profile loaded')
            await page.get_by_role('button',name='Toggle menu',exact=True).click()
            await expect(page.get_by_role('banner').get_by_role('link',name='Curriculum',exact=True).filter(visible=True)).to_be_visible()
            await page.get_by_role('button',name='Toggle menu',exact=True).click()
            await page.screenshot(path='/tmp/browser/menu-remount/desktop.png')
            await page.set_viewport_size({'width':440,'height':956})
            await page.get_by_role('button',name='Toggle member menu',exact=True).click()
            await expect(page.get_by_role('dialog')).to_be_visible()
            await page.get_by_role('dialog').get_by_role('link',name='Dashboard',exact=True).click()
            await expect(page.get_by_role('button',name='Toggle member menu',exact=True)).to_be_visible()
            await expect(page.get_by_role('dialog')).to_have_count(0)
            await page.screenshot(path='/tmp/browser/menu-remount/mobile.png')
            if errors: raise AssertionError(errors)
            print('Desktop and mobile menus passed')
            public_context=await browser.new_context(viewport={'width':440,'height':956})
            public_context.on('page',attach)
            public_page=await public_context.new_page()
            await public_page.goto('http://localhost:8080/',wait_until='domcontentloaded')
            await public_page.get_by_role('button',name='Toggle menu',exact=True).click()
            await expect(public_page.get_by_role('banner').get_by_role('link',name='Sign up',exact=True).filter(visible=True)).to_be_visible()
            await expect(public_page.get_by_role('button',name='Toggle member menu',exact=True)).to_have_count(0)
            if errors: raise AssertionError(errors)
            print('Signed-out navigation passed')
        except Exception:
            release.set()
            print('FAILED at',page.url)
            print(await page.locator('body').aria_snapshot())
            raise
        finally:
            await browser.close()
asyncio.run(main())
