#!/usr/bin/env python3
"""Review frames: open a card headless, step its fixed clock to each time, save a still into frames/.
usage: shots.py <slug> t1 t2 ... [--size 1600x900] [--query test] [--live]   (--live: screenshot the cover, click Open, wait)"""
import sys, pathlib, subprocess, time, socket
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; out = root / 'frames'; out.mkdir(exist_ok=True)
argv = sys.argv[1:]; opt = {}
while '--size' in argv or '--query' in argv:
    for k in ('--size', '--query'):
        if k in argv: i = argv.index(k); opt[k] = argv[i + 1]; del argv[i:i + 2]
live = '--live' in argv; argv = [a for a in argv if a != '--live']
slug, times = argv[0], argv[1:]
w, h = map(int, opt.get('--size', '1600x900').split('x')); q = 'capture' + ('&' + opt['--query'] if '--query' in opt else '')
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1', '-d', str(root)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.6)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', headless=True, args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 600 else 1)
        logs = []; pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
        t0 = time.time(); pg.goto(f'http://127.0.0.1:{port}/{slug}/' + ('' if live else '?' + q))
        tag = f'{slug}-{w}x{h}'
        if live:
            pg.wait_for_timeout(400); pg.screenshot(path=str(out / f'{tag}-cover0.png'))
        try: pg.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
        except Exception as e: print('NOT READY', e)
        print('ready in', round(time.time() - t0, 1), 's; buildMs', pg.evaluate('window.__papercraft && window.__papercraft.buildMs'), 'pieces', pg.evaluate('window.__papercraft && window.__papercraft.pieces'))
        if live:
            pg.wait_for_selector('#open:not([disabled])'); pg.screenshot(path=str(out / f'{tag}-cover.png')); pg.click('#open')
            for t in times: pg.wait_for_timeout(int(float(t) * 1000)); f = out / f'{tag}-live{t.replace(".", "_")}.png'; pg.screenshot(path=str(f)); print(f)
        else:
            last = None
            for a in times:
                t = float(a)
                if last is None or t < last: pg.evaluate('window.__papercraft.restart()'); last = 0
                pg.evaluate(f'window.__papercraft.step({t - last})'); last = t
                pg.wait_for_timeout(250); f = out / f'{tag}-t{a.replace(".", "_")}.png'; pg.screenshot(path=str(f)); print(f, 'cards', pg.evaluate('window.__papercraft.cards()'))
        for l in logs[:25]: print(l[:500])
        b.close()
finally:
    srv.terminate()
