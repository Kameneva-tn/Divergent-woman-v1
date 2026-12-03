import json, math
import os
D = os.path.dirname(os.path.abspath(__file__)) + '/'
logo = json.load(open(D + 'logo.json'))
mods = json.load(open(D + 'mods.json'))
sign_d = open(D + 'sign.d').read()
ua_d = open(D + 'geo/ua_full.d').read()
ee_d = open(D + 'geo/ee.d').read()

def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')

def logo_svg(tie, text, h_cls='logo-svg'):
    ps = ''.join('<path d="%s" fill="%s"></path>' % (d, text) for d in logo['txt'])
    return ('<svg class="%s" viewBox="0 0 600 369" aria-hidden="true"><path d="%s" fill="%s"></path>%s'
            '<circle cx="229.5" cy="69.5" r="15.5" fill="#FB0011"></circle></svg>') % (h_cls, logo['tie'], tie, ps)

def sym(id_, vb, ds):
    return '<symbol id="%s" viewBox="%s">%s</symbol>' % (id_, vb, ''.join('<path d="%s"></path>' % d for d in ds))

# lips wave (upper-lip / cupid's bow) used by the marquee band
def lip_wave(x0, x1, y, A, n):
    s = 'M%s %s' % (f(x0), f(y))
    w = (x1 - x0) / n
    for k in range(n):
        a = x0 + w * k
        X = lambda t: a + w * t
        Y = lambda v: y - A * v
        s += ' C%s %s %s %s %s %s' % (f(X(.08)), f(Y(.55)), f(X(.15)), f(Y(1)), f(X(.25)), f(Y(1)))
        s += ' C%s %s %s %s %s %s' % (f(X(.35)), f(Y(1)), f(X(.42)), f(Y(.35)), f(X(.5)), f(Y(.35)))
        s += ' C%s %s %s %s %s %s' % (f(X(.58)), f(Y(.35)), f(X(.65)), f(Y(1)), f(X(.75)), f(Y(1)))
        s += ' C%s %s %s %s %s %s' % (f(X(.85)), f(Y(1)), f(X(.92)), f(Y(.55)), f(X(1)), f(Y(0)))
    return s

band_line = lip_wave(-60, 1500, 120, 30, 4)
band_text = lip_wave(-60, 1500, 100, 30, 4)

# ---------- map ----------
W, H = 1000, 669
lat0 = 48.5; k = math.cos(math.radians(lat0)); minLon, maxLon, maxLat = 22.1, 40.25, 52.4
sx = W / ((maxLon - minLon) * k)
def proj(lon, lat): return ((lon - minLon) * k * sx, (maxLat - lat) * sx)
cities = [  # name, lon, lat, label, anchor dx, dy, text-anchor
    ('Кременчук', 33.42, 49.07, 'Кременчук', 26, 44, 'start'),
    ('Полтава', 34.55, 49.59, 'Полтава', 0, -22, 'middle'),
    ('Харків', 36.23, 49.99, 'Харків', 0, -22, 'middle'),
    ('Чугуїв', 36.69, 49.84, 'Чугуїв', 14, 34, 'start'),
    ('Київ', 30.52, 50.45, 'Київ', -18, -16, 'end'),
    ('Кривий Ріг', 33.39, 47.91, 'Кривий Ріг', -18, 8, 'end'),
    ('Кропивницький', 32.26, 48.51, 'Кропивницький', -16, 30, 'end'),
    ('Горішні Плавні', 33.64, 49.01, None, 0, 0, ''),
    ('Олександрія', 33.12, 48.67, None, 0, 0, ''),
    ('Знамʼянка', 32.67, 48.71, None, 0, 0, ''),
    ('Світловодськ', 33.24, 49.05, None, 0, 0, ''),
]
hq = proj(33.42, 49.07)
lines = ''; marks = ''; labels = ''
LD = 0.35  # labels follow their line
for i, (n, lon, lat, lab, dx, dy, ta) in enumerate(cities):
    x, y = proj(lon, lat)
    if i and lab:  # towns hidden under the HQ flower get no mark/line
        lines += '<line x1="%s" y1="%s" x2="%s" y2="%s" pathLength="1" style="transition-delay: %.2fs"></line>' % (f(hq[0]), f(hq[1]), f(x), f(y), 0.08 * i)
        marks += '<use href="#r-hard" x="%s" y="%s" width="18" height="18" fill="#262626"></use>' % (f(x - 9), f(y - 9))
    if lab:
        labels += '<text class="mlabel" x="%s" y="%s" text-anchor="%s" style="transition-delay: %.2fs">%s</text>' % (f(x + dx), f(y + dy), ta, LD + 0.08 * i, lab)
