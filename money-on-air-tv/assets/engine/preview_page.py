"""Create an offline stage with local media and a shared playback bar."""
from pathlib import Path
import base64, json, html

def preview(directory, scripts, words, seconds, title, width, episode=None, levels=None):
    base=Path(directory)
    wide=episode is not None
    height=width*9//16 if wide else width*16//9
    names=[('Hand','caveat-latin-700-normal.woff2'),('Brush','caveat-brush-latin-400-normal.woff2')]
    fonts=''
    if wide:
        for label,filename in names:
            data=base64.b64encode((base.parent/'fonts'/filename).read_bytes()).decode()
            fonts+="@font-face{font-family:"+label+";src:url(data:font/woff2;base64,"+data+");font-weight:900}"
    conf={'words':words}
    if wide:conf.update(episode=episode,level=levels)
    assignments='const '+','.join(k+'='+json.dumps(v,ensure_ascii=True).replace('<',r'\u003c') for k,v in conf.items())+';'
    links=''.join('<script src="'+html.escape(n,quote=True)+'.js"></script>' for n in scripts)
    kind='wide' if wide else 'vertical'
    name=html.escape(title)
    page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{name}</title>
<link rel="stylesheet" href="../player.css"><style>{fonts}</style></head>
<body data-format="{kind}"><main><header><a href="../../START_HERE.html">← Studio</a><b>{name}</b></header>
<section><canvas width="{width}" height="{height}"></canvas></section>
<footer><button disabled>Play</button><input type="range" min="0" max="{seconds}" step="0.001" value="0" aria-label="Time">
<output>Loading…</output></footer><audio src="mix.wav" preload="metadata"></audio>
</main><script>{assignments}</script>{links}<script src="../player.js"></script></body></html>'''
    (base/('stage.html' if wide else 'play.html')).write_text(page,encoding='utf8')
