"""Produce static service pages from both catalogues and services.json.

Run from any directory. --check verifies that the committed HTML is current.
"""
import argparse
import json
import re
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://cleitonsaturninodossantos.github.io"
CATALOG = {"pt": "/marketing/solucoes/", "en": "/marketing/en/solutions/"}


def load_catalog(lang):
    html = (ROOT / CATALOG[lang].lstrip("/") / "index.html").read_text()
    head = html.split('<main id="conteudo"')[0]
    foot = html[html.index("<footer"):].split('<script defer src="/marketing/navegacao.js')[0]
    items = {}
    for slug, key, article in re.findall(
            r'<article id="([\w-]+)" aria-labelledby="h-(\w+)"[^>]*>(.*?)</article>', html, re.S):
        if key in items or not re.fullmatch(r"[a-z0-9-]+", slug):
            raise ValueError(slug)
        items[key] = dict(
            path=CATALOG[lang] + slug + "/",
            label=re.search(r"<h2[^>]+>(.*?)</h2>", article)[1],
            tasks=re.search("<ul>.*?</ul>", article, re.S)[0],
            metric=re.search(r'<div class="measure">.*?<p>(.*?)</p>', article, re.S)[1],
            proposal=re.search(r'<a class="btn primary" href="([^"]+)">([^<]+)</a>', article).groups(),
        )
    return head, foot, items


def example(key, data):
    """Non-interactive, illustrative examples. No client data or invented quotes."""
    d = list(map(escape, data))
    if key == "strategy":
        content = "".join(f'<b>{line}</b>' for line in d[1:5]) + f'<p>{d[5]}</p>'
    elif key == "media":
        bars = "".join(f'<div><b>{d[i]}</b><span>{d[i+2]}</span></div>' for i in (2, 3))
        content = f'<strong>{d[1]}</strong>{bars}<p>{d[6]}</p>'
    elif key == "crm":
        rows = "".join(f'<div><dt>{d[i]}</dt><dd>{d[i+1]}</dd></div>' for i in (2, 4, 6))
        content = f'<strong>{d[1]}</strong><dl>{rows}</dl>'
    elif key == "sales":
        content = "".join(f'<p><b>{d[i]}</b>{d[i+1]}</p>' for i in (1, 3, 5, 7))
    elif key == "web":
        content = (f'<div><strong>{d[1]}</strong><span>{d[2]}</span></div>'
                   f'<p>{d[3]} <span aria-hidden="true">→</span> {d[4]}</p><p>{d[5]}</p>')
    elif key == "creative":
        content = "".join(f'<div><b>{d[i]}</b>{d[i+1]}</div>' for i in (1, 3)) + f'<p>{d[5]}</p>'
    else:
        raise ValueError(key)
    return f'<div class="sample {key}-sample">{content}</div>'


