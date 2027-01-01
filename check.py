"""Offline browser checks. Set CHROMIUM to use a system browser."""
import os
import subprocess
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse, urlsplit

from playwright.sync_api import sync_playwright


ORIGIN = 'https://portfolio.test'
FILES = {
    '/': 'index.html',
    '/cases/': 'cases/index.html',
    '/cases/en/': 'cases/en/index.html',
    '/marketing/': 'marketing/index.html',
    '/marketing/en/': 'marketing/en/index.html',
    '/marketing/solucoes/': 'marketing/solucoes/index.html',
    '/marketing/en/solutions/': 'marketing/en/solutions/index.html',
    '/marketing/_tests/menu.html': 'marketing/_tests/menu.html',
}
FILES.update({'/' + path.as_posix(): str(path)
              for path in Path('assets').rglob('*') if path.is_file()})


FILES.update({'/' + path.as_posix(): str(path)
              for path in Path('marketing').glob('*') if path.suffix in {'.js', '.css', '.svg'}})


GUIDES = {"/" + file.parent.as_posix() + "/": str(file)
          for file in Path("marketing").glob("**/*/index.html")
          if file.parent.parent.name in ("solucoes", "solutions")}
FILES.update(GUIDES)


def check_references():
    """Check links in the same static files used by browser tests."""
    from html.parser import HTMLParser
    from urllib.parse import urljoin
    from xml.etree import ElementTree

    class Page(HTMLParser):
        def __init__(self):
            super().__init__()
            self.ids, self.urls, self.projects = set(), [], set()

        def handle_starttag(self, tag, attrs):
            attrs = dict(attrs)
            if 'id' in attrs:
                assert attrs['id'] not in self.ids, attrs['id']
                self.ids.add(attrs['id'])
            if 'data-key' in attrs:
                self.projects.add(attrs['data-key'])
            if tag == 'img':
                assert 'alt' in attrs, attrs.get('src')
            if tag in ('a', 'link', 'img', 'script'):
                self.urls.extend(attrs[k] for k in ('src', 'href') if attrs.get(k))

    origin = 'https://cleitonsaturninodossantos.github.io'
    pages = {}
    for loc in ElementTree.parse('sitemap.xml').findall('./{*}url/{*}loc'):
        assert loc.text.startswith(origin + '/'), loc.text
        path = urlsplit(loc.text).path
        assert path not in pages, path
        pages[path] = Page()
        pages[path].feed(Path(FILES[path]).read_text(encoding='utf-8'))
    assert set(pages) == {p for p in FILES if p.endswith('/')}, 'Check sitemap coverage'
    count = 0
    for path, page in pages.items():
        for url in page.urls:
            target = urlsplit(urljoin(origin + path, url))
            if target.netloc != urlsplit(origin).netloc:
                continue
            assert target.path in FILES and Path(FILES[target.path]).is_file(), (path, url)
            if target.fragment and target.path in pages:
                dest = pages[target.path]
                assert target.fragment in dest.ids | dest.projects, (path, url)
            count += 1
    print(f'OK: {count} local references across {len(pages)} pages')


def serve(route):
    path = FILES.get(urlsplit(route.request.url).path)
    if path:
        route.fulfill(path=path)
    else:
        route.fulfill(status=404)


def expect_passage(page, mode):
    # The event is recorded at first paint, even if CI is slow to resume Python.
    page.wait_for_function("window.passage !== undefined", timeout=5000)
    sample = page.evaluate("window.passage")
    assert sample['mode'] == mode, sample
    assert sample['duration'] == 2400, sample
    assert sample['width'] > 100 and sample['shape'] > 300, sample
    assert sample['halves'] == 2 and sample['line'] == '2px', sample
    assert sample['clicks'] == 'none', sample
    page.wait_for_function("!document.documentElement.hasAttribute('data-passage')", timeout=5000)
    assert not page.locator('.cs-passage').is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def check_opening(page, lang, motto):
    # Seek the real CSS animations to deterministic frames. The caption and final
    # alignment are still computed by the production code.
    page.goto(ORIGIN + '/?lang=' + lang)
    page.wait_for_function('!!window.seekIntro', timeout=5000)
    assert page.locator('.cs-opening').get_attribute('aria-hidden') == 'true'
    assert page.locator('.cs-opening').evaluate("e => getComputedStyle(e).pointerEvents") == 'none'
    assert not page.locator('.cs-passage').is_visible()

    page.evaluate('seekIntro(.29)')
    strokes = page.locator('.cs-stroke')
    top, bottom = [item.bounding_box() for item in strokes.all()]
    assert top['y'] < bottom['y'] and top['x'] < bottom['x']
    assert top['height'] > top['width'] and bottom['height'] > bottom['width']
    assert page.locator('.cs-caption').text_content() == motto
    assert page.locator('.cs-signature').evaluate('e => getComputedStyle(e).opacity') == '0'
    page.evaluate('seekIntro(.72)')
    assert page.locator('.cs-caption').text_content() == 'Cleiton Saturnino'
    assert page.locator('.cs-signature').evaluate('e => getComputedStyle(e).opacity') == '1'
    assert strokes.first.evaluate('e => getComputedStyle(e).opacity') == '0'
    page.evaluate('seekIntro(.98)')
    target = page.locator('.hero .mark').bounding_box()
    actual = page.locator('.cs-stage svg').bounding_box()
    assert all(abs(actual[k] - target[k]) < 2 for k in target), (actual, target)
    page.keyboard.press('Escape')
    assert not page.locator('.cs-opening').is_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def open_nav(page):
    if page.locator('#menu').is_visible():
        page.locator('#menu').click()
        assert page.locator('#menu').get_attribute('aria-expanded') == 'true'
        assert page.locator('#navlinks').is_visible()


