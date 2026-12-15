import re
import runpy, os
G = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gen.py'))
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = os.path.join(D, '..', 'index.html')
pat, icon = G['pat'], G['icon']
ARROW_R, ARROW_NE, ARROW_L = G['ARROW_R'], G['ARROW_NE'], G['ARROW_L']
sign_d = G['sign_d']
body, knot = sign_d.split('ZM')
body += 'Z'; knot = 'M' + knot

directions = [
 ('01', 'econ', 'Економічне посилення жінок, інклюзія та доступ до лідерства'),
 ('02', 'biz', 'Розвиток жіночого підприємництва та підтримка бізнес-екосистеми'),
 ('03', 'home', 'Професійна реінтеграція ВПО-жінок та ветеранів, зайнятість у стереотипно нетипових сферах'),
 ('04', 'dual', 'Залучення молоді та чоловіків у ґендерно-чутливі трансформації'),
 ('05', 'shield', 'Протидія ґендерно зумовленому насильству та розвиток систем захисту'),
 ('06', 'bloom', 'Інклюзивне відновлення громад і підвищення стійкості'),
]
dir_cards = ''.join(
 '<a class="dcard" href="#" data-reach><span class="dcard-top">%s<span class="mono dnum">%s</span></span>'
 '<span class="h3">%s</span><span class="mono dmore">Проєкти напрямку %s</span></a>' % (icon(ic), n, t, ARROW_R)
 for n, ic, t in directions)

projects = [
 ('01', 'Підприємництво', 'tdg', 'Tech Driven Growth', 'Програма акселерації для жінок-підприємиць.', '50% 50%'),
 ('02', 'Протидія насильству', 'dosyt', 'Досить!', 'Допомагаємо долати насильство.', '30% 50%'),
 ('03', 'Відновлення громад', 'stiyki', 'Стійкі', 'Проєкт з надання ментальної підтримки та соціально-психологічного супроводу.', '50% 30%'),
]
pol_cards = ''.join(
 '<a class="pol" href="#" data-reach><span class="pol-top mono"><span class="pol-n">//%s</span><span>%s</span></span>'
 '<span class="pol-kv"><img class="pat" src="img/proj-%s.jpg" alt="Обкладинка проєкту «%s»" style="object-fit:cover;object-position:%s" loading="lazy"></span>'
 '<span class="pol-cap"><span class="pol-t">%s</span>%s</span><span class="pol-d mono">%s</span></a>' % (n, tag, p, t, pos, t, ARROW_NE, d)
 for n, tag, p, t, d, pos in projects)

B = 'https://www.divergentwoman.com/'
heads = {
 'Кременчук': ('Засновниця та голова', 'Юлія Цибульська', 'kremenchuk', B, True),
 'Полтава': ('Керівниця', 'Ганна Демʼяненко', 'poltava', B + 'poltava', False),
 'Харків': ('Голова ГО «Інша Жінка»', 'Юлія Цибульська', 'kremenchuk', B + 'kharkiv', False),
 'Київ': ('Керівниця', 'Крістіна Демидова', 'kyiv', B + 'kiyv', False),
 'Кривий Ріг': ('Керівниця', 'Марина Кучер', 'kryvyirih', B + 'kryviyrig', False),
 'Кропивницький': ('Керівниця', 'Ірина Варакута', 'kropyvnytskyi', B + 'kropyvnytskyi', False),
 'Горішні Плавні': ('Керівниця', 'Ірина Гуржій', 'gplavni', B + 'gorishniplavni', False),
 'Олександрія': ('Керівниця', 'Анна Орловська', 'oleksandriya', B + 'oleksandriya', False),
 'Знамʼянка': ('Керівниця', 'Христина Швець', 'znamianka', B + 'znamenka', False),
 'Світловодськ': ('Керівниця', 'Яна Кучугура', 'svitlovodsk', B + 'svitlovodsk', False),
 'Чугуїв': ('Керівниця', 'Ірина Кузнецова', 'chuhuiv', B + 'chuhuiv', False),
 'Естонія': ('Керівниця', 'Єлизавета Пузиревська', 'estonia', B + 'estonia', False),
}
order = ['Полтава', 'Естонія', 'Харків', 'Кривий Ріг', 'Горішні Плавні', 'Олександрія', 'Знамʼянка', 'Світловодськ', 'Київ', 'Чугуїв', 'Кропивницький']  # як на divergentwoman.com; Кременчук — головний офіс, не представництво
off_cells = ''
for c in order:
    role, name, ph, url, hq = heads[c]
    av = ('<span class="av av-hq"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#r-soft" x="7" y="7" width="26" height="26" fill="#FB0011"></use></svg></span>' if hq else
          '<span class="av"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#r-hard" x="10" y="10" width="20" height="20" fill="#262626"></use></svg></span>')
    av = '<span class="avs">%s<img class="av-ph" src="img/h/%s.jpg" alt="%s" loading="lazy"></span>' % (av, ph, name)
    page = 'Сайт організації' if hq else 'Сторінка осередку'
    off_cells += ('<a class="off" href="%s" target="_blank" rel="noopener" data-reach>%s<span class="off-city">%s</span>'
                  '<span class="mono off-role">%s</span><span class="off-name">%s</span><span class="mono off-link">%s →</span></a>') % (url, av, c, role, name, page)

