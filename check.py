"""Offline browser checks. Set CHROMIUM to use a system browser."""
import os
from pathlib import Path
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
        page.click('#lang')
        for key, token in [('kadmus','matrículas'), ('aws','tráfego'), ('crm','vaga')]:
            page.click('[data-key='+key+']')
            assert token in page.inner_text('#question')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.click('#fault')
        assert 'falhou' in page.inner_text('#caption')
        page.click('#fault')
        assert 'saudáveis' in page.inner_text('#caption')
        assert not errors, errors
        print(width, theme, 'OK')
    browser.close()