def check_navigation(page):
    page.add_init_script("""document.addEventListener('animationstart', event => {
        if (event.animationName === 'cs-opening') {
            const animations = event.target.getAnimations({subtree: true})
            animations.forEach(a => a.pause())
            window.seekIntro = progress => {
                for (const animation of animations) {
                    animation.currentTime = animation.effect.getTiming().duration * progress
                }
                return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))
            }
            return
        }
        if (event.animationName !== 'cs-reveal') return
        const screen = event.target
        window.passage = {
            mode: document.documentElement.dataset.passage,
            duration: event.target.getAnimations().find(a=>a.animationName==='cs-reveal').effect.getTiming().duration,
            width: screen.querySelector('svg').getBoundingClientRect().width,
            shape: screen.querySelector('use').getBBox().width,
            halves: screen.querySelectorAll('use').length,
            line: getComputedStyle(screen,'::after').height,
            clicks: getComputedStyle(screen).pointerEvents
        }
    })""")
    check_opening(page, 'en', 'Always evolving')
    check_opening(page, 'pt', 'Sempre em evolução')
    open_nav(page)
    page.locator('#servicesLink').press('Enter')
    page.wait_for_url(ORIGIN + '/marketing/')
    expect_passage(page, 'route')
    open_nav(page)
    page.locator('nav a[href="#simulador"]').click()
    assert page.url.endswith('#simulador') and not page.locator('.cs-passage').is_visible()
    page.locator('nav .language').click()
    page.wait_for_url(ORIGIN + '/marketing/en/#simulador')
    assert not page.locator('.cs-passage').is_visible()
    page.locator('nav a[aria-label="Portfolio"]').click()
    page.wait_for_url(ORIGIN + '/?lang=en')
    expect_passage(page, 'route')
    page.click('#motion')
    page.click('#offerLink')
    page.wait_for_url(ORIGIN + '/marketing/en/#simulador')
    assert page.locator('html').get_attribute('data-still') is not None
    assert not page.locator('.cs-passage').is_visible()
    assert page.locator('.pulse').first.evaluate('e => !e.getAnimations().length')
    assert page.locator('#motion').get_attribute('aria-label') == 'Play animation'
    page.click('#motion')
    assert page.locator('html').get_attribute('data-still') is None
    assert page.locator('.pulse').first.evaluate('e => e.getAnimations().length === 1')
    page.click('#motion')
    page.go_back()
    assert page.locator('#motion').get_attribute('aria-label') == 'Play animation'
    assert not page.locator('.cs-passage').is_visible()
    page.click('#motion')
    page.emulate_media(reduced_motion='reduce')
    open_nav(page)
    page.click('#servicesLink')
    page.wait_for_url(ORIGIN + '/marketing/en/')
    assert not page.locator('.cs-passage').is_visible()
    assert page.evaluate("window.passage === undefined")
    page.emulate_media(reduced_motion='no-preference')
    page.locator('a[href="/?lang=en#inplanta"]').click()
    page.wait_for_url(ORIGIN + '/?lang=en#inplanta')
    assert not page.locator('.cs-passage').is_visible()
    assert not page.locator('.cs-opening').is_visible()
    assert page.locator('[data-key=inplanta]').get_attribute('aria-pressed') == 'true'


