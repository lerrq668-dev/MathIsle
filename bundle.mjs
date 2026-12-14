import {readFileSync,writeFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('./dist/'+f,import.meta.url),'utf8');
const html=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replaceAll('<script src="bank.js"></script>',()=>'<script>'+read('bank.js')+'</script>')
 .replaceAll('<script src="app.js"></script>',()=>'<script>'+read('app.js')+'</script>')
 .replace('src="books.svg"','src="data:image/svg+xml;base64,'+Buffer.from(read('books.svg')).toString('base64')+'"');
writeFileSync(process.argv[2]||'MathIsle.html',html);
