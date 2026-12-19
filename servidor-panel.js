const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = Number(process.env.PORT || 8080);
const mime = {
  '.html':'text/html',
  '.js':'application/javascript',
  '.css':'text/css',
  '.png':'image/png',
  '.jpg':'image/jpeg',
  '.svg':'image/svg+xml',
  '.ico':'image/x-icon',
  '.webp':'image/webp'
};

http.createServer((req,res)=>{
  let p = decodeURIComponent(req.url.split('?')[0]);
  if(p === '/') p = '/index.html';
  const f = path.resolve(root,'.'+p);

  if(!f.startsWith(path.resolve(root)+path.sep)){
    res.writeHead(403);
    return res.end();
  }

  fs.readFile(f,(e,d)=>{
    if(e){
      res.writeHead(404);
      return res.end('No encontrado');
    }
    res.writeHead(200,{
      'Content-Type':mime[path.extname(f)] || 'application/octet-stream'
    });
    res.end(d);
  });
}).listen(port,'0.0.0.0',()=>{
  console.log('Panel escuchando en el puerto ' + port);
});