# 12-та клітинка сітки: ще не відкрите представництво
off_cells += ('<a class="off off-open" href="#" data-cursor="Анкета" data-reach><span class="avs"><span class="av av-off"><svg viewBox="0 0 40 40" aria-hidden="true">'
              '<use href="#r-hard" x="10" y="10" width="20" height="20" fill="currentColor"></use></svg></span></span><span class="off-city">Твоє місто?</span>'
              '<span class="mono off-link">Очолити представництво →</span></a>')

# сторінки по 4 плитки: на мобільному гортаються сторінками 2×2, на десктопі обгортка «прозора»
_cells = re.findall(r'<a class="off[ "].*?</a>', off_cells, re.S)
off_cells = ''.join('<div class="off-pg">%s</div>' % ''.join(_cells[i:i + 4]) for i in range(0, len(_cells), 4))

stories = [
 ('img:story-1.jpg', '«Розпочати з нуля»: 50-річна переселенка зі Слов’янська розповіла, як зумба змінила її життя', 'Історія · Підтримка ВПО'),
 ('img:story-2.jpg', 'Випуск групи «Слюсар/ка з механоскладальних робіт»', 'Проєкт · Навчаємо жінок «чоловічим» професіям'),
 ('img:story-3.jpg', 'Tech-Driven Growth — більше, ніж акселераційна програма', 'Проєкт · Tech Driven Growth'),
]
slides = ''.join(
 '<article class="slide"><div class="ph ph-portrait">%s</div>'
 '<div><svg class="qmark" viewBox="0 0 560 340" aria-hidden="true"><use href="#lips" width="560" height="340" fill="#FB0011"></use></svg>'
 '<p class="story">%s</p><p class="mono sproj">%s</p><a class="btn btn-light" href="#" data-cursor="Відео">Дивитися історію %s</a></div></article>' % (('<img class="pat" src="img/%s" alt="" loading="lazy" style="object-fit:cover;object-position:50%% 30%%">' % p[4:]) if p.startswith('img:') else pat(p) + '<span class="kv-l mono">Фото учасниці</span>', t, m, ARROW_NE)
 for p, t, m in stories)

news = [
 ('news-1', 'Подія · Відео', 'Підсумкова бізнес-конференція «Empowering Women Ukraine 2025» у Кременчуці', 'https://youtu.be/j-Mof57qr5A'),
 ('news-2', 'Новина · Відео', 'Створення Ради жінок-підприємниць Полтавщини', 'https://youtu.be/JA87Tt1bC6g'),
 ('news-3', 'Подія · Відео', 'Проєкт DoLadu Camp 8 у Полтаві за підтримки Полтавської ОВА та ГО «Інша Жінка»', 'https://youtu.be/Ti-e6yx38y4'),
]
news_cards = ''.join(
 '<a class="ncard" href="%s" target="_blank" rel="noopener" data-reach data-cursor="Відео"><span class="ph ph-news"><img class="pat" src="img/%s.jpg" alt="" loading="lazy" style="object-fit:cover"></span><span class="nbody"><span class="nmeta mono"><span>%s</span></span>'
 '<span class="h3">%s</span><span class="mono nmore">Дивитися %s</span></span></a>' % (u, p, tag, t, ARROW_R)
 for p, tag, t, u in news)

partners = [('undp', 'UNDP'), ('unicef', 'UNICEF'), ('unfpa', 'UNFPA'), ('unhcr', 'UNHCR'), ('drc', 'Danish Refugee Council'), ('usaid', 'USAID'), ('eed', 'European Endowment for Democracy'), ('crown', 'Crown Agents'), ('canada', 'Посольство Канади'), ('israel', 'Держава Ізраїль'), ('uhf', 'Ukraine Humanitarian Fund'), ('ocha', 'OCHA'), ('rw', 'RW response'), ('p9', 'Партнер')]
cell = '<span class="plogo"%s><img src="img/p/%s.png" alt="%s" loading="lazy"></span>'
pl = ''.join(cell % ('', k, n) for k, n in partners) + ''.join(cell % (' aria-hidden="true"', k, '') for k, n in partners)

caps = [('L', 40, 'Економічне посилення', 'Економічне посилення жінок, інклюзія та доступ до лідерства.'),
        ('L', 88, 'Жіноче підприємництво', 'Розвиток жіночого підприємництва та підтримка бізнес-екосистеми.'),
        ('L', 136, 'Реінтеграція', 'Професійна реінтеграція ВПО-жінок та ветеранів, зайнятість у стереотипно нетипових сферах.'),
        ('R', 40, 'Молодь і чоловіки', 'Залучення молоді та чоловіків у ґендерно-чутливі трансформації.'),
        ('R', 88, 'Протидія насильству', 'Протидія ґендерно зумовленому насильству та розвиток систем захисту.'),
        ('R', 136, 'Відновлення громад', 'Інклюзивне відновлення громад і підвищення стійкості.')]
