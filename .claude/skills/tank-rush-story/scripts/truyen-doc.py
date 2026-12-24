#!/usr/bin/env python3
"""A story of the guild as a page to read: python3 -B truyen-doc.py <story.md> <out folder> [--anh]

--anh: first cuts every exhibit the story shows (![...](anh/<name>.png)) out of assets/sprites/truyen-anh.png, twice as
large, into anh/ next to the story; pictures of places (anh/canh-*.jpg) are taken with trip-shots.cjs --bare and stay.
The story is Markdown of the simplest kind: # part, ## chapter, paragraphs, *slanted*, ![words](file), --- and a lone "…".
Out: index.html and the pictures it uses, to be made into an artifact with publish_files."""
import html, json, re, shutil, sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[4]
args = [a for a in sys.argv[1:] if not a.startswith('--')]
if len(args) != 2: sys.exit(__doc__)
story, out = Path(args[0]).resolve(), Path(args[1]).resolve()
text = story.read_text(encoding='utf8')
used = re.findall(r'!\[[^\]]*\]\(anh/([^)]+)\)', text)

if '--anh' in sys.argv:
    q = json.loads((ROOT / 'assets/sprites/manifest.json').read_text(encoding='utf8'))['characters']['truyen']['anh']
    sheet, w, h = Image.open(ROOT / 'assets/sprites' / q['file']).convert('RGB'), q['cellW'], q['cellH']
    for n in used:
        k = n.rsplit('.', 1)[0]
        if k in q['rowOrder']:
            y = q['rowOrder'].index(k) * h
            sheet.crop((0, y, w, y + h)).resize((w * 2, h * 2), Image.NEAREST).quantize(255, dither=0).save(story.parent / 'anh' / n, optimize=True)

inline = lambda t: re.sub(r'\*([^*]+)\*', r'<em>\1</em>', html.escape(t, quote=False))
body, toc, title, lead, k, part = [], [], '', '', 0, 0
for block in re.split(r'\n\s*\n', text.strip()):
    block = ' '.join(block.split())
    m = re.fullmatch(r'!\[([^\]]*)\]\(anh/([^)]+)\)', block)
    if m:
        w, h = Image.open(story.parent / 'anh' / m[2]).size; wide = m[2].startswith('canh-')
        lazy = '' if not body else ' loading="lazy"'
        body.append(f'<figure class="{"canh" if wide else "vat"}"><img src="anh/{m[2]}" width="{w}" height="{h}" alt="{html.escape(m[1])}"{lazy}><figcaption>{inline(m[1])}</figcaption></figure>')
    elif block.startswith('## '):
        k += 1; name = block[3:]; toc.append((2, f'c{k}', name)); body.append(f'<h3 id="c{k}">{inline(name)}</h3>')
    elif block.startswith('# '):
        if not title: title = block[2:]; continue
        part += 1; name = block[2:]; toc.append((1, f'p{part}', name)); a, _, b = name.partition(': ')
        body.append(f'<h2 id="p{part}">' + (f'<span>{inline(a)}</span>{inline(b)}' if b else inline(a)) + '</h2>')
    elif block == '---': continue
    elif block == '…': body.append('<p class="nghi">…</p>')
    elif not lead: lead = block.strip('*')
    else: body.append(('<p class="thoai">' if block.startswith('–') else '<p>') + inline(block) + '</p>')

words = len(re.sub(r'!\[.*?\)', '', text).split()); minutes = round(words / 250 / 5) * 5
links, first = '', True
for lv, i, name in toc:
    a, _, b = name.partition(': ')
    if lv == 1:
        links += ('' if first else '</ol></li>') + f'<li><a class="phan" href="#{i}">{inline(name)}</a><ol>'; first = False
    else: links += f'<li><a href="#{i}">{inline(re.sub(r"^[0-9]+[.] ", "", name))}</a></li>'
links += '</ol></li>'
page = (Path(__file__).parent / 'truyen-doc.html').read_text(encoding='utf8')
for key, value in dict(title=html.escape(title), lead=inline(lead), minutes=str(minutes), links=links.replace('<ol></ol>', ''), body='\n'.join(body)).items(): page = page.replace('{{' + key + '}}', value)
(out / 'anh').mkdir(parents=True, exist_ok=True); (out / 'index.html').write_text(page, encoding='utf8')
for n in set(used) | set(re.findall(r'anh/([\w-]+\.\w+)', page)): shutil.copy(story.parent / 'anh' / n, out / 'anh' / n)
print(f'{out}/index.html · {words} tiếng · {minutes} phút · {len(set(used))} hình')
