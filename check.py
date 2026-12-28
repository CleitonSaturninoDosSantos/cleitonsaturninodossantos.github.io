"""Offline browser checks. Set CHROMIUM to use a system browser."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width, theme in [(360, 'light'), (1366, 'dark')]:
        page = browser.new_page(viewport={'width': width, 'height': 850}, color_scheme=theme)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://api.github.com/**', lambda route: route.fulfill(json=[
            {'name': 'public-demo'}, {'name': 'private-demo', 'private': True}]))
        page.route('https://portfolio.test/**', lambda route: route.fulfill(path='index.html'))
        page.goto('https://portfolio.test/?lang=en#crm')
        assert 'opening' in page.inner_text('#question')
        page.wait_for_selector('#repos a:text("public-demo")', timeout=3000)
        assert 'private-demo' not in page.inner_text('#repos')
        page.emulate_media(reduced_motion='no-preference')
        assert page.locator('.mark .runner').count() == 8
        assert page.locator('.mark .blade, .mark .slice, .mark .bars').count() == 0
        assert page.locator('.joined').is_visible()
        page.wait_for_function("""() => {
            const runner = document.querySelector('.runner')
            const start = getComputedStyle(runner).strokeDashoffset
            return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() =>
                resolve(start !== getComputedStyle(runner).strokeDashoffset))))
        }""", timeout=5000)
        assert page.locator('.mark').evaluate('e => e.getAnimations({subtree:true}).length >= 8')
        assert page.locator('.runner').first.evaluate("""e => {
            const lap = e.getAnimations()[0]
            lap.pause()
            const offsets = [0, 600, 2400, 4200].map(t => {
                lap.currentTime = t
                return parseFloat(getComputedStyle(e).strokeDashoffset)
            })
            lap.play()
            return offsets[0] === 144 && offsets[1] < -50 &&
                Math.abs(offsets[2] + 1056) < 1 && offsets[3] < -1900
        }""")
        page.click('#motion')
        assert page.locator('#motion').get_attribute('aria-label') == 'Play animation'
        assert page.locator('.joined').evaluate("e => getComputedStyle(e).opacity == '1'")
        assert not page.locator('.laps').is_visible()
        assert page.locator('.mark').evaluate('e => e.getAnimations({subtree:true}).length === 0')
        page.click('#motion')
        assert page.locator('#motion').get_attribute('aria-label') == 'Pause animation'
        page.emulate_media(reduced_motion='reduce')
        assert not page.locator('#motion').is_visible()
        assert page.locator('.mark').evaluate('e => e.getAnimations({subtree:true}).length === 0')
        assert page.locator('.joined').is_visible()
        page.emulate_media(reduced_motion='no-preference')
        page.click('#lang')
        for key, token in [('kadmus','matrículas'), ('aws','tráfego'), ('inplanta','corretor'), ('saas','carteiras'), ('crm','vaga')]:
            page.click('[data-key='+key+']')
            assert token in page.inner_text('#question')
            for option in range(3):
                button = page.locator(f'#choice{option}')
                button.click()
                assert button.get_attribute('aria-pressed') == 'true'
                assert page.inner_text('#trace') and page.inner_text('#reason')
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('#lang')
        assert 'same receipt' in page.inner_text('#reason')
        page.click('#lang')
        page.click('#fault')
        assert 'falhou' in page.inner_text('#caption')
        page.click('#fault')
        assert 'saudáveis' in page.inner_text('#caption')
        assert not errors, errors
        for route, language in [('marketing/', 'pt-BR'), ('marketing/en/', 'en')]:
            page.route('https://portfolio.test/' + route, lambda r: r.fulfill(path=route+'index.html'))
            page.goto('https://portfolio.test/' + route)
            assert page.locator('html').get_attribute('lang') == language
            assert '500' in page.inner_text('#m2') and '4%' in page.inner_text('#m3')
            inputs = page.locator('#simulador input')
            inputs.nth(3).fill('0')
            assert page.inner_text('#m2') == '—'
            inputs.nth(3).fill('31')
            assert page.inner_text('#m0') == '—'
            page.click('#reset')
            assert '500' in page.inner_text('#m2')
            for idx in range(1, 4):
                page.click(f'[data-offer="{idx}"]')
                assert page.input_value('#service') == str(idx)
                from urllib.parse import urlparse, parse_qs
                link = urlparse(page.locator('#whats').get_attribute('href'))
                assert link.netloc == 'wa.me' and link.path == '/5531920077792'
                assert parse_qs(link.query)['text'] == [page.inner_text('#message')]
                assert '3000' not in page.inner_text('#message')
            page.locator('summary').first.click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert not errors, errors
        print(width, theme, 'OK')
    browser.close()
