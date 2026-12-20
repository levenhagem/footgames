from playwright.sync_api import sync_playwright
import json
db={q:w['answer'] for w in json.load(open('data/entries.json')) for q in w['clues']}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':1366,'height':850})
 p.on('pageerror',lambda e:print('error',e))
 from pathlib import Path
 p.set_content(Path('Futecross.html').read_text())
 assert p.locator('.cell').count()==0
 p.screenshot(path='/tmp/start.png')
 p.locator('form .primary').click()
 p.wait_for_selector('.cell',timeout=3000)
 assert not p.locator('.cell svg').count()
 for width in (360,393,999,1366):
  p.set_viewport_size({'width':width,'height':850})
  sizes=p.locator('.cell').evaluate_all('els=>els.map(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height])')
  assert len({v for pair in sizes for v in pair})==1
 assert p.evaluate("async()=> (await document.fonts.load('700 16px Urbanist')).length>0")
 p.screenshot(path='/tmp/game.png')
 p.keyboard.press('a')
 assert p.locator('.letter').all_text_contents().count('A')==1
 p.keyboard.press('Backspace')
 assert not any(p.locator('.letter').all_text_contents())
 for i in range(12):
  r=p.locator('.clue').nth(i)
  if r.evaluate("e=>e.classList.contains('filled')"):continue
  assert r.evaluate("e=>e.classList.contains('selected')")
  a=db[r.evaluate('e=>e.lastChild.textContent')]
  while not r.evaluate("e=>e.classList.contains('filled')"):
   n=int(p.locator('.entry').get_attribute('aria-label').split('letra ')[-1])
   p.keyboard.type(a[n-1])
 assert p.locator('#info').is_visible()
 p.locator('#info button').click()
 p.locator('.new').click()
 p.locator('[name=qty]').press('End')
 p.locator('form .primary').click()
 p.wait_for_selector('dialog',state='hidden',timeout=2500)
 p.pdf(path='/tmp/game.pdf',prefer_css_page_size=True)
 p.set_viewport_size({'width':375,'height':812})
 p.locator('.cell').first.click()
 p.set_viewport_size({'width':375,'height':460})
 p.screenshot(path='/tmp/mobile.png')
 print(p.locator('#board').bounding_box(),p.locator('#dock').bounding_box())
 p.set_viewport_size({'width':375,'height':812})
 p.locator('.entry').blur()
 p.locator('.clue').last.click()
 assert p.locator('#board').bounding_box()['y']>=0
 p.locator('.entry').blur()
 p.evaluate('window.scrollTo(0,0)')
 p.locator('.new').click()
 p.select_option('[name=cat]',label='Técnicos')
 p.select_option('[name=diff]',value='easy')
 p.locator('form .primary').click()
 assert 'Só há' in p.locator('[role=alert]').inner_text()
 p.select_option('[name=cat]',label='Clubes brasileiros')
 p.select_option('[name=diff]',value='hard')
 p.locator('form .primary').click()
 p.wait_for_selector('dialog',state='hidden',timeout=2000)
 p.pdf(path='/tmp/hard.pdf',prefer_css_page_size=True)
 # Reproduz LU_A_L em uma palavra de seis ou mais casas.
 for row in p.locator('.clue').all():
  if len(db[row.evaluate('e=>e.lastChild.textContent')])>=6:
   row.click()
   break
 else:
  raise AssertionError('Nenhuma palavra longa')
 move='ArrowRight' if row.evaluate("e=>e.parentNode===document.querySelector('.group')") else 'ArrowDown'
 p.keyboard.type('LU')
 p.keyboard.press(move)
 p.keyboard.type('A')
 p.keyboard.press(move)
 p.keyboard.type('L')
 row.click()
 def position():
  return int(p.locator('.entry').get_attribute('aria-label').split('letra ')[-1])
 assert position()==3
 p.keyboard.type('S')
 assert position()==5
 p.keyboard.press('Backspace')
 assert position()==3
 p.keyboard.type('SI')
 assert p.locator('.letter').all_text_contents().count('A')==1
