/* Curso: Geometria (6º ano do Ensino Fundamental - BNCC).
   4 andares (bimestres):
     1 Retas, Ângulos e Plano Cartesiano
     2 Polígonos, Triângulos e Quadriláteros
     3 Perímetro, Área e Simetria
     4 Sólidos Geométricos e Volume
   Inclui figuras SVG dinâmicas geradas em tempo real. */
(function(){
const THEMES=[null,
  {short:'Retas e Ângulos',title:'Retas, Ângulos e Plano Cartesiano'},
  {short:'Polígonos',title:'Polígonos, Triângulos e Quadriláteros'},
  {short:'Perímetro e Área',title:'Perímetro, Área e Simetria'},
  {short:'Sólidos e Volume',title:'Sólidos Geométricos e Volume'},
];
const ZONES=[null,
  {name:'Salão dos Compassos',wall:['#4b5d78','#2b374a','#6d84a6'],floor:['#1e2530','#181e28','#242c38']},
  {name:'Galeria dos Polígonos',wall:['#6c4f7a','#422e4d','#8f6ca1'],floor:['#281e2e','#201725','#302438']},
  {name:'Pátio das Malhas',wall:['#3d7358','#234735','#5a9979'],floor:['#1b2d24','#15241c','#21362b']},
  {name:'Câmara dos Poliedros',wall:['#855a34','#52351d','#ab784b'],floor:['#2e2117','#251a12','#38281c']},
];

const G=[];
function def(bim,skill,fn){G.push({bim,skill,fn})}
function one(bim,skill,q,a,ds,exp,hint){def(bim,skill,()=>Q(q,a,ds,exp,hint))}
function Qfig(q,svg,a,ds,exp,hint){const r=Q(q,a,ds,exp,hint);r.svg=svg;return r}

/* Garante 3 distratores distintos da resposta e entre si. */
function pickDs(ans,cands,unit=''){
  const out=[],seen=new Set([String(ans)]);
  for(const v of cands){
    const s=String(v);
    if(!seen.has(s)){seen.add(s);out.push(unit?s+unit:s)}
    if(out.length===3)break;
  }
  if(typeof ans==='number'){
    for(let k=1;out.length<3;k++){
      const s=String(ans+k);
      if(!seen.has(s)){seen.add(s);out.push(unit?s+unit:s)}
    }
  }
  return out;
}

/* Verdadeiro ou falso. */
function tf(bim,skill,trues,falses){
  def(bim,skill,()=>{
    if(Math.random()<0.5){
      const f=pick(falses),t=shuffle(trues.slice()).slice(0,3);
      return Q('Qual afirmação é FALSA?',f[0],t,`A falsa é: "${f[0]}" Na verdade: ${f[1]}`,'Três afirmações estão corretas. Procure o erro geométrico.');
    }
    const t=pick(trues),fs=shuffle(falses.slice()).slice(0,3);
    return Q('Qual afirmação é VERDADEIRA?',t,fs.map(x=>x[0]),`Certa: "${t}" Nas outras: ${fs.map(x=>x[1]).join(' ')}`,'Três afirmações têm um erro. Leia com atenção.');
  });
}

/* ================= HELPERS DE SVG DINÂMICOS ================= */
const SVG_W=240,SVG_H=150;
function wrapSvg(body,w=SVG_W,h=SVG_H){
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
}

function svgAngle(deg,label){
  const cx=75,cy=115,r=85,ar=28;
  const rad=deg*Math.PI/180;
  const x2=(cx+r*Math.cos(rad)).toFixed(1),y2=(cy-r*Math.sin(rad)).toFixed(1);
  let arc='';
  if(deg===90){
    arc=`<path d="M ${cx+16} ${cy} L ${cx+16} ${cy-16} L ${cx} ${cy-16}" fill="none" stroke="#e8b84b" stroke-width="2.5"/>`;
  }else if(deg===180){
    arc=`<path d="M ${cx+ar} ${cy} A ${ar} ${ar} 0 0 0 ${cx-ar} ${cy}" fill="rgba(232,184,75,0.22)" stroke="#e8b84b" stroke-width="2.5"/>`;
  }else{
    const ax=(cx+ar*Math.cos(rad)).toFixed(1),ay=(cy-ar*Math.sin(rad)).toFixed(1);
    const large=deg>180?1:0;
    arc=`<path d="M ${cx+ar} ${cy} A ${ar} ${ar} 0 ${large} 0 ${ax} ${ay}" fill="rgba(232,184,75,0.22)" stroke="#e8b84b" stroke-width="2.5"/>`;
  }
  const mid=rad/2;
  const lx=(cx+44*Math.cos(mid)).toFixed(1),ly=(cy-44*Math.sin(mid)+4).toFixed(1);
  const cxBase=deg===180?120:cx;
  if(deg===180){
    return wrapSvg(
      `<line x1="30" y1="95" x2="210" y2="95" stroke="#f6e9cc" stroke-width="3" stroke-linecap="round"/>
       <circle cx="${cxBase}" cy="95" r="4" fill="#6ec6ff"/>
       <path d="M ${cxBase+28} 95 A 28 28 0 0 0 ${cxBase-28} 95" fill="rgba(232,184,75,0.22)" stroke="#e8b84b" stroke-width="2.5"/>
       <text x="${cxBase}" y="58" fill="#e8b84b" font-size="15" font-weight="700" text-anchor="middle">${label}</text>`
    );
  }
  return wrapSvg(
    `<line x1="${cx}" y1="${cy}" x2="${cx+r}" y2="${cy}" stroke="#f6e9cc" stroke-width="3" stroke-linecap="round"/>
     <line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#f6e9cc" stroke-width="3" stroke-linecap="round"/>
     ${arc}
     <circle cx="${cx}" cy="${cy}" r="4" fill="#6ec6ff"/>
     <text x="${lx}" y="${ly}" fill="#e8b84b" font-size="14" font-weight="700" text-anchor="middle">${label}</text>`
  );
}

function svgAdjAngles(a,total){
  const cx=120,cy=115,r=82;
  const radA=a*Math.PI/180,radT=total*Math.PI/180;
  const ax=(cx+r*Math.cos(radA)).toFixed(1),ay=(cy-r*Math.sin(radA)).toFixed(1);
  const tx=(cx+r*Math.cos(radT)).toFixed(1),ty=(cy-r*Math.sin(radT)).toFixed(1);
  const sq=total===90?`<path d="M ${cx+14} ${cy} L ${cx+14} ${cy-14} L ${cx} ${cy-14}" fill="none" stroke="#6ec6ff" stroke-width="2"/>`:'';
  const m1=radA/2,m2=(radA+radT)/2;
  const l1x=(cx+52*Math.cos(m1)).toFixed(1),l1y=(cy-52*Math.sin(m1)+4).toFixed(1);
  const l2x=(cx+52*Math.cos(m2)).toFixed(1),l2y=(cy-52*Math.sin(m2)+4).toFixed(1);
  const ar1=30,ar2=36;
  const p1x=(cx+ar1*Math.cos(radA)).toFixed(1),p1y=(cy-ar1*Math.sin(radA)).toFixed(1);
  const p2x=(cx+ar2*Math.cos(radA)).toFixed(1),p2y=(cy-ar2*Math.sin(radA)).toFixed(1);
  const p3x=(cx+ar2*Math.cos(radT)).toFixed(1),p3y=(cy-ar2*Math.sin(radT)).toFixed(1);
  return wrapSvg(
    `<line x1="${cx}" y1="${cy}" x2="${cx+r}" y2="${cy}" stroke="#f6e9cc" stroke-width="3"/>
     <line x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}" stroke="#e8b84b" stroke-width="2.5"/>
     <line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" stroke="#f6e9cc" stroke-width="3"/>
     ${sq}
     <path d="M ${cx+ar1} ${cy} A ${ar1} ${ar1} 0 0 0 ${p1x} ${p1y}" fill="none" stroke="#7bd88f" stroke-width="2.5"/>
     <path d="M ${p2x} ${p2y} A ${ar2} ${ar2} 0 0 0 ${p3x} ${p3y}" fill="none" stroke="#e8b84b" stroke-width="2.5"/>
     <circle cx="${cx}" cy="${cy}" r="4" fill="#6ec6ff"/>
     <text x="${l1x}" y="${l1y}" fill="#7bd88f" font-size="14" font-weight="700" text-anchor="middle">${a}°</text>
     <text x="${l2x}" y="${l2y}" fill="#e8b84b" font-size="15" font-weight="700" text-anchor="middle">x</text>`
  );
}

function svgLines(kind){
  if(kind==='paralelas'){
    return wrapSvg(
      `<line x1="35" y1="52" x2="205" y2="52" stroke="#6ec6ff" stroke-width="3.5"/>
       <line x1="35" y1="98" x2="205" y2="98" stroke="#e8b84b" stroke-width="3.5"/>
       <text x="212" y="56" fill="#6ec6ff" font-size="13" font-weight="700">r</text>
       <text x="212" y="102" fill="#e8b84b" font-size="13" font-weight="700">s</text>`
    );
  }
  if(kind==='perpendiculares'){
    return wrapSvg(
      `<line x1="40" y1="78" x2="200" y2="78" stroke="#6ec6ff" stroke-width="3.5"/>
       <line x1="120" y1="20" x2="120" y2="132" stroke="#e8b84b" stroke-width="3.5"/>
       <path d="M 134 78 L 134 64 L 120 64" fill="none" stroke="#7bd88f" stroke-width="2.5"/>
       <text x="206" y="82" fill="#6ec6ff" font-size="13" font-weight="700">r</text>
       <text x="128" y="26" fill="#e8b84b" font-size="13" font-weight="700">s</text>`
    );
  }
  return wrapSvg(
    `<line x1="40" y1="115" x2="200" y2="38" stroke="#6ec6ff" stroke-width="3.5"/>
     <line x1="45" y1="35" x2="195" y2="118" stroke="#e8b84b" stroke-width="3.5"/>
     <circle cx="120" cy="76.5" r="4" fill="#f6e9cc"/>
     <text x="204" y="42" fill="#6ec6ff" font-size="13" font-weight="700">r</text>
     <text x="200" y="122" fill="#e8b84b" font-size="13" font-weight="700">s</text>`
  );
}

function svgGridPoint(px,py){
  const ox=42,oy=128,step=18;
  let lines='';
  for(let i=0;i<=6;i++){
    const gx=ox+i*step,gy=oy-i*step;
    lines+=`<line x1="${gx}" y1="${oy}" x2="${gx}" y2="${oy-6*step}" stroke="#4a3d33" stroke-width="1"/>`;
    lines+=`<line x1="${ox}" y1="${gy}" x2="${ox+6*step}" y2="${gy}" stroke="#4a3d33" stroke-width="1"/>`;
    if(i>0){
      lines+=`<text x="${gx}" y="${oy+14}" fill="#b9aa96" font-size="11" text-anchor="middle">${i}</text>`;
      lines+=`<text x="${ox-10}" y="${gy+4}" fill="#b9aa96" font-size="11" text-anchor="end">${i}</text>`;
    }
  }
  const cx=ox+px*step,cy=oy-py*step;
  return wrapSvg(
    `${lines}
     <line x1="${ox}" y1="${oy}" x2="${ox+6*step+12}" y2="${oy}" stroke="#f6e9cc" stroke-width="2"/>
     <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy-6*step-12}" stroke="#f6e9cc" stroke-width="2"/>
     <text x="${ox+6*step+18}" y="${oy+4}" fill="#f6e9cc" font-size="12" font-weight="700">x</text>
     <text x="${ox}" y="${oy-6*step-16}" fill="#f6e9cc" font-size="12" font-weight="700" text-anchor="middle">y</text>
     <text x="${ox-8}" y="${oy+12}" fill="#b9aa96" font-size="11">0</text>
     <line x1="${cx}" y1="${oy}" x2="${cx}" y2="${cy}" stroke="#e8b84b" stroke-width="1.5" stroke-dasharray="3,3"/>
     <line x1="${ox}" y1="${cy}" x2="${cx}" y2="${cy}" stroke="#e8b84b" stroke-width="1.5" stroke-dasharray="3,3"/>
     <circle cx="${cx}" cy="${cy}" r="5.5" fill="#e8b84b" stroke="#1e1915" stroke-width="1.5"/>
     <text x="${cx+9}" y="${cy-7}" fill="#e8b84b" font-size="13" font-weight="700">P</text>`
  );
}

function svgPolygon(n){
  const cx=120,cy=76,r=52,pts=[];
  for(let i=0;i<n;i++){
    const ang=-Math.PI/2+(2*Math.PI*i)/n;
    pts.push(`${(cx+r*Math.cos(ang)).toFixed(1)},${(cy+r*Math.sin(ang)).toFixed(1)}`);
  }
  return wrapSvg(
    `<polygon points="${pts.join(' ')}" fill="rgba(110,198,255,0.18)" stroke="#6ec6ff" stroke-width="3" stroke-linejoin="round"/>`
  );
}

function svgTriangle(labels,right=false){
  const x1=55,y1=122,x2=185,y2=122,x3=right?55:130,y3=30;
  const sq=right?`<path d="M ${x1+14} ${y1} L ${x1+14} ${y1-14} L ${x1} ${y1-14}" fill="none" stroke="#e8b84b" stroke-width="2"/>`:'';
  let txt='';
  if(labels.mode==='sides'){
    txt=`<text x="${(x1+x2)/2}" y="${y1+18}" fill="#e8b84b" font-size="13" font-weight="700" text-anchor="middle">${labels.b}</text>
         <text x="${(x1+x3)/2-14}" y="${(y1+y3)/2}" fill="#e8b84b" font-size="13" font-weight="700" text-anchor="end">${labels.l1}</text>
         <text x="${(x2+x3)/2+14}" y="${(y2+y3)/2}" fill="#e8b84b" font-size="13" font-weight="700" text-anchor="start">${labels.l2}</text>`;
  }else if(labels.mode==='angles'){
    txt=`<text x="${x1+18}" y="${y1-8}" fill="#7bd88f" font-size="13" font-weight="700">${labels.a1}</text>
         <text x="${x2-26}" y="${y2-8}" fill="#7bd88f" font-size="13" font-weight="700">${labels.a2}</text>
         <text x="${x3+2}" y="${y3+26}" fill="#e8b84b" font-size="14" font-weight="700" text-anchor="middle">${labels.a3}</text>`;
  }
  return wrapSvg(
    `<polygon points="${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="rgba(123,216,143,0.16)" stroke="#7bd88f" stroke-width="3" stroke-linejoin="round"/>
     ${sq}${txt}`
  );
}

function svgQuad(kind){
  if(kind==='quadrado')return wrapSvg(`<rect x="75" y="30" width="90" height="90" fill="rgba(232,184,75,0.18)" stroke="#e8b84b" stroke-width="3"/>`);
  if(kind==='retangulo')return wrapSvg(`<rect x="50" y="40" width="140" height="72" fill="rgba(110,198,255,0.18)" stroke="#6ec6ff" stroke-width="3"/>`);
  if(kind==='losango')return wrapSvg(`<polygon points="120,22 182,75 120,128 58,75" fill="rgba(123,216,143,0.18)" stroke="#7bd88f" stroke-width="3"/>`);
  if(kind==='paralelogramo')return wrapSvg(`<polygon points="72,38 190,38 168,112 50,112" fill="rgba(232,184,75,0.18)" stroke="#e8b84b" stroke-width="3"/>`);
  return wrapSvg(`<polygon points="82,36 158,36 192,114 48,114" fill="rgba(110,198,255,0.18)" stroke="#6ec6ff" stroke-width="3"/>`);
}

function svgRect(w,h,showGrid=false){
  const cell=showGrid?Math.min(24,Math.floor(150/Math.max(w,h))):0;
  const rw=showGrid?w*cell:Math.min(160,Math.max(70,w*14));
  const rh=showGrid?h*cell:Math.min(95,Math.max(46,h*14));
  const x=(SVG_W-rw)/2,y=(SVG_H-rh)/2-4;
  let grid='';
  if(showGrid){
    for(let i=1;i<w;i++)grid+=`<line x1="${x+i*cell}" y1="${y}" x2="${x+i*cell}" y2="${y+rh}" stroke="#4a3d33" stroke-width="1"/>`;
    for(let j=1;j<h;j++)grid+=`<line x1="${x}" y1="${y+j*cell}" x2="${x+rw}" y2="${y+j*cell}" stroke="#4a3d33" stroke-width="1"/>`;
  }
  return wrapSvg(
    `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" fill="rgba(123,216,143,0.18)" stroke="#7bd88f" stroke-width="3"/>
     ${grid}
     <text x="${x+rw/2}" y="${y+rh+18}" fill="#e8b84b" font-size="13" font-weight="700" text-anchor="middle">${w} cm</text>
     <text x="${x-8}" y="${y+rh/2+4}" fill="#6ec6ff" font-size="13" font-weight="700" text-anchor="end">${h} cm</text>`
  );
}

function svgBox3D(c,l,a){
  const x=56,y=52,w=92,h=64,dx=34,dy=-22;
  return wrapSvg(
    `<polygon points="${x},${y} ${x+dx},${y+dy} ${x+w+dx},${y+dy} ${x+w},${y}" fill="rgba(232,184,75,0.22)" stroke="#e8b84b" stroke-width="2.5"/>
     <polygon points="${x+w},${y} ${x+w+dx},${y+dy} ${x+w+dx},${y+h+dy} ${x+w},${y+h}" fill="rgba(110,198,255,0.16)" stroke="#e8b84b" stroke-width="2.5"/>
     <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(232,184,75,0.12)" stroke="#e8b84b" stroke-width="2.5"/>
     <text x="${x+w/2}" y="${y+h+18}" fill="#f6e9cc" font-size="13" font-weight="700" text-anchor="middle">${c} cm</text>
     <text x="${x+w+dx/2+14}" y="${y+h+dy/2+12}" fill="#6ec6ff" font-size="13" font-weight="700">${l} cm</text>
     <text x="${x-8}" y="${y+h/2+4}" fill="#7bd88f" font-size="13" font-weight="700" text-anchor="end">${a} cm</text>`
  );
}

function svgSolid(kind){
  if(kind==='cubo')return wrapSvg(
    `<polygon points="75,50 105,30 165,30 135,50" fill="rgba(110,198,255,0.22)" stroke="#6ec6ff" stroke-width="2.5"/>
     <polygon points="135,50 165,30 165,90 135,110" fill="rgba(110,198,255,0.12)" stroke="#6ec6ff" stroke-width="2.5"/>
     <rect x="75" y="50" width="60" height="60" fill="rgba(110,198,255,0.16)" stroke="#6ec6ff" stroke-width="2.5"/>`
  );
  if(kind==='piramide')return wrapSvg(
    `<polygon points="62,115 142,115 174,90 94,90" fill="rgba(232,184,75,0.14)" stroke="#e8b84b" stroke-width="2" stroke-dasharray="3,3"/>
     <polygon points="62,115 142,115 118,26" fill="rgba(232,184,75,0.22)" stroke="#e8b84b" stroke-width="2.5"/>
     <polygon points="142,115 174,90 118,26" fill="rgba(232,184,75,0.14)" stroke="#e8b84b" stroke-width="2.5"/>`
  );
  if(kind==='cilindro')return wrapSvg(
    `<path d="M 78 42 L 78 112 A 42 14 0 0 0 162 112 L 162 42" fill="rgba(123,216,143,0.16)" stroke="#7bd88f" stroke-width="2.5"/>
     <ellipse cx="120" cy="42" rx="42" ry="14" fill="rgba(123,216,143,0.26)" stroke="#7bd88f" stroke-width="2.5"/>`
  );
  if(kind==='cone')return wrapSvg(
    `<path d="M 74 112 L 120 26 L 166 112" fill="rgba(232,184,75,0.18)" stroke="#e8b84b" stroke-width="2.5"/>
     <ellipse cx="120" cy="112" rx="46" ry="14" fill="rgba(232,184,75,0.24)" stroke="#e8b84b" stroke-width="2.5"/>`
  );
  // prisma triangular
  return wrapSvg(
    `<polygon points="65,112 115,112 90,52" fill="rgba(110,198,255,0.2)" stroke="#6ec6ff" stroke-width="2.5"/>
     <polygon points="115,112 175,92 150,32 90,52" fill="rgba(110,198,255,0.12)" stroke="#6ec6ff" stroke-width="2.5"/>`
  );
}

function svgNet(kind){
  if(kind==='cubo'){
    const s=22,ox=74,oy=42;
    const cells=[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]];
    return wrapSvg(cells.map(([cx,cy])=>`<rect x="${ox+cx*s}" y="${oy+cy*s}" width="${s}" height="${s}" fill="rgba(110,198,255,0.22)" stroke="#6ec6ff" stroke-width="2"/>`).join(''));
  }
  if(kind==='cilindro'){
    return wrapSvg(
      `<rect x="65" y="48" width="110" height="54" fill="rgba(123,216,143,0.18)" stroke="#7bd88f" stroke-width="2.5"/>
       <circle cx="120" cy="30" r="16" fill="rgba(123,216,143,0.24)" stroke="#7bd88f" stroke-width="2"/>
       <circle cx="120" cy="120" r="16" fill="rgba(123,216,143,0.24)" stroke="#7bd88f" stroke-width="2"/>`
    );
  }
  // piramide base quadrada
  return wrapSvg(
    `<rect x="102" y="57" width="36" height="36" fill="rgba(232,184,75,0.25)" stroke="#e8b84b" stroke-width="2"/>
     <polygon points="102,57 138,57 120,22" fill="rgba(232,184,75,0.18)" stroke="#e8b84b" stroke-width="2"/>
     <polygon points="102,93 138,93 120,128" fill="rgba(232,184,75,0.18)" stroke="#e8b84b" stroke-width="2"/>
     <polygon points="102,57 102,93 67,75" fill="rgba(232,184,75,0.18)" stroke="#e8b84b" stroke-width="2"/>
     <polygon points="138,57 138,93 173,75" fill="rgba(232,184,75,0.18)" stroke="#e8b84b" stroke-width="2"/>`
  );
}

/* ================= 1º BIMESTRE · RETAS, ÂNGULOS E PLANO CARTESIANO ================= */
def(1,'Classificação de ângulos (figura)',()=>{
  const tipos=[
    {a:()=>R(20,80),n:'Ângulo agudo',d:['Ângulo reto','Ângulo obtuso','Ângulo raso'],e:'Ângulos menores que 90° (e maiores que 0°) são agudos.'},
    {a:()=>90,n:'Ângulo reto',d:['Ângulo agudo','Ângulo obtuso','Ângulo raso'],e:'O ângulo de exatamente 90° é o ângulo reto, marcado com um quadradinho.'},
    {a:()=>R(100,165),n:'Ângulo obtuso',d:['Ângulo agudo','Ângulo reto','Ângulo raso'],e:'Ângulos maiores que 90° e menores que 180° são obtusos.'},
    {a:()=>180,n:'Ângulo raso',d:['Ângulo agudo','Ângulo reto','Ângulo obtuso'],e:'O ângulo de 180° forma uma linha reta (meia volta) e chama-se ângulo raso.'},
  ];
  const t=pick(tipos),deg=t.a();
  return Qfig('Observe o ângulo na figura. Como ele é classificado?',svgAngle(deg,deg===90?'90°':`${deg}°`),t.n,t.d,t.e,'Compare a abertura com o canto de um esquadro (90°).');
});

def(1,'Ângulos complementares (90°)',()=>{
  const a=R(15,75),x=90-a;
  return Qfig(`Os dois ângulos formam juntos um ângulo reto (90°). Quanto mede o ângulo x?`,svgAdjAngles(a,90),`${x}°`,pickDs(x,[a,180-a,x+10,Math.abs(x-10),x+15],'°'),`Ângulos complementares somam 90°: x = 90° − ${a}° = ${x}°.`,'Subtraia o ângulo dado de 90°.');
});

def(1,'Ângulos suplementares (180°)',()=>{
  const a=R(25,155),x=180-a;
  return Qfig(`Os dois ângulos estão sobre uma reta (180°). Quanto mede o ângulo x?`,svgAdjAngles(a,180),`${x}°`,pickDs(x,[90-a>0?90-a:a+20,a,x+15,Math.abs(x-15),360-a],'°'),`Ângulos suplementares somam 180°: x = 180° − ${a}° = ${x}°.`,'Meia volta vale 180°.');
});

def(1,'Posição relativa de retas (figura)',()=>{
  const itens=[
    {k:'paralelas',n:'Retas paralelas',d:['Retas perpendiculares','Retas concorrentes oblíquas','Segmentos curvos'],e:'Retas paralelas mantêm sempre a mesma distância e nunca se cruzam no plano.'},
    {k:'perpendiculares',n:'Retas perpendiculares',d:['Retas paralelas','Retas coincidentes','Retas que não se cruzam'],e:'Retas perpendiculares se cruzam formando ângulos retos (90°).'},
    {k:'concorrentes',n:'Retas concorrentes',d:['Retas paralelas','Retas sem ponto em comum','Retas perpendiculares de 90°'],e:'Retas concorrentes se cruzam em um único ponto.'},
  ];
  const it=pick(itens);
  return Qfig('Observe as retas r e s na figura. Elas são:',svgLines(it.k),it.n,it.d,it.e,'Veja se as retas se cruzam e, se cruzarem, se formam 90°.');
});

def(1,'Plano cartesiano (figura)',()=>{
  const x=R(1,6),y=R(1,6);
  const cands=[`(${y}, ${x})`,`(${x+1}, ${y})`,`(${x}, ${y+1})`,`(${x-1}, ${y})`,`(${x}, ${y-1})`];
  return Qfig('Quais são as coordenadas (x, y) do ponto P no plano cartesiano?',svgGridPoint(x,y),`(${x}, ${y})`,pickDs(`(${x}, ${y})`,cands),`Lemos primeiro o eixo horizontal x (${x}) e depois o eixo vertical y (${y}): P(${x}, ${y}).`,'Ordem do par ordenado: (horizontal, vertical).');
});

one(1,'Ponto, reta e plano','Qual ente geométrico é representado por uma linha infinita nos dois sentidos, sem espessura e sem começo nem fim?','Reta',['Segmento de reta','Semirreta','Ponto'],'A reta é ilimitada nos dois sentidos. A semirreta tem começo e não tem fim; o segmento tem começo e fim.','Não tem começo nem fim.');
one(1,'Segmento e semirreta','Um pedaço de reta que tem ponto de início e ponto de fim bem definidos chama-se:','Segmento de reta',['Reta infinita','Semirreta','Plano'],'O segmento de reta é limitado por dois pontos (suas extremidades).','Pense em um "pedaço" limitado de reta.');
one(1,'Medida de ângulos','Qual instrumento é usado para medir ângulos em graus?','Transferidor',['Compasso','Régua graduada','Pluviômetro'],'O transferidor mede a abertura dos ângulos em graus (°).','Parece um meio círculo ou círculo graduado em graus.');
one(1,'Volta completa','Quantos graus tem um ângulo de uma volta completa (giro inteiro)?','360°',['180°','90°','270°'],'Uma volta completa equivale a 360°, meia volta a 180° e um quarto de volta a 90°.','São 4 ângulos retos juntos.');
one(1,'Bissetriz','Como se chama a semirreta que divide um ângulo ao meio, em dois ângulos de mesma medida?','Bissetriz',['Mediatriz','Diagonal','Hipotenusa'],'A bissetriz divide um ângulo em duas partes congruentes (iguais).','Vem de "bi" (dois) + corte.');
one(1,'Ângulos do relógio','Quando um relógio de ponteiros marca exatamente 3 horas, qual é o menor ângulo formado pelos ponteiros?','90° (ângulo reto)',['180° (ângulo raso)','45° (ângulo agudo)','120° (ângulo obtuso)'],'Às 3h, o ponteiro das horas está no 3 e o dos minutos no 12, formando 1/4 de volta = 90°.','É um quarto de volta completa.');
one(1,'Ângulos do relógio','Quando um relógio de ponteiros marca exatamente 6 horas, qual ângulo os ponteiros formam entre si?','180° (ângulo raso)',['90° (ângulo reto)','60° (ângulo agudo)','360° (volta completa)'],'Às 6h, os ponteiros ficam alinhados em sentidos opostos (12 e 6), formando meia volta: 180°.','Eles formam uma linha reta.');
one(1,'Plano cartesiano','No par ordenado (4, 2) do plano cartesiano, o número 4 representa:','A coordenada x (eixo horizontal)',['A coordenada y (eixo vertical)','A área do quadrado','O perímetro do ponto'],'Em (x, y), o primeiro número indica a posição no eixo horizontal (abscissa x).','Lembre da ordem alfabética: x antes de y.');

tf(1,'Verdadeiro ou falso · Retas e ângulos',[
  'Todo ângulo reto mede exatamente 90°.',
  'Retas paralelas nunca se cruzam no mesmo plano.',
  'Dois ângulos são complementares quando a soma deles é 90°.',
  'No par ordenado (x, y), o primeiro valor indica o eixo horizontal.',
  'Uma volta completa mede 360°.'
],[
  ['Todo ângulo obtuso mede menos que 90°.','Ângulo obtuso mede entre 90° e 180°.'],
  ['Retas perpendiculares nunca se encontram.','Elas se cruzam formando 90°.'],
  ['Ângulos suplementares somam 90°.','Suplementares somam 180°; complementares somam 90°.'],
  ['O segmento de reta é infinito nos dois lados.','O segmento tem começo e fim.']
]);

/* ================= 2º BIMESTRE · POLÍGONOS, TRIÂNGULOS E QUADRILÁTEROS ================= */
def(2,'Identificação de polígonos (figura)',()=>{
  const polys=[
    {n:3,nome:'Triângulo'},{n:4,nome:'Quadrilátero'},{n:5,nome:'Pentágono'},
    {n:6,nome:'Hexágono'},{n:8,nome:'Octógono'},{n:10,nome:'Decágono'},
  ];
  const p=pick(polys);
  const ds=shuffle(polys.filter(x=>x.n!==p.n)).slice(0,3).map(x=>x.nome);
  return Qfig('Conte os lados da figura. Qual é o nome desse polígono?',svgPolygon(p.n),p.nome,ds,`Esse polígono tem ${p.n} lados, por isso chama-se ${p.nome.toLowerCase()}.`,'Conte com cuidado quantos lados ou vértices ele possui.');
});

def(2,'Triângulos pelos lados (figura)',()=>{
  const a=R(4,9);
  const t=R(0,2);
  if(t===0){
    return Qfig('Observe as medidas dos lados do triângulo. Como ele é classificado?',svgTriangle({mode:'sides',b:`${a} cm`,l1:`${a} cm`,l2:`${a} cm`}),'Equilátero',['Isósceles','Escaleno','Retângulo'],`Os três lados têm a mesma medida (${a} cm), portanto é um triângulo equilátero.`,'Três lados iguais = equilátero.');
  }
  if(t===1){
    const b=a+R(2,5);
    return Qfig('Observe as medidas dos lados do triângulo. Como ele é classificado?',svgTriangle({mode:'sides',b:`${b} cm`,l1:`${a} cm`,l2:`${a} cm`}),'Isósceles',['Equilátero','Escaleno','Obtusângulo'],`Ele tem dois lados iguais (${a} cm) e um diferente (${b} cm): é um triângulo isósceles.`,'Dois lados iguais = isósceles.');
  }
  return Qfig('Observe as medidas dos lados do triângulo. Como ele é classificado?',svgTriangle({mode:'sides',b:`${a+3} cm`,l1:`${a} cm`,l2:`${a+1} cm`}),'Escaleno',['Equilátero','Isósceles','Quadrilátero'],`Os três lados têm medidas diferentes (${a} cm, ${a+1} cm e ${a+3} cm): é um triângulo escaleno.`,'Três lados diferentes = escaleno.');
});

def(2,'Soma dos ângulos do triângulo (figura)',()=>{
  const a1=R(35,75),a2=R(35,75),x=180-a1-a2;
  return Qfig(`Sabendo que a soma dos ângulos internos de qualquer triângulo é 180°, quanto vale x?`,svgTriangle({mode:'angles',a1:`${a1}°`,a2:`${a2}°`,a3:'x'}),`${x}°`,pickDs(x,[a1+a2,90-a1>0?90-a1:x+15,x+10,Math.abs(x-10),360-a1-a2],'°'),`x = 180° − (${a1}° + ${a2}°) = 180° − ${a1+a2}° = ${x}°.`,'Os três ângulos internos juntos somam 180°.');
});

def(2,'Identificação de quadriláteros (figura)',()=>{
  const qs=[
    {k:'quadrado',n:'Quadrado',e:'Tem 4 lados iguais e 4 ângulos retos (90°).'},
    {k:'retangulo',n:'Retângulo',e:'Tem 4 ângulos retos (90°) e lados opostos iguais.'},
    {k:'losango',n:'Losango',e:'Tem 4 lados iguais e ângulos opostos iguais.'},
    {k:'paralelogramo',n:'Paralelogramo',e:'Tem dois pares de lados opostos paralelos.'},
    {k:'trapezio',n:'Trapézio',e:'Tem apenas um par de lados paralelos (as bases).'},
  ];
  const q=pick(qs),ds=shuffle(qs.filter(x=>x.k!==q.k)).slice(0,3).map(x=>x.n);
  return Qfig('Qual quadrilátero está representado na figura?',svgQuad(q.k),q.n,ds,q.e,'Observe o paralelismo e o tamanho dos lados.');
});

def(2,'Lados e vértices de polígonos',()=>{
  const nomes=[[5,'pentágono'],[6,'hexágono'],[7,'heptágono'],[8,'octógono'],[9,'eneágono'],[10,'decágono'],[12,'dodecágono']];
  const [n,nome]=pick(nomes);
  return Q(`Quantos lados (e vértices) tem um ${nome}?`,n,pickDs(n,[n-1,n+1,n+2,n-2,n*2]),`Um ${nome} possui exatamente ${n} lados e ${n} vértices.`,'Lembre-se do prefixo do nome do polígono.');
});

one(2,'Polígonos regulares','O que é um polígono REGULAR?','Um polígono que tem todos os lados e todos os ângulos internos iguais',['Um polígono que tem pelo menos um lado curvo','Qualquer figura com mais de 10 lados','Um polígono que não possui vértices'],'Em um polígono regular (como o triângulo equilátero e o quadrado), lados e ângulos têm medidas iguais.','Regular significa tudo igual: lados e ângulos.');
one(2,'Triângulo retângulo','Um triângulo que possui um ângulo interno de 90° é chamado de:','Triângulo retângulo',['Triângulo acutângulo','Triângulo obtusângulo','Triângulo equilátero'],'Se tem um ângulo reto (90°), chama-se triângulo retângulo.','Vem de ângulo "reto".');
one(2,'Soma dos ângulos do quadrilátero','Qual é a soma dos quatro ângulos internos de qualquer quadrilátero?','360°',['180°','270°','90°'],'Todo quadrilátero pode ser dividido em 2 triângulos: 2 × 180° = 360°.','Pense nos 4 cantos de 90° de um retângulo.');
one(2,'Diagonais do triângulo','Quantas diagonais possui um triângulo?','0 (nenhuma)',['1','2','3'],'Diagonal liga dois vértices não vizinhos. No triângulo, todo vértice já é vizinho dos outros dois!','Todos os vértices já estão ligados pelos lados.');
one(2,'Trapézio','Qual é a principal característica que define um trapézio?','Possui apenas um par de lados paralelos',['Possui os quatro lados obrigatoriamente iguais','Possui três ângulos de 90°','Não possui lados paralelos'],'O trapézio tem um par de lados paralelos (base maior e base menor) e outro par não paralelo.','Um par paralelo, outro não.');
one(2,'Círculo não é polígono','Por que o círculo NÃO é considerado um polígono?','Porque seu contorno é uma linha curva, e polígonos são formados apenas por segmentos de reta',['Porque o círculo não tem área','Porque o círculo tem infinitos ângulos retos','Porque o círculo é uma figura 3D'],'Polígonos são figuras planas fechadas formadas somente por segmentos de reta que não se cruzam.','Polígonos só têm lados retos.');

tf(2,'Verdadeiro ou falso · Polígonos',[
  'A soma dos ângulos internos de um triângulo é sempre 180°.',
  'Todo quadrado também é um retângulo, pois tem 4 ângulos retos.',
  'Um hexágono possui 6 lados e 6 vértices.',
  'Um triângulo escaleno tem os três lados com medidas diferentes.',
  'O triângulo é o único polígono que não tem diagonais.'
],[
  ['Todo retângulo é um quadrado.','Um retângulo pode ter lados adjacentes diferentes.'],
  ['Um pentágono tem 6 lados.','Pentágono tem 5 lados; o de 6 é hexágono.'],
  ['A soma dos ângulos de um quadrilátero é 180°.','A soma dos ângulos de um quadrilátero é 360°.'],
  ['Um triângulo equilátero tem apenas dois lados iguais.','Equilátero tem os três lados iguais.']
]);

/* ================= 3º BIMESTRE · PERÍMETRO, ÁREA E SIMETRIA ================= */
def(3,'Perímetro do retângulo (figura)',()=>{
  const w=R(4,14),h=R(2,9);
  if(w===h)return Qfig(`Calcule o perímetro deste quadrado de lado ${w} cm.`,svgRect(w,h,false),`${4*w} cm`,pickDs(4*w,[w*w,2*w,4*w+4,4*w-4],' cm'),`O perímetro é a soma dos 4 lados: ${w} + ${w} + ${w} + ${w} = ${4*w} cm.`,'Perímetro é o contorno total da figura.');
  const p=2*(w+h);
  return Qfig('Qual é o perímetro do retângulo mostrado na figura?',svgRect(w,h,false),`${p} cm`,pickDs(p,[w+h,w*h,p+4,p-2,2*w+h],' cm'),`Perímetro = soma de todos os lados: 2 × (${w} + ${h}) = ${p} cm.`,'Some os quatro lados: base + altura + base + altura.');
});

def(3,'Área na malha quadriculada (figura)',()=>{
  const w=R(3,7),h=R(2,5),area=w*h;
  return Qfig('Cada quadradinho da malha vale 1 cm². Qual é a área total do retângulo?',svgRect(w,h,true),`${area} cm²`,pickDs(area,[2*(w+h),w+h,area+w,area-h,area+2],' cm²'),`Contando ou multiplicando as fileiras: ${w} × ${h} = ${area} cm².`,'Multiplique a largura pela altura (ou conte os quadradinhos).');
});

def(3,'Área do retângulo (figura)',()=>{
  const w=R(5,15),h=R(3,9),area=w*h;
  return Qfig('Calcule a área do retângulo abaixo:',svgRect(w,h,false),`${area} cm²`,pickDs(area,[2*(w+h),w+h,area+10,Math.max(2,area-5)],' cm²'),`Área do retângulo = base × altura = ${w} × ${h} = ${area} cm².`,'Multiplique a base pela altura.');
});

def(3,'Área do quadrado',()=>{
  const l=R(3,12),area=l*l;
  return Q(`Um terreno quadrado tem lado de ${l} m. Qual é a sua área?`,`${area} m²`,pickDs(area,[4*l,2*l,area+l,area+5,area+10,Math.max(1,area-l)],' m²'),`Área do quadrado = lado × lado = ${l} × ${l} = ${area} m².`,'Não confunda área (lado × lado) com perímetro (4 × lado).');
});

def(3,'Área do triângulo',()=>{
  const b=R(4,12),h=R(2,10);
  const bb=b%2===0?b:b+1,area=(bb*h)/2;
  return Q(`Um triângulo tem base de ${bb} cm e altura de ${h} cm. Qual é a sua área?`,`${area} cm²`,pickDs(area,[bb*h,bb+h,area+4,Math.max(1,area-3)],' cm²'),`Área do triângulo = (base × altura) ÷ 2 = (${bb} × ${h}) ÷ 2 = ${area} cm².`,'Lembre-se de dividir por 2 depois de multiplicar base × altura.');
});

def(3,'Perímetro de polígono regular',()=>{
  const tipos=[[3,'triângulo equilátero'],[4,'quadrado'],[5,'pentágono regular'],[6,'hexágono regular']];
  const [n,nome]=pick(tipos),l=R(3,11),p=n*l;
  return Q(`Um ${nome} tem cada lado medindo ${l} cm. Qual é o seu perímetro?`,`${p} cm`,pickDs(p,[l*l,(n-1)*l,(n+1)*l,p+l],' cm'),`Como tem ${n} lados iguais de ${l} cm: ${n} × ${l} = ${p} cm.`,'Multiplique o número de lados pela medida de um lado.');
});

one(3,'Eixos de simetria','Quantos eixos de simetria possui um quadrado?','4 eixos',['1 eixo','2 eixos','8 eixos'],'O quadrado tem 4 eixos de simetria: 1 vertical, 1 horizontal e 2 diagonais.','Dobre o quadrado ao meio de todas as formas possíveis.');
one(3,'Eixos de simetria','Quantos eixos de simetria possui um retângulo (que não é quadrado)?','2 eixos',['4 eixos','1 eixo','3 eixos'],'O retângulo tem apenas 2 eixos de simetria (vertical e horizontal). As diagonais não geram metades espelhadas exatas.','As diagonais do retângulo não servem para dobrá-lo em partes iguais.');
one(3,'Simetria na natureza e letras','Qual destas letras maiúsculas possui eixo de simetria VERTICAL (lado esquerdo espelha o direito)?','Letra A',['Letra F','Letra G','Letra R'],'Se traçarmos uma linha vertical no meio da letra A, as duas metades são idênticas.','Imagine um espelho bem no meio da letra em pé.');
one(3,'Diferença entre área e perímetro','Você quer cercar um jardim retangular com tela e depois plantar grama em todo o chão. Para a tela e para a grama, você precisa calcular, respectivamente:','Perímetro e área',['Área e perímetro','Volume e perímetro','Ângulo e área'],'A cerca contorna a borda (perímetro); a grama cobre a superfície interna (área).','Contorno = perímetro; superfície = área.');
one(3,'Unidades de área','Se dobrarmos a medida de cada lado de um quadrado, o que acontece com a sua ÁREA?','Fica 4 vezes maior',['Fica 2 vezes maior','Fica igual','Fica 8 vezes maior'],'Se o lado dobra (×2), a área = lado × lado fica 2 × 2 = 4 vezes maior.','Teste com um quadrado de lado 2 e depois lado 4.');

tf(3,'Verdadeiro ou falso · Perímetro, Área e Simetria',[
  'Perímetro é a soma das medidas de todos os lados de um polígono.',
  'A área de um retângulo é calculada multiplicando base por altura.',
  'O quadrado possui 4 eixos de simetria.',
  'A área do triângulo é metade do produto da base pela altura.'
],[
  ['Área e perímetro são a mesma coisa.','Perímetro mede o contorno (cm, m); área mede a superfície (cm², m²).'],
  ['Um retângulo não quadrado tem 4 eixos de simetria.','Ele tem apenas 2 eixos de simetria.'],
  ['Para achar o perímetro de um quadrado, multiplicamos lado por lado.','Lado × lado dá a área; o perímetro é 4 × lado.'],
  ['A área é medida em centímetros cúbicos (cm³).','Área é em cm²; cm³ mede volume.']
]);

/* ================= 4º BIMESTRE · SÓLIDOS GEOMÉTRICOS E VOLUME ================= */
def(4,'Identificação de sólidos (figura)',()=>{
  const sols=[
    {k:'cubo',n:'Cubo',e:'O cubo é um prisma especial com 6 faces quadradas iguais.'},
    {k:'piramide',n:'Pirâmide de base quadrada',e:'Tem uma base quadrada e 4 faces laterais triangulares que se encontram em um vértice.'},
    {k:'cilindro',n:'Cilindro',e:'É um corpo redondo com duas bases circulares paralelas.'},
    {k:'cone',n:'Cone',e:'É um corpo redondo com uma base circular e um único vértice (pico).'},
    {k:'prisma',n:'Prisma triangular',e:'Tem duas bases triangulares paralelas e faces laterais retangulares.'},
  ];
  const s=pick(sols),ds=shuffle(sols.filter(x=>x.k!==s.k)).slice(0,3).map(x=>x.n);
  return Qfig('Qual sólido geométrico está representado na figura?',svgSolid(s.k),s.n,ds,s.e,'Observe o formato das bases e se há faces planas ou curvas.');
});

def(4,'Planificações (figura)',()=>{
  const nets=[
    {k:'cubo',n:'Cubo',ds:['Cilindro','Cone','Pirâmide triangular'],e:'A planificação com 6 quadrados iguais forma um cubo.'},
    {k:'cilindro',n:'Cilindro',ds:['Cubo','Pirâmide','Prisma triangular'],e:'Um retângulo (corpo) e dois círculos (bases) formam um cilindro.'},
    {k:'piramide',n:'Pirâmide de base quadrada',ds:['Cubo','Cilindro','Esfera'],e:'Um quadrado no centro com 4 triângulos ao redor forma uma pirâmide de base quadrada.'},
  ];
  const net=pick(nets);
  return Qfig('Ao dobrar esta planificação, qual sólido geométrico ela forma?',svgNet(net.k),net.n,net.ds,net.e,'Imagine dobrar cada face ao longo das linhas.');
});

def(4,'Volume do paralelepípedo (figura)',()=>{
  const c=R(3,8),l=R(2,5),a=R(2,5),v=c*l*a;
  return Qfig('Calcule o volume da caixa (paralelepípedo) em cm³:',svgBox3D(c,l,a),`${v} cm³`,pickDs(v,[c+l+a,c*l,2*(c*l+c*a+l*a),v+c,Math.max(2,v-l)],' cm³'),`Volume = comprimento × largura × altura = ${c} × ${l} × ${a} = ${v} cm³.`,'Multiplique as três dimensões: comprimento × largura × altura.');
});

def(4,'Volume do cubo',()=>{
  const a=R(2,6),v=a*a*a;
  return Q(`Um cubo mágico tem aresta de ${a} cm. Qual é o seu volume?`,`${v} cm³`,pickDs(v,[a*a,6*a*a,12*a,3*a,v+a],' cm³'),`Volume do cubo = aresta × aresta × aresta = ${a} × ${a} × ${a} = ${v} cm³.`,'Multiplique a aresta por ela mesma 3 vezes.');
});

def(4,'Faces, vértices e arestas',()=>{
  const pols=[
    {n:'cubo',F:6,V:8,A:12},
    {n:'paralelepípedo (bloco retangular)',F:6,V:8,A:12},
    {n:'pirâmide de base quadrada',F:5,V:5,A:8},
    {n:'prisma de base triangular',F:5,V:6,A:9},
  ];
  const p=pick(pols),prop=pick([['faces',p.F],['vértices',p.V],['arestas',p.A]]);
  return Q(`Quantos(as) ${prop[0]} possui um(a) ${p.n}?`,prop[1],pickDs(prop[1],[prop[1]+2,prop[1]-1,prop[1]+4,prop[1]-2>0?prop[1]-2:prop[1]+6]),`O(A) ${p.n} tem ${p.F} faces, ${p.V} vértices e ${p.A} arestas.`,'Lembre-se: faces são os lados planos, arestas são as quinas e vértices são as pontas.');
});

one(4,'Poliedros vs. corpos redondos','Qual destes sólidos geométricos é um CORPO REDONDO (não poliedro)?','Cilindro',['Cubo','Pirâmide de base quadrada','Prisma triangular'],'Corpos redondos (cilindro, cone e esfera) têm superfícies arredondadas e podem rolar. Poliedros têm apenas faces planas.','Pense em qual sólido consegue rolar em uma rampa.');
one(4,'Relação de Euler','Em um poliedro convexo com 6 faces e 8 vértices (como o cubo), quantas arestas ele possui?','12 arestas',['10 arestas','14 arestas','6 arestas'],'Pela relação de Euler: V + F = A + 2 → 8 + 6 = A + 2 → A = 12.', 'Use V + F = A + 2.');
one(4,'Pirâmides vs. prismas','Qual é a principal diferença entre um PRISMA e uma PIRÂMIDE?','O prisma tem duas bases paralelas e faces laterais retangulares; a pirâmide tem uma base e faces laterais triangulares que se encontram em um pico',['A pirâmide rola e o prisma não','O prisma não tem vértices','A pirâmide tem duas bases circulares'],'Os prismas ligam duas bases iguais; as pirâmides partem de uma base até um único vértice superior.','Prisma = duas bases; Pirâmide = uma base e uma ponta.');
one(4,'Esfera','Qual sólido geométrico não possui faces planas, nem arestas, nem vértices, como uma bola de futebol?','Esfera',['Cone','Cilindro','Cubo'],'A esfera é perfeitamente redonda em todas as direções, sem faces, arestas ou vértices.','Pense em uma bola ou no planeta Terra.');
one(4,'Unidades de volume','Qual é a unidade padrão do Sistema Internacional usada para medir o volume (como o de uma caixa)?','Metro cúbico (m³) ou centímetro cúbico (cm³)',['Metro quadrado (m²)','Centímetro (cm)','Grau (°)'],'Como o volume envolve 3 dimensões (comprimento, largura e altura), usamos unidades cúbicas (³).','3 dimensões = expoente 3 (cúbico).');

tf(4,'Verdadeiro ou falso · Sólidos e Volume',[
  'O cubo possui 6 faces quadradas, 8 vértices e 12 arestas.',
  'O cone e o cilindro são exemplos de corpos redondos.',
  'O volume de um bloco retangular é comprimento × largura × altura.',
  'Toda pirâmide possui apenas uma base e faces laterais triangulares.'
],[
  ['O cilindro é um poliedro.','O cilindro é um corpo redondo porque tem superfície curva.'],
  ['Um cubo tem 10 vértices.','O cubo tem 8 vértices (4 em cima e 4 em baixo).'],
  ['O volume de um cubo de aresta 2 cm é 6 cm³.','2 × 2 × 2 = 8 cm³.'],
  ['A esfera possui 2 bases circulares.','Quem tem 2 bases circulares é o cilindro.']
]);

let recent=[],lastSkill='';
function genBim(bim,mode){
  let pool;
  if(mode==='rec')pool=G.slice();
  else if(mode==='prova')pool=Math.random()<0.7?G.filter(g=>g.bim===bim):G.filter(g=>g.bim<=bim);
  else pool=G.filter(g=>g.bim<=bim).concat(G.filter(g=>g.bim===bim));
  let q=null,g=null;
  for(let i=0;i<16;i++){
    g=pick(pool);
    if(i<6&&g.skill===lastSkill&&pool.length>1)continue;
    const c=g.fn();
    if(recent.includes(c.q+'|'+c.a))continue;
    q=c;break;
  }
  if(!q){g=pick(pool);q=g.fn()}
  lastSkill=g.skill;recent.push(q.q+'|'+q.a);if(recent.length>16)recent.shift();
  q.skill=g.skill;q.bim=g.bim;q.tema=q.tema||THEMES[g.bim].short;q.tag=q.tema;return q;
}

const TIER=[0,1,3,6,9];
COURSES.geometria={
  id:'geometria',nome:'Geometria',sub:'Formas, Ângulos, Área e Volume (6º ano)',
  intro:'Quatro andares pela Geometria do 6º ano com figuras dinâmicas: 1) Retas, Ângulos e Plano Cartesiano, 2) Polígonos, 3) Perímetro, Área e Simetria, 4) Sólidos e Volume.',
  etapas:1,periodos:4,perNome:'bimestre',conta:'pergunta',
  etapaLabel:()=>'Geometria · 6º ano',perTema:p=>THEMES[p].short,
  hud:(et,per)=>`${per}º bimestre · ${THEMES[per].short}`,
  zone:(et,per)=>ZONES[per],
  tier:(et,per)=>TIER[per],
  puzzles:(et,per)=>{const p=['chest','chest','altar','sphinx'];if(per>=2)p.push('chest');if(per>=3)p.push('altar');return p},
  nMons:(et,per)=>5+per,
  mon:{rato:{n:'Rato do Compasso'},geleia:{n:'Geleia Cúbica'},morcego:{n:'Morcego Simétrico'},aranha:{n:'Aranha da Malha'},fantasma:{n:'Fantasma Ortogonal'},esqueleto:{n:'Guardião dos Poliedros',min:9}},
  spellXP:(et,per)=>4+per*3,
  gradBonus:()=>160,
  startLevel:o=>1+(o.per-1)*2,
  startTitle:'Começar por qual tema?',startGrid:true,
  startNote:'Quer treinar um bloco específico de Geometria? Comece por ele. Os andares seguintes também revisam os anteriores.',
  startOptions:[1,2,3,4].map(b=>({label:`${b}º`,small:THEMES[b].short,et:1,per:b,resumo:`${b}º bimestre`})),
  diag:false,
  mediaTitle:'Média para passar',
  spellSub:'feitiço geométrico',
  reprova:'Reprovado',restartBtn:'Recomeçar o curso',resultBtn:'Ver resultado final',
  txt:{
    mediaAdj:'final',recEscopo:'de todo o conteúdo de Geometria',passa:'passa',
    reprovaMsg:()=>'A masmorra recomeça do primeiro andar da sua jornada. Você mantém nível, talentos e dicas, então vai ficar mais fácil.',
    deathReset:'O curso recomeça do primeiro andar da sua jornada, mas você mantém seu nível, talentos e dicas.',
    floorLog:SV=>`${ZONES[SV.tri].name}: ${SV.tri}º bimestre, ${THEMES[SV.tri].title}. Resolva os desafios e encontre a Coruja Examinadora.`,
  },
  formatura:(SV,viaRec,rec,bonus)=>({title:viaRec?'Aprovado na recuperação!':'Formatura em Geometria!',stamp:viaRec?'Aprovado na recuperação':'Mestre da Geometria',stampClass:viaRec?'warn':'ok',
    texto:`${esc(SV.heroName)} explorou o Salão dos Compassos, a Galeria dos Polígonos, o Pátio das Malhas e a Câmara dos Poliedros. ${viaRec?`Recuperação: ${nf(rec)}. `:''}Média final: <b>${nf(SV.grades[SV.ano].media)}</b>. Bônus de formatura: +${bonus} XP.`}),
  help:`<li><b>Cada andar é um bimestre</b> de Geometria do 6º ano: 1) Retas e Ângulos, 2) Polígonos, 3) Perímetro e Área, 4) Sólidos e Volume.</li>
    <li><b>Desafios</b> (baús, altares e esfinges) valem a nota de desafios. Acertou de primeira: 1 ponto. Na segunda tentativa: meio ponto. Errou duas vezes: zero.</li>
    <li>No fim do andar, a <b>Coruja Examinadora</b> aplica a <b>prova</b> (8 questões, sem dica). Nota do bimestre = 40% desafios + 60% prova.</li>
    <li>Depois do 4º bimestre vem a <b>média final</b>. Alcançou a média: aprovado! Não alcançou: <b>recuperação</b> com 10 questões de todo o conteúdo.</li>
    <li><b>XP</b> vem de monstros e, principalmente, de respostas certas. Acertos seguidos formam uma <b>sequência</b> que aumenta o XP em até 100%. Cada nível dá um talento.</li>
    <li>Gatos têm <b>9 vidas</b>. Perdeu toda a vida: o andar recomeça. Perdeu as 9: o curso recomeça, mas você mantém nível e talentos.</li>
    <li><b>Bola de Lã</b>: gaste 1 de mana e acerte uma pergunta para causar dano forte no inimigo mais próximo.</li>
    <li>Respondeu errado? A explicação aparece na hora para você revisar o conteúdo.</li>`,
  antiRepeat:true,
  G,genQuestion:(et,per,mode)=>genBim(per,mode),
};
})();
