// Dependency-free localhost server for the prebuilt Expo web showcase.
import { createServer } from 'node:http';
import { statSync, createReadStream, existsSync } from 'node:fs';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../demo-web');
if(!existsSync(resolve(root,'index.html'))){console.error('Missing web export. Run npm install then npm run export:demo.');process.exit(1);}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.ttf':'font/ttf','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  let path=resolve(root,'.'+pathname);
  if(path!==root&&!path.startsWith(root+sep)){res.writeHead(403).end();return;}
  if(!existsSync(path)||!statSync(path).isFile()){
   if(extname(pathname)&&pathname!=='/'){res.writeHead(404).end();return;}
   path=resolve(root,'index.html');
  }
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
  createReadStream(path).pipe(res);
 }catch{res.writeHead(400).end('Invalid request');}
});
const port=Number(process.env.DEMO_PORT||4173);
server.on('error',e=>{console.error('Cannot start CampusFind on port '+port+': '+e.message);process.exit(1);});
server.listen(port,'127.0.0.1',()=>{
 const url='http://localhost:'+port;
 console.log('CampusFind is ready: '+url+'\nPress Ctrl+C to stop.');
 if(process.platform==='win32'&&!process.env.CAMPUSFIND_NO_OPEN)spawn('cmd.exe',['/d','/c','start','',url],{detached:true,stdio:'ignore'}).unref();
});