def responsive_scene(browser):
    for width, height in [(320, 640), (390, 844), (768, 1024), (1024, 768), (1440, 900), (1920, 820)]:
        page = browser.new_page(viewport={'width': width, 'height': height})
        page.route('https://cdn-img-src.imobibrasil.app.br/**', lambda route: route.abort())
        page.route(ORIGIN + '/**', serve)
        page.route('https://api.github.com/**', lambda route: route.fulfill(json=[]))
        if width == 320:
            page.add_init_script("""const actual = HTMLCanvasElement.prototype.getContext
                HTMLCanvasElement.prototype.getContext = function(type,...params) {
                    return type === 'webgl' ? null : actual.call(this,type,...params)
                }""")
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(ORIGIN + '/#home')
        page.evaluate('document.fonts.ready')
        assert page.evaluate("""() => {
            const box = s => document.querySelector(s).getBoundingClientRect()
            const label = box('.identity h1'), lights = box('.signals'), logo = box('.world .mark')
            const buttons = box('#hero .actions'), panel = box('.hero-base')
            const separated = innerWidth <= 780 ? buttons.bottom < logo.top : label.right < logo.left
            return document.fonts.check('700 40px Space') &&
                document.querySelector('.world img').naturalWidth === 1672 &&
                document.querySelectorAll('.world .lumen .pulse').length === 3 &&
                lights.bottom < label.top && label.bottom < buttons.top &&
                logo.left >= 0 && logo.right <= innerWidth && logo.bottom < panel.top && separated
                && buttons.left >= 0 && buttons.right <= innerWidth
                && document.documentElement.scrollWidth <= innerWidth
        }"""), (width, height)
        assert page.locator('.signals i').count() == 5
        assert page.locator('.signals i').first.evaluate(
            "e => getComputedStyle(e, '::after').animationName === 'lamps'")
        mode = page.locator('html').get_attribute('data-fog')
        print(width, height, 'OK: responsive cover, atmosphere', mode or 'CSS', flush=True)
        if width == 320:
            assert mode == 'canvas'
            # Exercise the fallback for real, including a pause and a resume.
            stamp = "document.querySelector('canvas').toDataURL()"
            first = page.evaluate(stamp)
            page.wait_for_function("first => " + stamp + " !== first", arg=first, timeout=4000)
            page.click('#motion')
            frozen = page.evaluate(stamp)
            page.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true))))")
            assert page.evaluate(stamp) == frozen
            page.click('#motion')
            page.wait_for_function("first => " + stamp + " !== first", arg=frozen, timeout=4000)
        if width == 1440:
            page.mouse.move(1300, 250)
            page.wait_for_function("parseFloat(document.querySelector('.gantry').style.translate) > 3")
            page.mouse.move(20, 300)
            page.wait_for_function("parseFloat(document.querySelector('.gantry').style.translate) < -3")
        if page.evaluate("!!document.createElement('canvas').getContext('webgl')"):
            assert mode == 'webgl'
        page.locator('#jump').click()
        page.wait_for_function("document.querySelector('#cases').getBoundingClientRect().top < 90")
        if width < 780:
            pause = page.locator('#motion').bounding_box()
            assert pause['y'] + pause['height'] <= 68, pause
            open_nav(page)
            page.keyboard.press('Escape')
            assert not page.locator('#navlinks').is_visible()
        for url in ['/marketing/', '/marketing/en/']:
            page.goto(ORIGIN + url)
            page.evaluate('document.fonts.ready')
            assert page.evaluate("""() => {
                const a = document.querySelector('.hero .actions').getBoundingClientRect()
                const b = document.querySelector('.hero-base').getBoundingClientRect()
                return a.bottom < b.top && a.left >= 0 && a.right <= innerWidth &&
                       document.documentElement.scrollWidth <= innerWidth
            }"""), (url, width, height)
        assert not errors, errors
        page.close()


def check_client_lanes(browser):
    handles = ['inplanta.imoveis', 'imobiliaria_sales', 'brunopaiva_consultor', 'hugodiasls',
               'a.inacio.a', 'cristianeoliveira.imoveis']
    for route, width in [('/marketing/', 1366), ('/marketing/en/', 360)]:
        page = browser.new_page(viewport={'width':width, 'height':850}, reduced_motion='no-preference')
        page.route('**/*', serve)
        page.goto(ORIGIN + route + '#clientes')
        page.evaluate("document.fonts.ready")
        page.mouse.move(1, 1)
        page.wait_for_function("""() => document.querySelectorAll('.client-lane:not(.offscreen)[data-loop]').length === 2
            && Array.from(document.querySelectorAll('.client-lane ul')).every(ul=>
                getComputedStyle(ul).animationName === 'ticker' && getComputedStyle(ul).animationPlayState === 'running')""", timeout=7000)
        lanes = page.locator('.client-lane > ul:first-child')
        assert lanes.evaluate_all("uls=>uls.map(u=>u.children.length)") == [7,4]
        assert lanes.evaluate_all("uls=>uls.every(u=>u.offsetWidth===u.nextElementSibling.offsetWidth)")
        assert page.locator('.client-lane ul[aria-hidden] a[tabindex="-1"]').count() == 11
        for handle in handles:
            link = page.locator(f'.client-lane > ul:first-child a[href="https://www.instagram.com/{handle}/"]')
            assert link.locator('.client-copy > span').count() == 2
        photos = ['imobiliaria-sales', 'bruno-paiva', 'hugo-dias', 'adenilson-azevedo', 'cristiane-oliveira']
        for handle, slug in zip(handles[1:], photos):
            avatars = page.locator(f'.client-lane a[href="https://www.instagram.com/{handle}/"] .client-photo img')
            assert avatars.count() == 2
            assert avatars.evaluate_all("""(images, slug) => images.every(img =>
                img.getAttribute('src') === '/assets/clientes/' + slug + '.png'
                && img.naturalWidth >= 128 && img.naturalWidth === img.naturalHeight
                && getComputedStyle(img).opacity === '1'
                && getComputedStyle(img.parentElement).borderRadius === '50%')""", slug)
        assert 'Bruno Paiva' in lanes.last.inner_text()
        assert 'Xangri-Lá • Atlântida • Capão • RS' in lanes.last.inner_text()
        assert 'Vitória da Conquista • BA' in lanes.first.inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('#motion').click()
        assert lanes.evaluate_all("uls=>uls.every(u=>getComputedStyle(u).animationName==='none')")
        assert page.locator('.client-lane ul[aria-hidden]:visible').count() == 0
        page.locator('#motion').click()
        page.emulate_media(reduced_motion='reduce')
        assert lanes.evaluate_all("uls=>uls.every(u=>getComputedStyle(u).animationName==='none')")
        assert page.locator('.client-lane ul[aria-hidden]:visible').count() == 0
        page.route('**/assets/clientes/hugo-dias.png', lambda request: request.abort())
        page.route('**/assets/clientes/imobiliaria-sales.png', lambda request: request.abort())
        page.reload()
        for handle, initials in [('hugodiasls', 'HD'), ('imobiliaria_sales', 'IS')]:
            fallback = page.locator(f'.client-lane ul:first-child a[href="https://www.instagram.com/{handle}/"] .client-photo')
            assert fallback.text_content() == initials
            assert fallback.locator('img').evaluate("el => !el.naturalWidth && getComputedStyle(el).opacity === '0'")
        assert page.locator('.client-lane ul:first-child .client-photo img.loaded').count() == 3
        page.close()
    print('OK: Sales and professional photos, initials fallback, Instagram links, locations, ticker and reduced motion')


