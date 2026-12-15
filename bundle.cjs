// Usage: node bundle.cjs path/to/Tank-Rush.html
const fs = require('node:fs');
const read = file => fs.readFileSync(__dirname+'/dist/'+file,'utf8');
function inline(file){
  const mime={svg:'image/svg+xml',png:'image/png',woff2:'font/woff2'}[file.split('.').pop()];
  return 'data:'+mime+';base64,'+fs.readFileSync(__dirname+'/dist/'+file).toString('base64');
}
const css=read('style.css').replace(/url\(([^)]+)\)/g,(_,file)=>'url('+inline(file)+')');
const html=read('index.html')
  .replace(/(tank|logo)\.svg/g,inline)
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>')
  .replace('</body>',()=>'<script type="text/plain">'+read('font.LICENSE.txt')+read('peerjs.LICENSE.txt')+'</script></body>');
fs.writeFileSync(process.argv[2],html);
