from playwright.sync_api import sync_playwright
import json
db={q:w['answer'] for w in json.load(open('data/entries.json')) for q in w['clues']}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':1366,'height':850})
 p.on('pageerror',lambda e:print('error',e))
 from pathlib import Path
 p.set_content(Path('Futecross.html').read_text())
 p.wait_for_selector('.cell',timeout=3000)
 p.screenshot(path='/tmp/game.png')
 p.keyboard.press('a')
 assert p.locator('.letter').all_text_contents().count('A')==1
 p.keyboard.press('Backspace')
 assert not any(p.locator('.letter').all_text_contents())
 for i in range(12):
  r=p.locator('.clue').nth(i)
  a=db[r.evaluate('e=>e.lastChild.textContent')]
  r.click()
  for j in range(len(a)):
   if p.locator('.entry').get_attribute('aria-label').endswith('letra 1'):break
   p.keyboard.press('ArrowLeft' if r.evaluate("e=>e.parentNode===document.querySelector('.group')") else 'ArrowUp')
  p.keyboard.type(a)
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