def check_funnel(browser):
    for path, width in [('/marketing/', 320), ('/marketing/en/', 1366)]:
        page = browser.new_page(viewport={'width': width, 'height': 800}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route(ORIGIN + '/**', serve)
        page.goto(ORIGIN + path)
        page.evaluate('document.fonts.ready')
        panel = page.locator('#funil')
        panel.wait_for(state='visible')
        panel.scroll_into_view_if_needed()
        assert panel.evaluate("""box => {
            const r = box.getBoundingClientRect()
            const fields = document.querySelector('#simulador .calculator-fields')
            const left = fields.getBoundingClientRect()
            const report = document.querySelector('.calculator-report').getBoundingClientRect()
            const aligned = innerWidth > 930
                ? left.right < r.left && Math.abs(left.top-r.top)<1 && Math.abs(left.height-r.height)<1
                : left.bottom < r.top && Math.abs(left.left-r.left)<1
            const shared = ['backgroundImage','padding','borderRadius','borderColor'].every(
                prop => getComputedStyle(box)[prop] === getComputedStyle(fields)[prop])
            return box.closest('#simulador') && aligned && shared && report.top > r.bottom
                && r.left >= 0 && r.right <= innerWidth && box.scrollWidth <= box.clientWidth + 1
                && document.documentElement.scrollWidth <= innerWidth
        }""")
        def counts():
            return [int(n.replace(',', '').replace('.', '')) for n in panel.locator('dd').all_text_contents()]
        total = counts()
        assert total == [12000, 2807, 789, 130], total
        canvas = panel.locator('canvas')
        image = lambda: canvas.evaluate('el => el.toDataURL()')
        still = image()
        page.wait_for_timeout(140)
        assert len(still) > 5000 and still == image()
        fields = page.locator('#simulador input')
        read_fields = lambda: fields.evaluate_all('els => els.map(e => e.valueAsNumber)')
        title_total = '12,000' if '/en/' in path else '12.000'
        assert title_total in panel.locator('.flow-title').inner_text()
        for kind, keys in [('filter', ['meta','google','tt','site']),
                           ('source', ['ig','wa','fb','search','yt','display','tt','site'])]:
            breakdown = []
            for key in keys:
                button = panel.locator(f'[data-{kind}="{key}"]')
                button.click()
                assert button.get_attribute('aria-pressed') == 'true'
                assert title_total in panel.locator('.flow-title').inner_text()
                row = counts()
                assert row == sorted(row, reverse=True) and row[-1] > 0
                breakdown.append(row)
            assert list(map(sum, zip(*breakdown))) == total
        assert len(set(row[0] for row in breakdown)) > 1
        assert counts() == [923, 277, 83, 13]
        assert panel.locator('[data-filter=site]').get_attribute('aria-pressed') == 'true'
        assert panel.locator('[data-source]:not([data-muted])').count() == 1
        assert panel.locator('[data-source=site]').evaluate('b => b.offsetWidth >= 24')
        assert read_fields() == [3000,150,30,18,6]
        panel.locator('.flow-apply').click()
        assert read_fields() == [0,923,277,83,13]
        assert ('Website' if '/en/' in path else 'Site') in page.inner_text('#flow-origin')
        assert page.inner_text('#m3') in ('1,41%', '1.41%')
        assert '0,00' in page.inner_text('#m0') or '0.00' in page.inner_text('#m0')
        page.click('#reset')
        panel.locator('[data-filter=all]').click()
        assert counts() == total
        panel.locator('.flow-apply').click()
        assert read_fields() == [210460, *total]
        page.click('#reset')
        assert counts() == total
        panel.locator('[data-source=wa]').press('Enter')
        assert counts() == [2215,665,199,33] and still != image()
        assert read_fields() == [3000,150,30,18,6]
        panel.locator('.flow-apply').click()
        assert page.url.endswith('#simulador')
        assert read_fields() == [39870,2215,665,199,33]
        assert 'WhatsApp' in page.inner_text('#flow-origin')
        assert page.inner_text('#m3') in ('1,49%', '1.49%')
        original_message = page.get_attribute('#review-funnel', 'href')
        page.locator('#pin').press('Enter')
        assert 'WhatsApp' in page.inner_text('#ref-label')
        assert page.is_visible('#comparison')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        fields.nth(3).fill('666')
        assert page.is_disabled('#pin') and '665' in page.inner_text('#input-error')
        assert page.inner_text('#after-3') == '—'
        assert page.inner_text('#before-1') == '199'
        fields.nth(3).fill('200')
        assert page.inner_text('#after-1') == '200'
        assert page.get_attribute('#review-funnel', 'href') == original_message
        page.click('#unpin')
        assert not page.is_visible('#comparison')
        assert page.locator('#pin').evaluate('e=>document.activeElement===e')
        fields.nth(4).fill('0')
        assert page.locator('#flow-origin').is_hidden() and page.inner_text('#m3') == '0%'
        page.click('#reset')
        assert read_fields() == [3000,150,30,18,6]
        assert not errors, errors
        page.close()
    print('OK: multichannel funnel, 8 paths, keyboard, reduced motion, attribution, calculator and reset')


def check_portfolio_menu(browser):
    for width in (320, 390, 780, 781, 910, 1024, 1280, 1920):
        page = browser.new_page(viewport={'width': width, 'height': 800}, reduced_motion='reduce')
        page.route('**/*', serve)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(ORIGIN + '/')
        page.evaluate("document.fonts.ready")
        for lang, route in [('pt-BR', '/marketing/'), ('en', '/marketing/en/')]:
            if lang == 'en':
                page.locator('#lang').click()
            open_nav(page)
            assert page.locator('html').get_attribute('lang') == lang
            nav = page.locator('header nav')
            assert nav.get_attribute('aria-label') == ('Main navigation' if lang == 'en' else 'Navegação principal')
            assert nav.locator('#servicesLink').get_attribute('href') == route
            assert nav.locator('#servicesLink').is_visible()
            assert not nav.locator('[id^="solutions-"], a[href*="/solucoes/"], a[href*="/solutions/"]').count()
            assert not nav.get_by_text('Solutions' if lang == 'en' else 'Soluções', exact=True).count()
            assert page.evaluate("""() => {
                const groups = [...document.querySelector('nav').children].map(e=>e.getBoundingClientRect())
                const bar = document.querySelector('header')
                return getComputedStyle(bar).position === 'fixed' &&
                    document.documentElement.scrollWidth <= innerWidth &&
                    groups.every((b,i)=> b.left>=0 && b.right<=innerWidth+1 &&
                        (innerWidth<=780 || !i || groups[i-1].right<=b.left+1))
            }"""), (width, lang)
            if width <= 780:
                page.keyboard.press('Escape')
                assert not page.locator('#navlinks').is_visible()
        assert not errors, errors
        page.close()
    print("Portfolio menu: Marketing and Cases, no solutions dropdown in either language OK")


def check_floating_navigation(browser):
    """Scroll across light and dark sections, then inspect both open menus."""
    for width in (390, 1440):
        page = browser.new_page(viewport={'width':width, 'height':860}, reduced_motion='reduce')
        page.route('**/*', serve)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))

        def check_surface():
            result = page.evaluate("""() => {
                const header = document.querySelector('header')
                const nav = header.querySelector('nav')
                const style = getComputedStyle(header)
                const surfaces = [header, nav, ...nav.querySelectorAll(
                    '.brand,#navlinks,#navlinks a,.consult-link,.language,#motion,#solutions-list')]
                return {
                    fixed: style.position === 'fixed',
                    transparent: style.backgroundImage === 'none' &&
                        style.backgroundColor === 'rgba(0, 0, 0, 0)',
                    noOverlay: getComputedStyle(nav,'::before').content === 'none',
                    flat: surfaces.every(el => {
                        const s = getComputedStyle(el)
                        return s.boxShadow === 'none' && s.textShadow === 'none' &&
                            !s.filter.includes('drop-shadow')
                    }),
                    fits: document.documentElement.scrollWidth <= innerWidth
                }
            }""")
            assert all(result.values()), (page.url, width, result)

        for path, section in [('/', '#formacao'), ('/marketing/', '#top'),
                              ('/marketing/solucoes/', '#prioridade'), ('/cases/', '#inplanta')]:
            page.goto(ORIGIN + path)
            page.evaluate('document.fonts.ready')
            check_surface()
            page.locator(section).evaluate(
                "el=>window.scrollBy({top:el.getBoundingClientRect().top+150,behavior:'instant'})")
            page.wait_for_function("document.documentElement.classList.contains('scrolled')")
            check_surface()
            # Temporary branch preview. Serve only the local public HTML and assets.
            import base64
            def preview(name, height):
                data = base64.b64encode(page.screenshot(type='jpeg', quality=83,
                    clip={'x':0, 'y':0, 'width':width, 'height':height})).decode()
                for idx in range(0, len(data), 3800):
                    print('Frame-' + name + ' ' + data[idx:idx+3800], flush=True)
            preview(section[1:]+str(width), 168)
            if width > 780:
                color = page.locator('header .brand').evaluate('el=>getComputedStyle(el).color')
                assert color == ('rgb(255, 255, 255)' if path == '/cases/' else 'rgb(18, 57, 153)'), (path, color)
            if path == '/marketing/':
                open_nav(page)
                page.locator('#solutions-toggle').press('Enter')
                assert page.locator('#solutions-list').is_visible()
                preview('open'+str(width), 645)
                check_surface()
        assert not errors, errors
        page.close()
    print('OK: fixed menus without shadows before and after scrolling, logo contrast and open submenu')


