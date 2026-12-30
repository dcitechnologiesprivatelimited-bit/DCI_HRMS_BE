import { DCI_ID_LOGO, DCI_ID_QR } from './assets.js';
import { esc } from './sharedHelpers.js';

export function renderIdCardHtml(fields = {}) {
  const data = {
    name: fields.name || 'Employee Name',
    role: fields.role || 'Software Engineer',
    id: fields.id || 'DCI-001',
    blood: fields.blood || 'O+',
    phone: fields.phone || '',
    photoDataUrl: fields.photoDataUrl || '',
    photoShape: fields.photoShape || 'circle',
    photoZoom: Number(fields.photoZoom || 100),
    photoX: Number(fields.photoX || 0),
    photoY: Number(fields.photoY || 0),
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>DCI ID Card - ${esc(data.name)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    background: #eef1f5;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 20px;
    min-height: 100vh;
  }
  .cards {
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    justify-content: center;
    align-items: flex-start;
  }
  .card-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .card-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: #5d718a;
  }
  canvas {
    width: 320px;
    height: 507px;
    border-radius: 16px;
    box-shadow: 0 12px 32px rgba(7, 25, 51, 0.16);
    background: #fff;
  }
  @media print {
    body { background: #fff; padding: 10mm; }
    canvas { box-shadow: none; border: 1px solid #dfe7ee; width: 54mm; height: 85.6mm; border-radius: 3mm; }
    .card-label { display: none; }
  }
</style>
</head>
<body>
  <div class="cards">
    <div class="card-wrap">
      <div class="card-label">Front Side</div>
      <canvas id="c1" width="1080" height="1710"></canvas>
    </div>
    <div class="card-wrap">
      <div class="card-label">Back Side</div>
      <canvas id="c2" width="1080" height="1710"></canvas>
    </div>
  </div>
<script>
const LOGO_SRC = ${JSON.stringify(DCI_ID_LOGO)};
const QR_SRC = ${JSON.stringify(DCI_ID_QR)};
const DATA = ${JSON.stringify(data)};

const N = '#071933', T = '#0b84a8', O = '#ec5b25';
const c1 = document.getElementById('c1'), c2 = document.getElementById('c2');
const a = c1.getContext('2d'), b = c2.getContext('2d');
const logo = new Image(); logo.src = LOGO_SRC;
const qr = new Image(); qr.src = QR_SRC;
let photo = null;
if (DATA.photoDataUrl) {
  photo = new Image();
  photo.onload = () => draw();
  photo.src = DATA.photoDataUrl;
  if (photo.decode) {
    photo.decode().then(() => draw()).catch(() => {});
  }
}

const rr = (c,x,y,w,h,r,f) => { c.beginPath(); c.roundRect(x,y,w,h,r); if(f){c.fillStyle=f;c.fill()} };
const ellipse = (c,x,y,rx,ry,f) => { c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); if(f){c.fillStyle=f;c.fill()} };
function txt(c,s,x,y,size,color,w=400,align='left',maxW=9999){
  c.fillStyle=color; c.font=w+' '+size+'px Arial'; c.textAlign=align; c.textBaseline='middle';
  c.fillText(String(s||''), x, y, maxW);
}
function imageCover(c,img,x,y,w,h,z=1,ox=0,oy=0){
  const s=Math.max(w/img.width,h/img.height)*z, dw=img.width*s, dh=img.height*s;
  c.drawImage(img, x+(w-dw)/2+ox, y+(h-dh)/2+oy, dw, dh);
}
function fit(c,s,maxW,start,min=20){
  let sz=start;
  while(sz>min){ c.font='700 '+sz+'px Arial'; if(c.measureText(s).width<=maxW) break; sz-=2; }
  return sz;
}
function drawLogoFit(c,x,y,w,h){
  if(!logo.complete||!logo.naturalWidth)return;
  const s=Math.min(w/logo.width,h/logo.height), dw=logo.width*s, dh=logo.height*s;
  c.drawImage(logo, x+(w-dw)/2, y+(h-dh)/2, dw, dh);
}
function poly(c,x,y,s,sides,rot=0){
  const cx=x+s/2, cy=y+s/2, r=s/2;
  c.beginPath();
  for(let i=0;i<sides;i++){
    const ang=rot+i*Math.PI*2/sides;
    const px=cx+r*Math.cos(ang), py=cy+r*Math.sin(ang);
    i?c.lineTo(px,py):c.moveTo(px,py);
  }
  c.closePath();
}
function photoPath(c,x,y,s,shape,inset=0){
  x+=inset; y+=inset; s-=inset*2;
  if(shape==='circle'){ c.beginPath(); c.arc(x+s/2,y+s/2,s/2,0,Math.PI*2); }
  else if(shape==='hex'){ poly(c,x,y,s,6,-Math.PI/2); }
  else if(shape==='squircle'){ c.beginPath(); c.roundRect(x,y,s,s,s*.24); }
  else{ c.beginPath(); c.roundRect(x,y,s,s,32); }
}
function curve(c,y,color,dy=0){
  c.fillStyle=color; c.beginPath(); c.moveTo(0,y+dy);
  c.bezierCurveTo(300,y-110+dy,720,y+110+dy,1080,y-40+dy);
  c.lineTo(1080,1710); c.lineTo(0,1710); c.closePath(); c.fill();
}
function stripes(c,y,h){ c.fillStyle=O; c.fillRect(0,y,720,h); c.fillStyle=T; c.fillRect(720,y,360,h); }

function drawFront(){
  a.fillStyle='#fff'; a.fillRect(0,0,1080,1710);
  drawLogoFit(a,230,55,620,240);
  curve(a,640,O,-26); curve(a,640,T,-12); curve(a,640,N,6);
  const shape = DATA.photoShape || 'circle';
  a.save(); a.shadowColor='rgba(3,20,45,.35)'; a.shadowBlur=40; a.shadowOffsetY=14;
  photoPath(a,260,330,560,shape); a.fillStyle='#fff'; a.fill(); a.restore();
  a.save(); photoPath(a,260,330,560,shape,18); a.clip();
  a.fillStyle='#eaf0f5'; a.fillRect(260,330,560,560);
  if(photo && photo.complete && photo.naturalWidth){
    imageCover(a,photo,260,330,560,560,(DATA.photoZoom||100)/100,DATA.photoX||0,DATA.photoY||0);
  } else {
    txt(a,'PHOTO',540,610,42,'#9aa8b1',700,'center');
  }
  a.restore();
  const name = DATA.name;
  if(name) txt(a,name,540,972,fit(a,name,940,82),'#fff',700,'center',940);
  const role = String(DATA.role||'').toUpperCase();
  if(role){
    const sz = fit(a,role,760,42);
    a.font = '700 '+sz+'px Arial';
    const w = Math.min(900, a.measureText(role).width+110);
    rr(a,540-w/2,1040,w,82,41,O);
    txt(a,role,540,1083,sz,'#fff',700,'center',w-60);
  }
  const rows=[['EMPLOYEE ID',DATA.id],['BLOOD GROUP',DATA.blood],['PHONE',DATA.phone]].filter(r=>r[1]);
  if(rows.length){
    rr(a,80,1175,920,rows.length*112+30,34,'#fff');
    rows.forEach(([k,v],i)=>{
      const y=1246+i*112;
      if(i){ a.fillStyle='#dfe7ee'; a.fillRect(125,y-57,830,3); }
      rr(a,125,y-27,9,54,4,i===1?O:T);
      txt(a,k,160,y,29,'#5d718a',700);
      txt(a,v,955,y,42,N,700,'right',520);
    });
  }
  txt(a,'DCI TECHNOLOGIES PRIVATE LIMITED',540,1630,32,'#fff',700,'center',960);
  stripes(a,1682,28);
}

function drawBack(){
  b.fillStyle='#fff'; b.fillRect(0,0,1080,1710);
  b.fillStyle=N; b.fillRect(0,0,1080,455); stripes(b,455,16);
  txt(b,'SCAN TO VISIT',540,100,58,'#fff',700,'center');
  txt(b,'OUR WEBSITE',540,165,34,'#9fdbe6',700,'center');
  b.save(); b.shadowColor='rgba(3,20,45,.3)'; b.shadowBlur=40; b.shadowOffsetY=14;
  rr(b,300,225,480,480,36,'#fff'); b.restore();
  if(qr.complete && qr.naturalWidth) b.drawImage(qr,335,260,410,410);
  const head = (s,y) => { rr(b,80,y-26,10,52,5,O); txt(b,s,112,y,36,N,700); };
  head('TERMS OF USE',780);
  ['Property of DCI Technologies Private Limited.','Non-transferable.','Wear on premises and show on request.','Return it on leaving the company.']
    .forEach((s,i)=>{ const y=850+i*54; ellipse(b,92,y,7,7,T); txt(b,s,120,y,33,'#47586f',400,'left',880); });
  b.fillStyle='#dfe7ee'; b.fillRect(80,1080,920,3);
  head('IF FOUND, PLEASE RETURN TO',1150);
  txt(b,'DCI Technologies Private Limited',80,1228,42,N,700,'left',920);
  ['Block No. 8/83A, Anna Nagar Mainroad,','Gopalpatti, Dindigul,','Tamil Nadu – 624308']
    .forEach((s,i)=>txt(b,s,80,1285+i*50,34,'#47586f',400,'left',920));
  [['PHONE','+91 81110 72221'],['EMAIL','contact@dcitechnologies.in']]
    .forEach(([k,v],i)=>{ const y=1453+i*62; txt(b,k,80,y,27,T,700); txt(b,v,230,y,34,N,700,'left',770); });
  drawLogoFit(b,390,1565,300,105);
  stripes(b,1682,28);
}

function draw(){ drawFront(); drawBack(); }
logo.onload = draw;
qr.onload = draw;
draw();
</script>
</body>
</html>`;
}
