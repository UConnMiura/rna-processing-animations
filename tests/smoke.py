"""Optional browser QA: pip install playwright; playwright install chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
base=os.environ.get("BASE_URL", "http://127.0.0.1:8000")
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    options={'headless':True,'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM_PATH'): options['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**options)
    page=browser.new_page(viewport={'width':1000,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def load(relative):
        if os.environ.get('INLINE_TEST'):
            html=(root/relative).read_text()
            for name in ['modules.js','animation.js']:
                html=html.replace(f'<script src="../assets/{name}"></script>','<script>'+(root/'assets'/name).read_text()+'</script>')
            html=html.replace('<link rel="stylesheet" href="../assets/style.css">','<style>'+(root/'assets/style.css').read_text()+'</style>')
            html=html.replace('<link rel="stylesheet" href="assets/style.css">','<style>'+(root/'assets/style.css').read_text()+'</style>')
            page.set_content(html)
        else: page.goto(base+'/'+relative)
    load('index.html');assert page.locator('.tile').count()==9
    count=0
    for f in sorted((root/'animations').glob('*.html')):
        load("animations/"+f.name); assert page.locator('#scene path').count()>0
        for mode in range(page.locator('#modes button').count()):
            page.locator('#modes button').nth(mode).click()
            for v in [0,100,250,350,480,600,650,680,710,740,760,790,810,870,950,1000]:
                page.locator('#timeline').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',v)
                assert page.locator('#percent').inner_text()==str(round(v/10))+'%'
                assert not page.locator('#scene').evaluate('(e)=>/NaN|Infinity/.test(e.innerHTML)')
            page.locator('#reset').click(); assert page.locator('#percent').inner_text()=='0%'
            page.locator('#step').click(); assert page.locator('#percent').inner_text()!='0%'
            page.locator('#play').click();page.wait_for_timeout(90);page.locator('#play').click();count+=1
        print(f.name,'OK')
    load('animations/09-utr-intron-pairing.html')
    for v in [680,710,740,760]:
        page.locator('#timeline').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',v)
        if os.environ.get('SCREENSHOT_DIR'):page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/f'fold-{v}.png'))
    assert not errors,errors
    print(f'PASS: 9 pages, {count} modes, sampled scrub frames, reset, next event, playback; no JavaScript errors.')
    browser.close()