def check_stories(browser):
    """Test real routes, language handoff, keyboard use, fallbacks and proposal topics."""
    for en in (False, True):
        path = '/cases/en/' if en else '/cases/'
        other = '/cases/' if en else '/cases/en/'
        home = '/marketing/en/' if en else '/marketing/'
        for width in (320, 390, 768, 781, 1024, 1440):
            page = browser.new_page(viewport={'width': width, 'height': 844}, reduced_motion='reduce')
            page.route('**/*', serve)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(ORIGIN + path)
            page.evaluate('document.fonts.ready')
            assert page.locator('header a[aria-current=page]').get_attribute('href') == path
            assert page.locator('.feature:visible').count() == 1
            assert page.locator('.story-picker a').count() == 3
            for idx, slug in enumerate(('inplanta', 'riva', 'hugo-dias')):
                link = page.locator('.story-picker a').nth(idx)
                if idx == 1:
                    page.keyboard.press('ArrowRight')
                else:
                    link.press('Enter')
                assert page.url.endswith('#' + slug), (width, path, page.url)
                assert link.get_attribute('aria-current') == 'true'
                assert page.locator('.feature:visible').get_attribute('id') == slug
                assert page.locator('header .language').evaluate('a=>a.pathname+a.hash') == other+'#'+slug
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, path, slug)
                assert page.locator('.feature:visible img').evaluate('i=>i.decode().then(()=>i.naturalWidth>0)')
            page.locator('.feature:visible .read-story').click()
            assert page.url.endswith('#hugo-dias-info')
            page.locator('.feature:visible summary').last.press('Enter')
            assert page.locator('.feature:visible details[open]').count() == 1
            assert page.locator('.feature:visible details').last.locator('p').is_visible()
            page.locator('.feature:visible .next-story').click()
            assert page.url.endswith('#inplanta')
            page.go_back()
            page.wait_for_selector('#hugo-dias:visible', timeout=4000)
            assert not errors, errors
            page.close()
        page = browser.new_page(reduced_motion='reduce')
        page.route('**/*', serve)
        for slug, value in [('inplanta', '2'), ('riva', '3'), ('hugo-dias', '7')]:
            page.goto(ORIGIN + path + '#' + slug)
            page.reload()
            assert page.locator('.feature:visible').get_attribute('id') == slug
            proposal = page.locator('.feature:visible .story-action .primary')
            dest = proposal.get_attribute('href')
            proposal.click()
            page.wait_for_url(ORIGIN + dest, wait_until='load', timeout=8000)
            assert urlsplit(page.url).path == home and page.url.endswith('#proposta')
            assert page.input_value('#service') == value, (slug, value, page.url, page.input_value('#service'))
            target = urlparse(page.locator('#whats').get_attribute('href'))
            assert target.netloc == 'wa.me' and target.path == '/5531920077792'
            assert parse_qs(target.query)['text'] == [page.inner_text('#message')]
        page.goto(ORIGIN + home)
        assert page.locator('.guide-strip a').count() == 6
        assert page.locator('#navlinks a[href="'+path+'"]').count() == 1
        page.locator('#top .primary').click()
        assert page.url.endswith('#simulador')
        assert page.evaluate("window.dataLayer.filter(e=>e.event==='clique_simulador').length") == 1
        page.goto(ORIGIN + path + '#unknown')
        assert page.is_visible('#inplanta')
        page.close()
        page = browser.new_page(java_script_enabled=False, viewport={'width':320, 'height':700})
        page.route('**/*', serve)
        page.goto(ORIGIN + path + '#riva')
        assert page.locator('.feature:visible').count() == 3
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.close()
    print('OK: case stories, six widths, keyboard, history, no JS, two languages and all proposal links')