def render(service, lang, sources):
    def say(pt, en):
        return pt if lang == "pt" else en

    key = service["id"]
    copy = service[lang]
    head, foot, catalog = sources[lang]
    entry = catalog[key]
    other = say("en", "pt")
    route = entry["path"]
    alt = sources[other][2][key]["path"]
    home = say("/marketing/", "/marketing/en/")
    title = entry["label"] + say(" para o mercado imobiliário", " for real estate") + " | Cleiton Saturnino"
    # Keep the common shell in sync, including alternate languages and the proposal topic.
    head = re.sub(r"<title>.*?</title>", "<title>" + escape(title) + "</title>", head)
    for prop, content in [("description", copy["lead"]), ("og:description", copy["lead"]), ("og:title", title)]:
        head = re.sub(rf'((?:name|property)="{prop}" content=")[^"]+"', rf'\g<1>{escape(content)}"', head)
    head = head.replace(SITE + CATALOG[lang] + '"', SITE + route + '"')
    head = head.replace(SITE + CATALOG[other] + '"', SITE + alt + '"')
    head = head.replace(f'href="{CATALOG[other]}"', f'href="{alt}"')
    head = head.replace(f'href="{route}"', f'href="{route}" aria-current="page"')
    head = head.replace(' aria-current="page">Soluções<', '>Soluções<').replace(' aria-current="page">Solutions<', '>Solutions<')
    link, button = entry["proposal"]
    head = head.replace(f'href="{home}#proposta"', f'href="{link}"')
    head = head.replace(f'href="{home}#duvidas"', 'href="#duvidas"')
    head = head.replace('<link rel="preload" href="/assets/visita.webp" as="image">', '')
    head = head.replace('<body>', '<body class="service-view">')
    head = head.replace('<script defer src="/assets/atmosphere.js?v=12"></script>',
                        '<link rel="stylesheet" href="/marketing/servico.css?v=12">')
    head = head.replace('<div class="weather" aria-hidden="true"><div class="drift"></div><canvas></canvas></div>', '')
    lines = "\n".join(f'   <li>{escape(s)}</li>' for s in copy["steps"])
    questions = "\n".join(f'   <details><summary>{escape(q)}</summary><p>{escape(a)}</p></details>'
                          for q, a in copy["questions"])
    related = "\n".join(f'   <a href="{v["path"]}">{v["label"]} <span aria-hidden="true">↗</span></a>'
                        for name, v in catalog.items() if name != key)
    return head + f"""<main id="conteudo" tabindex="-1">
 <div class="brief">
  <div class="wrap brief-inner">
   <div class="pitch">
    <a class="back-link" href="{CATALOG[lang]}"><span aria-hidden="true">←</span> {say("Todas as soluções","All solutions")}</a>
    <div class="kicker"><svg aria-hidden="true" class="sol-icon" viewBox="0 0 24 24"><use href="/marketing/icones.svg#{key}"/></svg>{entry['label']}</div>
    <h1>{escape(copy['headline'])}</h1>
    <p>{escape(copy['lead'])}</p>
    <div class="actions">
     <a class="btn primary" href="{link}">{button}</a>
     <a class="how-link" href="#processo">{say("Como funciona","How it works")} <span aria-hidden="true">↓</span></a>
    </div>
   </div>
   <figure class="demo">
    <figcaption><b>{escape(copy['demo'][0])}</b><span>{say("Exemplo","Example")}</span></figcaption>
    {example(key, copy['demo'])}
   </figure>
  </div>
 </div>
 <section class="wrap method" id="processo">
  <div>
   <small>{say("Quando faz sentido","When it helps")}</small>
   <h2>{entry['label']}</h2>
   <p>{escape(copy['situation'])}</p>
  </div>
  <div>
   <h3>{say("Como funciona","How it works")}</h3>
   <ol>
{lines}
   </ol>
  </div>
 </section>
 <section class="deliverables">
  <div class="wrap">
   <div>
    <h2>{say("O que entrego","What I deliver")}</h2>
    {entry['tasks']}
   </div>
   <div class="reading">
    <small>{say("O que acompanho","What I track")}</small>
    <p>{entry["metric"]}</p>
    <a href="{home}#simulador">{say("Simular meu funil","Open the calculator")} <span aria-hidden="true">↗</span></a>
   </div>
  </div>
 </section>
 <section class="wrap story">
  <div>
   <small>{say("Solução aplicada","Client project")}</small>
   <h2>{service["client"]}</h2>
  </div>
  <div>
   <p>{escape(copy["proof"])}</p>
   <a href="{home}#{service['case']}">{say("Ver o case","Read the case study")} <span aria-hidden="true">↗</span></a>
  </div>
 </section>
 <section class="wrap method" id="duvidas">
  <div>
   <small>{say("Investimento","Pricing")}</small>
   <h2>{say("Como preparo a proposta","How I prepare a quote")}</h2>
   <p>{escape(copy["price"])}</p>
   <a class="btn primary" href="{link}">{button}</a>
  </div>
  <div>
   <h3>{say("Dúvidas frequentes","Common questions")}</h3>
{questions}
  </div>
 </section>
 <section class="wrap related">
  <h2>{say("Outras soluções","More solutions")}</h2>
  <div>
{related}
  </div>
 </section>
</main>
""" + foot.strip() + "\n</body></html>\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    sources = {lang: load_catalog(lang) for lang in CATALOG}
    data = json.loads((ROOT / "scripts/services.json").read_text())
    expected = [s["id"] for s in data]
    if len(expected) != 6 or any(list(src[2]) != expected for src in sources.values()):
        raise SystemExit("Service list and catalogues do not match")
    for service in data:
        for lang, (_, _, entries) in sources.items():
            folder = ROOT / entries[service["id"]]["path"].lstrip("/")
            file = folder / "index.html"
            content = render(service, lang, sources)
            if args.check:
                if not file.is_file() or file.read_text() != content:
                    raise SystemExit(f"Run python3 scripts/build_services.py to refresh {file.relative_to(ROOT)}")
            else:
                folder.mkdir(exist_ok=True)
                file.write_text(content)
    print("OK: 6 services × 2 languages")


if __name__ == "__main__":
    main()
