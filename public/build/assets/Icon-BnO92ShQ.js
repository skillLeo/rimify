import{b as e,g as t,k as n,mt as r,v as i}from"./runtime-core.esm-bundler-B8D2lM98.js";import{r as a}from"./Icon-Dtb5ey7Y.js";import{t as o}from"./_plugin-vue_export-helper-BDNMzG2s.js";var s={graphite:{lipFrom:`#3A3E45`,lipTo:`#1C1F24`,face:`#2A2E34`,spokeLight:`#565B63`},silver:{lipFrom:`#D8DBE0`,lipTo:`#9BA1AA`,face:`#C3C8CF`,spokeLight:`#F1F3F6`},black:{lipFrom:`#1A1C20`,lipTo:`#0A0B0D`,face:`#16181C`,spokeLight:`#34373D`},bronze:{lipFrom:`#8A6A3C`,lipTo:`#4E3A1F`,face:`#6F552F`,spokeLight:`#B9915A`},polished:{lipFrom:`#E9ECEF`,lipTo:`#A8AEB6`,face:`#D5DAE0`,spokeLight:`#FFFFFF`}};Object.keys(s);function c(e){return e in s}function l(e){return c(e)?s[e]:s.graphite}function u(...e){let t=e.join(`|`),n=2166136261;for(let e=0;e<t.length;e++)n^=t.charCodeAt(e),n=Math.imul(n,16777619);return(n>>>0).toString(36)}function d(e,t,n,r){let i=r*Math.PI/180;return[f(e+n*Math.cos(i)),f(t+n*Math.sin(i))]}function f(e){return Math.round(e*1e3)/1e3}function p(e,t,n,r,i){let[a,o]=d(e,t,n,r),[s,c]=d(e,t,n,i);return`M${a} ${o} A${n} ${n} 0 ${+(Math.abs(i-r)>180)} ${+(i>r)} ${s} ${c}`}var m=200,h=.18,g=.32;function _(e={}){let t=v(e.spokes??5),n=e.finish??`graphite`,r=e.size??400,i=l(n),a=u(`wheel`,t,n,e.tyre===!0,e.initial??``),o=(e.initial??`R`).slice(0,1).toUpperCase();return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${r}" height="${r}" ${e.title?`role="img" aria-label="${A(e.title)}"`:`role="presentation" aria-hidden="true"`} focusable="false">
${y(a,i.lipFrom,i.lipTo,i.face,i.spokeLight)}
${b(a)}
${e.tyre===!0?x():``}
${S(a)}
${C()}
${w(a)}
${T(t,a,i.spokeLight)}
${E(i.spokeLight)}
${D(a,o,i.spokeLight)}
${O()}
</svg>`}function v(e){return[5,6,7,10,20].reduce((t,n)=>Math.abs(n-e)<Math.abs(t-e)?n:t)}function y(e,t,n,r,i){return`<defs>
  <linearGradient id="lip-${e}" x1="0" y1="0" x2="1" y2="1" gradientTransform="rotate(-45 .5 .5)">
    <stop offset="0" stop-color="${t}"/>
    <stop offset="1" stop-color="${n}"/>
  </linearGradient>
  <radialGradient id="face-${e}" cx="38%" cy="32%" r="78%">
    <stop offset="0" stop-color="${i}" stop-opacity=".55"/>
    <stop offset=".45" stop-color="${r}"/>
    <stop offset="1" stop-color="${r}" stop-opacity=".92"/>
  </radialGradient>
  <radialGradient id="cap-${e}" cx="36%" cy="30%" r="80%">
    <stop offset="0" stop-color="${i}"/>
    <stop offset="1" stop-color="${n}"/>
  </radialGradient>
  <filter id="soft-${e}" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="10"/>
  </filter>
</defs>`}function b(e){return`<ellipse cx="200" cy="378" rx="150" ry="14" fill="#0E1116" opacity=".16" filter="url(#soft-${e})"/>`}function x(){let e=[];for(let t=0;t<28;t++){let n=t*360/28,[r,i]=d(m,m,158,n),[a,o]=d(m,m,192,n);e.push(`<line x1="${r}" y1="${i}" x2="${a}" y2="${o}"/>`)}return`<path d="M200 4 A196 196 0 1 1 199.9 4 Z M200 50 A150 150 0 1 0 200.1 50 Z" fill="#15171B" fill-rule="evenodd"/>
<g stroke="#0B0C0F" stroke-width="7" stroke-linecap="butt">${e.join(``)}</g>`}function S(e){return`<circle cx="200" cy="200" r="150" fill="url(#lip-${e})"/>`}function C(){return`<circle cx="200" cy="200" r="138" fill="#000" opacity=".35"/>`}function w(e){return`<circle cx="200" cy="200" r="132" fill="url(#face-${e})"/>`}function T(e,t,n){let r=360/e,i=r*h,a=r*g,[o,s]=d(m,m,44,-90-i),[c,l]=d(m,m,128,-90-a),[u,p]=d(m,m,128,-90+a),[_,v]=d(m,m,44,-90+i),y=`M${o} ${s} L${c} ${l} A128 128 0 0 1 ${u} ${p} L${_} ${v} A44 44 0 0 0 ${o} ${s} Z`,b=`<path d="${y}" fill="url(#face-${t})"/><path d="${y}" fill="${n}" opacity=".10"/><path d="${`M${o} ${s} L${c} ${l}`}" stroke="${n}" stroke-width="1" fill="none" opacity=".55"/><path d="${`M${_} ${v} L${u} ${p}`}" stroke="#000" stroke-width="1" fill="none" opacity=".35"/>`,x=[];for(let t=0;t<e;t++)x.push(`<g transform="rotate(${f(t*360/e)} 200 200)">${b}</g>`);return x.join(`
`)}function E(e){let t=[];for(let n=0;n<5;n++){let[r,i]=d(m,m,52,-90+n*360/5);t.push(`<circle cx="${r}" cy="${i}" r="9" fill="#0A0B0D" opacity=".85"/><path d="${p(r,i,9,20,160)}" stroke="${e}" stroke-width="1" fill="none" opacity=".45"/>`)}return t.join(``)}function D(e,t,n){return`<circle cx="200" cy="200" r="34" fill="url(#cap-${e})"/>
<circle cx="200" cy="200" r="34" fill="none" stroke="${n}" stroke-width="1" opacity=".5"/>
<text x="200" y="208" text-anchor="middle" font-family="Lato, Arial, sans-serif" font-size="20" font-weight="900" fill="#FFF" opacity=".85">${k(t)}</text>`}function O(){return`<path d="${p(m,m,145,200,320)}" stroke="#FFF" stroke-opacity=".18" stroke-width="5" stroke-linecap="round" fill="none"/>`}function k(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function A(e){return k(e).replace(/"/g,`&quot;`)}function j(e=`neu`,t={}){let n=t.width??560,r=u(`doc`,e),i=t.title?`role="img" aria-label="${P(t.title)}"`:`role="presentation" aria-hidden="true"`,a=e===`neu`?`Zulassungsbescheinigung Teil I`:`Fahrzeugschein`,o=e===`neu`?`2.1`:`2`,s=e===`neu`?`2.2`:`3`,c=e===`neu`?132:122,l=e===`neu`?166:190;return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 400" width="${n}" height="${Math.round(n*400/560)}" ${i} focusable="false">
  <defs>
    <filter id="dsh-${r}" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#0E1116" flood-opacity=".18"/>
    </filter>
  </defs>

  <rect x="20" y="16" width="520" height="368" rx="6" fill="#E8F0E2" stroke="#B9C9AE" stroke-width="1" filter="url(#dsh-${r})"/>

  <text x="44" y="52" font-family="Lato, Arial, sans-serif" font-size="13" font-weight="700" fill="#3C4A34">${N(a)}</text>
  <line x1="44" y1="64" x2="516" y2="64" stroke="#B9C9AE" stroke-width="1"/>

  ${M(r,[c,l])}

  <!-- 2.1 / 2 — HSN, ringed in blue -->
  <rect x="40" y="${c-18}" width="214" height="30" rx="4" fill="none" stroke="#1A44D4" stroke-width="2"/>
  <text x="50" y="${c+2}" font-family="Lato, Arial, sans-serif" font-size="11" font-weight="700" fill="#3C4A34">${o}</text>
  <text x="84" y="${c+3}" font-family="'IBM Plex Mono', monospace" font-size="14" font-weight="500" letter-spacing="3" fill="#0E1116">0005</text>
  <path d="M254 ${c-3} H300" stroke="#1A44D4" stroke-width="1.5" fill="none"/>
  <circle cx="302" cy="${c-3}" r="3" fill="#1A44D4"/>
  <text x="312" y="${c+1}" font-family="Lato, Arial, sans-serif" font-size="12" font-weight="900" letter-spacing="1.2" fill="#1A44D4">HSN</text>

  <!-- 2.2 / 3 — TSN, ringed in green -->
  <rect x="40" y="${l-18}" width="214" height="30" rx="4" fill="none" stroke="#2E8B22" stroke-width="2"/>
  <text x="50" y="${l+2}" font-family="Lato, Arial, sans-serif" font-size="11" font-weight="700" fill="#3C4A34">${s}</text>
  <text x="84" y="${l+3}" font-family="'IBM Plex Mono', monospace" font-size="14" font-weight="500" letter-spacing="3" fill="#0E1116">AAS</text>
  <path d="M254 ${l-3} H300" stroke="#2E8B22" stroke-width="1.5" fill="none"/>
  <circle cx="302" cy="${l-3}" r="3" fill="#2E8B22"/>
  <text x="312" y="${l+1}" font-family="Lato, Arial, sans-serif" font-size="12" font-weight="900" letter-spacing="1.2" fill="#2E8B22">TSN</text>
</svg>`}function M(e,t){let n=[];for(let e=0;e<9;e++){let r=100+e*32;if(t.some(e=>Math.abs(r-e)<20))continue;let i=150+e*53%120;n.push(`<text x="50" y="${r+2}" font-family="Lato, Arial, sans-serif" font-size="11" font-weight="700" fill="#7C8C74">${e+4}</text><rect x="84" y="${r-9}" width="${i}" height="9" rx="2" fill="#C9D8BF"/><rect x="300" y="${r-9}" width="${110+e*37%100}" height="9" rx="2" fill="#D6E2CD"/>`)}return`<g data-doc="${e}">${n.join(``)}</g>`}function N(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}function P(e){return N(e).replace(/"/g,`&quot;`)}var F=[`innerHTML`],I=o(n({__name:`Svg`,props:{markup:{}},setup(t){return(n,i)=>(r(),e(`span`,{class:`art`,innerHTML:t.markup},null,8,F))}}),[[`__scopeId`,`data-v-87a8f36b`]]),L=n({__name:`Icon`,props:{name:{},size:{default:20},label:{default:void 0}},setup(e){let n=e,o=t(()=>a(n.name,{size:n.size,label:n.label}));return(e,t)=>(r(),i(I,{markup:o.value},null,8,[`markup`]))}});export{_ as i,I as n,j as r,L as t};