subprocess.run([sys.executable, 'scripts/build_services.py', '--check'], check=True)
assert len(GUIDES) == 12
check_references()
with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    check_floating_navigation(browser)
    check_stories(browser)
    # A blocked script must not hide the evidence a recruiter came to read.
    for width in (320, 1366):
        page = browser.new_page(viewport={'width': width, 'height': 850},
                                java_script_enabled=False, reduced_motion='reduce')
        page.route('**/*', serve)
        page.goto(ORIGIN + '/#kadmus')
        assert 'Pedra Azul' in page.locator('#introTitle').inner_text()
        assert len(page.locator('#pitch').inner_text()) > 100
        assert len(page.locator('#bio').inner_text()) > 100
        assert page.locator('#case-fallback').is_visible()
        assert not page.locator('#case-interactive').is_visible()
        assert not page.locator('#choices').is_visible()
        assert not page.locator('#fault').is_visible()
        assert page.locator('#navlinks').is_visible()
        repos = ['aws-cloud-labs', 'aws-enrollment-platform', 'career-crm-automation',
                 'inplanta-ai-sdr', 'kadmus-crm-saas']
        links = page.locator('#case-fallback .project-index a')
        assert links.count() == len(repos)
        for i, repo in enumerate(repos):
            assert links.nth(i).is_visible()
            assert links.nth(i).get_attribute('href') == 'https://github.com/CleitonSaturninoDosSantos/' + repo
        assert page.locator('#kadmus').is_visible()
        assert page.locator('#about').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for route, label in (('/marketing/', 'Exemplo ilustrativo'),
                             ('/marketing/en/', 'Illustrative example')):
            page.goto(ORIGIN + route)
            assert page.locator('#navlinks').is_visible()
            assert page.locator('#reportLabel').text_content().strip() == label
            assert '166' in page.locator('#m4').inner_text()
            assert page.locator('#m3').inner_text() == '4%'
            assert not page.locator('#simulador input').first.is_visible()
            assert page.locator('#whats').get_attribute('href').startswith('https://wa.me/')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.close()
        print(f'OK: static portfolio and commercial fallback at {width}px')
    for width, theme in [(360, 'light'), (1366, 'dark')]:
        page = browser.new_page(viewport={'width': width, 'height': 850}, color_scheme=theme)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://api.github.com/**', lambda route: route.fulfill(json=[
            {'name': 'public-demo'}, {'name': 'private-demo', 'private': True}]))
        page.route('https://cdn-img-src.imobibrasil.app.br/**', lambda route: route.abort())
        page.route(ORIGIN + '/**', serve)
        page.goto(ORIGIN + '/')
        page.locator('.cs-opening').wait_for(state='visible', timeout=5000)
        page.locator('.cs-opening').wait_for(state='hidden', timeout=6000)
        assert not page.locator('html[data-passage]').count()
        page.emulate_media(reduced_motion='reduce')
        page.reload()
        assert not page.locator('.cs-opening').is_visible()
        assert page.locator('.mark').is_visible()
        page.emulate_media(reduced_motion='no-preference')
        check_navigation(page)
        page.goto('https://portfolio.test/?lang=en#crm')
        assert 'opening' in page.inner_text('#question')
        assert not page.locator('#case-fallback').is_visible()
        assert page.locator('#case-interactive').is_visible()
        page.wait_for_selector('#repos a:text("public-demo")', timeout=3000)
        assert 'private-demo' not in page.inner_text('#repos')
        page.emulate_media(reduced_motion='no-preference')
        # Offscreen loops intentionally sleep. Check the mark while the monogram is visible.
        page.evaluate("scrollTo({top:0,behavior:'instant'})")
        page.wait_for_function("!document.querySelector('.hero').classList.contains('offscreen')")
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
        assert not page.locator('.weather').is_visible()
        assert page.locator('.signals i').first.evaluate(
            "e => getComputedStyle(e, '::after').animationName === 'none'")
        assert page.locator('.mark').evaluate('e => e.getAnimations({subtree:true}).length === 0')
        page.click('#motion')
        assert page.locator('#motion').get_attribute('aria-label') == 'Pause animation'
        page.emulate_media(reduced_motion='reduce')
        assert not page.locator('#motion').is_visible()
        assert not page.locator('.weather').is_visible()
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
            page.goto('https://portfolio.test/' + route)
            assert page.locator('html').get_attribute('lang') == language
            assert '500' in page.inner_text('#m2') and '4%' in page.inner_text('#m3')
            inputs = page.locator('#simulador input')
            assert inputs.count() == 5
            assert '166' in page.inner_text('#m4')
            assert '60%' in page.inner_text('#reading')
            assert page.locator('.world img').evaluate('e => e.naturalWidth === 1672')
            assert ('consultores imobiliários' if language == 'pt-BR' else 'real estate agents') in page.inner_text('.disciplines').lower()
            inputs.nth(3).fill('10')
            assert '300' in page.inner_text('#m4')
            inputs.nth(3).fill('31')
            assert inputs.nth(3).get_attribute('aria-invalid') == 'true'
            assert page.inner_text('#m4') == '—'
            inputs.nth(3).fill('18')
            review = page.locator('#review-funnel')
            target = urlparse(review.get_attribute('href'))
            assert target.netloc == 'wa.me' and target.path == '/5531920077792'
            assert list(parse_qs(target.query)) == ['text']
            assert not any(c.isdigit() for c in parse_qs(target.query)['text'][0])
            inputs.nth(4).fill('0')
            assert page.inner_text('#m2') == '—'
            inputs.nth(4).fill('31')
            assert page.inner_text('#m0') == '—'
            assert review.is_hidden()
            inputs.nth(4).fill('0')
            inputs.nth(3).fill('0')
            assert review.is_visible()
            assert page.inner_text('#m4') == '—'
            inputs.nth(2).fill('0')
            inputs.nth(1).fill('0')
            assert page.inner_text('#m0') == '—'
            page.click('#reset')
            assert '500' in page.inner_text('#m2')
            for idx in range(1, 4):
                # Each offer navigates to a fragment via native smooth scrolling.
                # Let the previous trip finish before returning to the next offer.
                offer = page.locator(f'[data-offer="{idx}"]')
                offer.evaluate("el => el.scrollIntoView({block:'center', behavior:'instant'})")
                offer.click()
                assert page.input_value('#service') == str(idx), (language, width, idx, page.url)
                page.wait_for_function('''() => {
                    if (location.hash !== '#proposta') return false
                    const rect = document.getElementById('proposta').getBoundingClientRect()
                    const end = document.documentElement.scrollHeight - innerHeight
                    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
                    return rect.top < innerHeight && rect.bottom > 0 &&
                        (Math.abs(rect.top - padding) <= 2 || scrollY >= end - 2)
                }''', timeout=5000)
                link = urlparse(page.locator('#whats').get_attribute('href'))
                assert link.netloc == 'wa.me' and link.path == '/5531920077792'
                assert parse_qs(link.query)['text'] == [page.inner_text('#message')]
                assert '3000' not in page.inner_text('#message')
            page.locator('summary').first.click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert not errors, errors
        print(width, theme, 'OK: CS transitions, languages, controls, cases and calculator')
        page.close()
    for width in (320, 390, 768, 1024, 1440):
        page = browser.new_page(viewport={'width':width, 'height':850}, reduced_motion='reduce')
        page.route('**/*', serve)
        page.goto(ORIGIN + '/#formacao')
        page.evaluate('document.fonts.ready')
        assert page.locator('.portrait img').evaluate('e=>e.naturalWidth>1000')
        for img in page.locator('.proof img').all():
            img.scroll_into_view_if_needed()
            img.evaluate('img=>img.decode()')
        assert page.locator('.proof img').count() == 3
        assert page.evaluate('''() => {
            const rect = s => document.querySelector(s).getBoundingClientRect()
            const show = rect('#hero .cert'), down = rect('#scroll')
            return show.right + 4 <= down.left && show.bottom <= rect('#hero').bottom
        }'''), width
        assert 'UNINTER' in page.inner_text('.degree')
        labels = page.locator('.proof h3 small')
        assert labels.all_text_contents() == [
            'AWS Certified Cloud Practitioner · 2026',
            'AWS re/Start Graduate · 2026',
            'AWS re/Start, IA e No Code · 300 h · 2026',
        ]
        assert labels.evaluate_all('''items => items.every(label => {
            const year = getComputedStyle(label.querySelector('time'))
            const style = getComputedStyle(label)
            return style.textTransform === 'uppercase' && year.borderTopWidth === '0px'
                && year.fontSize === style.fontSize && year.color === style.color
        })''')
        for idx, badge_id in enumerate(('87ddc77c-ed7f-4650-8eec-42a88296099a',
                                        '82ac451e-3ea3-46c3-bb01-cd5326195b11')):
            card = page.locator('.proof').nth(idx)
            actions = card.locator('.files a')
            assert actions.count() == 2
            assert actions.first.get_attribute('href') == card.locator('img').get_attribute('src')
            assert actions.last.get_attribute('href') == 'https://www.credly.com/badges/' + badge_id
            assert 'Validar no Credly' in actions.last.inner_text()
            for action in actions.all():
                assert action.get_attribute('target') == '_blank'
                assert action.bounding_box()['height'] >= 44
        assert page.locator('.document .files a').first.get_attribute('href') == 'assets/escola-da-nuvem.pdf'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
        for selector, project in [('#contact','inplanta'), ('#jump','aws')]:
            page.click(selector)
            assert page.url.endswith('#' + project)
            assert page.locator('[data-key='+project+']').get_attribute('aria-pressed') == 'true'
        page.click('#goTcc')
        assert page.locator('[data-key=kadmus]').get_attribute('aria-pressed') == 'true'
        page.click('#lang')
        assert 'undergraduate' in page.inner_text('.degree')
        assert labels.last.text_content() == 'AWS re/Start, AI and No Code · 300 h · 2026'
        assert page.get_by_role('link', name='Verify on Credly').count() == 2
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
        page.click('#goLab')
        assert page.locator('[data-key=aws]').get_attribute('aria-pressed') == 'true'
        page.close()
    print('OK: Portrait, education, credentials and links to AWS cases')
    check_client_lanes(browser)
    check_funnel(browser)
    check_portfolio_menu(browser)
    for width in (320, 1366):
        sample = browser.new_page(viewport={'width': width, 'height': 850}, reduced_motion='reduce')
        sample.route('**/*', serve)
        sample.goto(ORIGIN + '/?lang=en&cenario=aws-2#aws')
        assert 'Connection refused' in sample.inner_text('#trace')
        sample.locator('#next-case').press('Enter')
        assert sample.url.endswith('#kadmus') and 'cenario=' not in sample.url
        assert sample.locator('[data-key=kadmus]').get_attribute('aria-pressed') == 'true'
        assert sample.evaluate('document.documentElement.scrollWidth <= innerWidth')
        sample.close()
    responsive_scene(browser)
    page = browser.new_page()
    page.route('**/*', serve)
    page.goto(ORIGIN + '/marketing/_tests/menu.html')
    page.click('#start')
    page.wait_for_function("!document.querySelector('#start').disabled", timeout=100000)
    assert '· 0 grupos com falha' in page.inner_text('#status'), page.inner_text('#report')
    assert page.locator('#report li').count() == 22
    print(page.inner_text('#status'))
    page.close()
    browser.close()
