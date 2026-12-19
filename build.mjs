import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const db=JSON.stringify(JSON.parse(read('data/entries.json'))).replaceAll('<','\\u003c')
const js=['validate.mjs','generate.mjs','app.mjs'].map(read).join('\n')
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')
 .replace("await (await fetch('data/entries.json')).json()",()=>db)
writeFileSync('Futecross.html',read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace('<script type="module" src="app.mjs"></script>',()=>'<script type="module">'+js+'</script>'))