# the four towns around Kremenchuk sit under the HQ flower: list them under its label
near = [c[0] for c in cities if c[3] is None]
kx, ky = hq[0] + 26, hq[1] + 44
for j, n in enumerate(near):
    labels += '<text class="mlabel mlabel-s" x="%s" y="%s" text-anchor="start" style="transition-delay: %.2fs">%s</text>' % (f(kx), f(ky + 30 * (j + 1)), LD + 0.9 + 0.08 * j, n)
ee_tx, ee_ty, ee_s = 712, -178, 0.86
ee_dot = (ee_tx + 150 * ee_s, ee_ty + 100 * ee_s)
marks += '<use href="#r-hard" x="%s" y="%s" width="18" height="18" fill="#262626"></use>' % (f(ee_dot[0] - 9), f(ee_dot[1] - 9))
labels += '<text class="mlabel" x="%s" y="%s" text-anchor="middle" style="transition-delay: %.2fs">Естонія</text>' % (f(ee_dot[0]), f(ee_dot[1] + 40), LD + 1.0)
marks += '<use href="#r-soft" x="%s" y="%s" width="40" height="40" fill="#FB0011"></use>' % (f(hq[0] - 20), f(hq[1] - 20))
map_svg = ('<svg viewBox="0 -190 1000 859" role="img" aria-label="Карта мережі: 10 міст в Україні та представництво в Естонії, головний офіс у Кременчуці">'
           '<path d="%s" fill="url(#pat-dots)" stroke="#C9C9C9" stroke-width="1"></path>'
           '<g transform="translate(%s %s) scale(%s)"><rect x="-14" y="-14" width="328" height="229" fill="none" stroke="#C9C9C9" stroke-width="1.2"></rect>'
           '<path d="%s" fill="url(#pat-dots)" stroke="#C9C9C9" stroke-width="1.2"></path></g>'
           '<g class="nl {{ mapCls }}" stroke="#262626" stroke-width="1.2" fill="none">%s</g>%s<g class="ml" id="ml">%s</g></svg>') % (
    ua_d, ee_tx, ee_ty, ee_s, ee_d, lines, marks, labels)
hq_pct = (hq[0] / 10, (hq[1] + 190) / 859 * 100)

# ---------- defs ----------
defs = ('<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>'
        + sym('r-hard', '1664 0 579 579', mods['hard'])
        + sym('r-soft', '2322 42 496 496', mods['soft'])
        + sym('lips', '1020 118 560 340', mods['lips'])
        + sym('frag', '584 138 272 303', mods['frag'])
        + '<pattern id="pat-dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="2" fill="#BDBDBD"></circle></pattern>'
        + '<pattern id="pat-dual" width="128" height="128" patternUnits="userSpaceOnUse"><rect width="128" height="128" fill="#F5F5F5"></rect>'
          '<use href="#r-hard" x="8" y="8" width="48" height="48" fill="#262626"></use><use href="#r-soft" x="72" y="8" width="48" height="48" fill="#FB0011"></use>'
          '<use href="#r-soft" x="8" y="72" width="48" height="48" fill="#FB0011"></use><use href="#r-hard" x="72" y="72" width="48" height="48" fill="#262626"></use></pattern>'
        + '<pattern id="pat-voice" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#000"></rect>'
          '<use href="#lips" x="12" y="8" width="96" height="52" fill="#FB0011"></use><use href="#lips" x="12" y="68" width="96" height="52" fill="#3B3B3B"></use></pattern>'
        + '<pattern id="pat-bloom" width="96" height="96" patternUnits="userSpaceOnUse"><rect width="96" height="96" fill="#F5F5F5"></rect>'
          '<use href="#r-soft" x="14" y="14" width="68" height="68" fill="#FB0011"></use></pattern>'
        + '<pattern id="pat-move" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#E7E4DE"></rect>'
          '<use href="#frag" x="14" y="10" width="40" height="45" fill="#262626"></use><use href="#frag" x="74" y="66" width="40" height="45" fill="#262626"></use></pattern>'
        + '<pattern id="pat-move2" width="240" height="120" patternUnits="userSpaceOnUse"><rect width="240" height="120" fill="#E7E4DE"></rect>'
          '<use href="#frag" x="14" y="10" width="40" height="45" fill="#262626"></use><use href="#frag" x="74" y="66" width="40" height="45" fill="#262626"></use>'
          '<use href="#frag" x="134" y="10" width="40" height="45" fill="#FB0011"></use><use href="#frag" x="194" y="66" width="40" height="45" fill="#262626"></use></pattern>'
        + '<pattern id="pat-struct" width="110" height="110" patternUnits="userSpaceOnUse"><rect width="110" height="110" fill="#1A1A1A"></rect>'
          '<use href="#r-hard" x="18" y="18" width="74" height="74" fill="#262626"></use></pattern>'
        + '<radialGradient id="g-night" cx="0.72" cy="0.92" r="1.05"><stop offset="0" stop-color="#9E000B"></stop><stop offset="0.32" stop-color="#3F0005"></stop><stop offset="0.7" stop-color="#0B0B0B"></stop><stop offset="1" stop-color="#000"></stop></radialGradient>'
        + '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"></feTurbulence><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0"></feColorMatrix></filter>'
        + '</defs></svg>')