cap_items = ''.join('<a class="cap-item" href="#" data-side="%s" data-th="%d" data-reach><span class="cap-t">%s</span><span class="cap-d">%s</span><i class="cap-node" aria-hidden="true"></i></a>' % c for c in caps)
def ico(sym, fill, cls=''):
    vb = {'r-soft': '0 0 40 40', 'r-hard': '0 0 40 40', 'lips': '0 0 56 34', 'frag': '0 0 30 34'}[sym]
    w, h = [int(x) for x in vb.split()[2:]]
    return '<svg viewBox="%s"%s aria-hidden="true"><use href="#%s" width="%d" height="%d" fill="%s"></use></svg>' % (vb, (' class="%s"' % cls) if cls else '', sym, w, h, fill)
def grid(items, cols, gap=4):
    return '<div class="icos" style="--cols:%d;--gap:%dpx">%s</div>' % (cols, gap, ''.join('<span style="display:contents">%s</span>' % it for it in items))
cards = []
people = [ico('lips', '#FB0011') for _ in range(24)]
cards.append(('Допомога', 'red', '<span data-count="120000" data-suf="+">120 000+</span>', 'red', 'людей отримали допомогу з 25.02.2022', grid(people, 6, 6), ico('lips', '#FB0011') + ' = 5 000 людей'))
inits = [ico('r-hard', '#262626') for _ in range(140)]
cards.append(('Ініціативи', '', '<span data-count="140" data-suf="+">140+</span>', '', 'реалізованих ініціатив', grid(inits, 14, 2), ico('r-hard', '#262626') + ' = 1 ініціатива'))
offs = [ico('r-hard', '#262626') for _ in range(10)] + [ico('r-soft', '#FB0011')]
cards.append(('Мережа', '', '<span data-count="11" data-suf="">11</span>', '', 'представництв в Україні та Естонії', grid(offs, 6, 6), ico('r-hard', '#262626') + ' = 1 представництво'))
years = [ico('frag', '#262626') for _ in range(8)] + [ico('frag', '#FB0011')]
cards.append(('Захист', '', '9 років', '', 'захищаємо жінок з 2018 року', '<div class="sc-tl"><p class="sc-row mono"><span>2018</span><span>2027</span></p>' + grid(years, 9, 6) + '</div>', ico('frag', '#262626') + ' = 1 рік роботи'))
stat_cards = ''.join('<article class="scard" data-reach><p class="sc-l mono"><span>%s</span><i class="sc-dot %s"></i></p><p class="num %s">%s</p><p class="sc-d">%s</p>%s<p class="sc-leg mono">%s</p></article>' % (l, dot, nc, n, d, gr, leg) for (l, dot, n, nc, d, gr, leg) in cards)
tpl = open(D + 'tpl_site.html').read()
map_svg = G['map_svg'].replace('class="nl {{ mapCls }}"', 'class="nl" id="nl"')
out = (tpl.replace('@@DEFS@@', G['defs'])
 .replace('@@LOGO_DARK@@', G['logo_svg']('#262626', '#262626').replace('<circle cx="229.5"', '<circle id="signdot" cx="229.5"')).replace('@@LOGO_LIGHT@@', G['logo_svg']('#F5F5F5', '#F5F5F5'))
 .replace('@@LD_LOGO@@', '<path class="ld-fill" d="%s"></path>' % G['logo']['tie'] + ''.join('<path class="ld-txt" style="transition-delay:%dms" d="%s"></path>' % (120 + 55 * i, d) for i, d in enumerate(G['logo']['txt']))).replace('@@SIGN_BODY@@', body).replace('@@SIGN_KNOT@@', knot).replace('@@SIGN_D@@', sign_d)
 .replace('@@CAP_ITEMS@@', cap_items).replace('@@STAT_CARDS@@', stat_cards).replace('@@POL_CARDS@@', pol_cards).replace('@@OFFICES@@', off_cells)
 .replace('@@SLIDES@@', slides).replace('@@NEWS@@', news_cards).replace('@@PARTNERS@@', pl)
 .replace('@@MAP@@', map_svg).replace('@@HQX@@', '%.2f' % G['hq_pct'][0]).replace('@@HQY@@', '%.2f' % G['hq_pct'][1])
 .replace('@@SOCIALS@@', G['socials'])
 .replace('@@ARROW_R@@', ARROW_R).replace('@@ARROW_NE@@', ARROW_NE).replace('@@ARROW_L@@', ARROW_L)
 .replace('@@SCRIPT@@', open(D + 'thread.js').read()))
assert '@@' not in out, out[out.index('@@') - 50: out.index('@@') + 50]
assert '{{' not in out
open(OUT, 'w').write(out)
print(len(out))
