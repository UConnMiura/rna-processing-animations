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
            for name in ['modules.js','animation.js','apa2.js']:
                html=html.replace(f'<script src="../assets/{name}"></script>','<script>'+(root/'assets'/name).read_text()+'</script>')
            html=html.replace('<link rel="stylesheet" href="../assets/style.css">','<style>'+(root/'assets/style.css').read_text()+'</style>')
            html=html.replace('<link rel="stylesheet" href="assets/style.css">','<style>'+(root/'assets/style.css').read_text()+'</style>')
            page.set_content(html)
        else: page.goto(base+'/'+relative)
    load('index.html');assert page.locator('.tile').count()==10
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
    load('animations/10-apa-ii.html')
    assert page.locator('#scene').evaluate('e=>!e.textContent.includes("AAUAAA")')
    page.locator('#timeline').evaluate('(e)=>{e.value=50;e.dispatchEvent(new Event("input"))}')
    early_width=page.locator('#scene rect[fill="#dd8b26"]').first.get_attribute('width')
    if os.environ.get('SCREENSHOT_DIR'):
        page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'apa2-coding-transcription.png'))
    page.locator('#timeline').evaluate('(e)=>{e.value=180;e.dispatchEvent(new Event("input"))}')
    full_width=page.locator('#scene rect[fill="#dd8b26"]').first.get_attribute('width')
    assert 0 < float(early_width) < float(full_width) == 100
    for v in [210,300,360]:
        page.locator('#timeline').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',v)
        assert page.locator('[data-site]').count()==0
        if os.environ.get('SCREENSHOT_DIR') and v==300:
            page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'apa2-short-before-sites.png'))
    page.locator('#timeline').evaluate('(e)=>{e.value=400;e.dispatchEvent(new Event("input"))}')
    partial_height=page.locator('[data-site="shared"]').first.evaluate('e=>Math.abs(Number(e.getAttribute("y2"))-Number(e.getAttribute("y1")))')
    assert 0 < partial_height < 18
    page.locator('#timeline').evaluate('(e)=>{e.value=440;e.dispatchEvent(new Event("input"))}')
    assert page.locator('[data-site="shared"]').count()==2
    assert page.locator('[data-site="additional"]').count()==0
    assert page.locator('#scene').get_by_text('microRNA target sites',exact=True).count()==1
    full_height=page.locator('[data-site="shared"]').first.evaluate('e=>Math.abs(Number(e.getAttribute("y2"))-Number(e.getAttribute("y1")))')
    assert full_height==18 and partial_height < full_height
    if os.environ.get('SCREENSHOT_DIR'):
        page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'apa2-short-after-sites.png'))
    page.locator('#timeline').evaluate('(e)=>{e.value=820;e.dispatchEvent(new Event("input"))}')
    assert page.locator('[data-site="additional"]').count()==0
    if os.environ.get('SCREENSHOT_DIR'):
        page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'apa2-long-before-sites.png'))
    page.locator('#timeline').evaluate('(e)=>{e.value=1000;e.dispatchEvent(new Event("input"))}')
    assert page.locator('[data-site="shared"]').count()==4
    assert page.locator('[data-site="additional"]').count()==3
    assert page.locator('#outcome').inner_text()=='Short and long 3′UTR isoforms'
    assert page.locator('#stage').inner_text()=='Longer 3′UTR = more sites for regulation'
    if os.environ.get('SCREENSHOT_DIR'):
        page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'apa2-final-comparison.png'))
    print('Module 10 APA II OK: sequential processing, delayed site reveal, persistent product comparison.')
    page.locator('#reset').click(); assert page.locator('#percent').inner_text()=='0%'
    page.locator('#step').click(); assert page.locator('#percent').inner_text()!='0%'
    page.locator('#play').click();page.wait_for_timeout(90);page.locator('#play').click()
    load('animations/09-utr-intron-pairing.html')
    geometry=[]
    for v in range(650,811,5):
        page.locator('#timeline').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',v)
        folded=page.locator('path[data-utr="folded"]')
        if folded.count():
            check=folded.evaluate("""path=>{
              const length=path.getTotalLength(), points=[];
              for(let i=0;i<=240;i++) points.push(path.getPointAtLength(length*i/240));
              const orient=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
              const crosses=(a,b,c,d)=>{
                const o1=orient(a,b,c),o2=orient(a,b,d),o3=orient(c,d,a),o4=orient(c,d,b);
                return o1*o2 < -1e-7 && o3*o4 < -1e-7;
              };
              let intersections=0,maxTurn=0,maxTurnAt=0;
              for(let i=1;i<points.length-1;i++){
                const a=points[i-1],b=points[i],c=points[i+1];
                const u={x:b.x-a.x,y:b.y-a.y},w={x:c.x-b.x,y:c.y-b.y};
                const dot=u.x*w.x+u.y*w.y,den=Math.hypot(u.x,u.y)*Math.hypot(w.x,w.y);
                if(den){const turn=Math.acos(Math.max(-1,Math.min(1,dot/den)));if(turn>maxTurn){maxTurn=turn;maxTurnAt=i}}
              }
              for(let i=0;i<points.length-1;i++) for(let j=i+2;j<points.length-1;j++)
                if(crosses(points[i],points[i+1],points[j],points[j+1])) intersections++;
              return {intersections,maxTurn,maxTurnAt};
            }""")
            geometry.append((v,check))
            assert check['intersections']==0,(v,check)
            assert check['maxTurn'] < .14,(v,check)
        if os.environ.get('SCREENSHOT_DIR') and v in [680,710,740,760]:
            page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/f'fold-{v}.png'))
    assert len(geometry)>=30
    print(f'Module 9 geometry OK: {len(geometry)} active folding frames, no self-intersections, smooth sampled tangents.')
    assert not errors,errors
    print(f'PASS: 10 pages, {count} modes, sampled scrub frames, reset, next event, playback; no JavaScript errors.')
    browser.close()