def pat(id_): return '<svg class="pat" aria-hidden="true"><rect width="100%%" height="100%%" fill="url(#%s)"></rect></svg>' % id_

ICON = {
 'econ': '<path d="M4 42H44"></path><path d="M8 42V32l7-4.2V42"></path><path d="M20.5 42V24l7-4.2V42"></path><path d="M33 42V16l7-4.2V42"></path><circle cx="40" cy="6.5" r="2.6" fill="#FB0011" stroke="none"></circle>',
 'biz': '<path d="M19 5h10l2.5 6.5L27 14l5 21-8 9-8-9 5-21-4.5-2.5L19 5Z"></path><circle cx="38" cy="8" r="2.6" fill="#FB0011" stroke="none"></circle>',
 'home': '<path d="M6 21 24 7l18 14"></path><path d="M10 18v24h28V18"></path><path d="M20 42v-9h8v9"></path><circle cx="24" cy="24" r="2.6" fill="#FB0011" stroke="none"></circle>',
 'dual': '<circle cx="18" cy="24" r="11"></circle><circle cx="30" cy="24" r="11"></circle><circle cx="24" cy="24" r="2.6" fill="#FB0011" stroke="none"></circle>',
 'shield': '<path d="M24 5 40 11v12c0 10-7 17-16 20C15 40 8 33 8 23V11Z"></path><path d="M15.5 25c2.4-2.4 4.6-3 8.5 0 3.9-3 6.1-2.4 8.5 0"></path><circle cx="24" cy="15" r="2.6" fill="#FB0011" stroke="none"></circle>',
 'bloom': '<path d="M24 22c-3-6-3-11 0-15 3 4 3 9 0 15Z"></path><path d="M26 24c6-3 11-3 15 0-4 3-9 3-15 0Z"></path><path d="M24 26c3 6 3 11 0 15-3-4-3-9 0-15Z"></path><path d="M22 24c-6 3-11 3-15 0 4-3 9-3 15 0Z"></path><circle cx="24" cy="24" r="2.6" fill="#FB0011" stroke="none"></circle>',
}
def icon(k): return '<svg class="ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">%s</svg>' % ICON[k]

ARROW_NE = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"></path></svg>'
ARROW_R = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"></path></svg>'
ARROW_L = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"></path></svg>'
SOC = {
 'Facebook': '<path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21"></path>',
 'Instagram': '<rect x="3.5" y="3.5" width="17" height="17" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor"></circle>',
 'YouTube': '<rect x="2.5" y="5.5" width="19" height="13" rx="3.5"></rect><path d="M10 9.3v5.4l4.6-2.7Z" fill="currentColor"></path>',
 'Messenger': '<path d="M12 3C7 3 3 6.6 3 11.2c0 2.6 1.3 4.9 3.3 6.4V21l3-1.7c.9.3 1.8.4 2.7.4 5 0 9-3.6 9-8.2S17 3 12 3Z"></path><path d="m7.5 13.5 3-3 2.5 2 3.5-3"></path>',
}
socials = ''.join('<a class="soc" href="#" aria-label="%s"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">%s</svg></a>' % (k, v) for k, v in SOC.items())

directions = [
 ('01', 'econ', 'Економічне посилення жінок, інклюзія та доступ до лідерства'),
 ('02', 'biz', 'Розвиток жіночого підприємництва та підтримка бізнес-екосистеми'),
 ('03', 'home', 'Професійна реінтеграція ВПО-жінок і ветеранок, зайнятість у нетипових сферах'),
 ('04', 'dual', 'Залучення молоді та чоловіків у ґендерно-чутливі трансформації'),
 ('05', 'shield', 'Протидія ґендерно зумовленому насильству та розвиток систем захисту'),
 ('06', 'bloom', 'Інклюзивне відновлення громад і підвищення стійкості'),
]
dir_cards = ''.join(
 '<a class="dcard" href="#"><span class="dcard-top">%s<span class="mono dnum">%s</span></span>'
 '<span class="h3 dtitle">%s</span><span class="mono dmore">Проєкти напрямку %s</span></a>' % (icon(ic), n, t, ARROW_R)
 for n, ic, t in directions)

projects = [
 ('01', 'Активний набір', 'pat-dual', 'Tech Driven Growth', 'Жіноче підприємництво — програма зростання бізнесу для жінок-підприємиць.'),
 ('02', 'Триває', 'pat-voice', 'Досить!', 'Протидія ґендерно зумовленому насильству та розвиток систем захисту.'),
 ('03', 'Триває', 'pat-bloom', 'Стійкі', 'Ментальна підтримка й інклюзивне відновлення громад.'),
]
pol_cards = ''.join(
 '<a class="pol" href="#"><span class="pol-top mono"><span class="pol-n">//%s</span><span>%s</span></span>'
 '<span class="pol-kv">%s<span class="kv-l mono">КВ проєкту</span></span>'
 '<span class="pol-cap"><span class="pol-t">%s</span>%s</span><span class="pol-d mono">%s</span></a>' % (n, st, pat(p), t, ARROW_NE, d)
 for n, st, p, t, d in projects)

offices = [('Кременчук', 'Головний офіс · засновниця', 'Юлія Цибульська', True)] + [
 (c, 'Керівниця осередку', '[Імʼя Прізвище]', False) for c in
 ['Полтава', 'Харків', 'Київ', 'Кривий Ріг', 'Кропивницький', 'Горішні Плавні', 'Олександрія', 'Знамʼянка', 'Світловодськ', 'Чугуїв', 'Естонія']]
off_cells = ''
for c, role, name, isHQ in offices:
    av = ('<span class="av av-hq"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#r-soft" x="7" y="7" width="26" height="26" fill="#FB0011"></use></svg></span>' if isHQ else
          '<span class="av"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#r-hard" x="10" y="10" width="20" height="20" fill="#262626"></use></svg></span>')
    off_cells += '<a class="off" href="#">%s<span class="off-city">%s</span><span class="mono off-role">%s</span><span class="mono off-name">%s</span></a>' % (av, c, role, name)

stories = [('01', 'pat-move2', 'Tech Driven Growth'), ('02', 'pat-voice', 'Власна справа'), ('03', 'pat-dual', 'Досить!')]
slides = ''.join(
 '<article class="slide"><div class="ph ph-portrait">%s<span class="kv-l mono">Фото учасниці</span></div>'
 '<div class="slide-body"><svg class="qmark" viewBox="0 0 560 340" aria-hidden="true"><use href="#lips" width="560" height="340" fill="#FB0011"></use></svg>'
 '<p class="quote">[Цитата учасниці з відгуків — одне-три речення про те, що змінилося в її житті після програми.]</p>'
 '<p class="sname">[Імʼя Прізвище]</p><p class="mono sproj">Проєкт · %s</p></div></article>' % (pat(p), proj_)
 for n, p, proj_ in stories)

news = [
 ('pat-move', 'Подія', 'Конференція Empowering Women Ukraine 2025 у Кременчуці', '[2–3 рядки анонсу з картки новини — підтягуються автоматично з розділу «Медіа».]'),
 ('pat-bloom', 'Блог', '[Заголовок допису з «Блоги Інших» у два рядки]', '[2–3 рядки анонсу з картки новини — підтягуються автоматично з розділу «Медіа».]'),
 ('pat-dual', 'ЗМІ про нас', '[Заголовок публікації про організацію]', '[2–3 рядки анонсу з картки новини — підтягуються автоматично з розділу «Медіа».]'),
]
news_cards = ''.join(
 '<a class="ncard" href="#"><span class="ph ph-news">%s</span><span class="nbody"><span class="nmeta mono"><span>%s</span><span>[ДД.ММ.РРРР]</span></span>'
 '<span class="h3">%s</span><span class="nex">%s</span><span class="mono nmore">Читати далі %s</span></span></a>' % (pat(p), tag, t, ex, ARROW_R)
 for p, tag, t, ex in news)
