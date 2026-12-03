// Writes the inner pages into site/, and a copy of the home page with the menu links added.
import fs from 'node:fs';
const FONTS='https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;700&family=Marcellus&display=swap';
const NAV=[['collection.html','Collection'],['craft.html','Craft'],['towns.html','Towns'],['care.html','Care'],['visit.html','Visit']];
const P={
  toranj:{n:'Toranj',town:'Kashan',size:'3.0 × 2.0 m',dye:'madder',
    lede:'A sixteen-lobed medallion, with a pendant at each end and a quarter of a second medallion in every corner.',
    field:'Stems coil out of every bend and end in rosettes and palmettes. The left half mirrors the right.',
    centre:'Toranj is the Persian name for the medallion. With quartered corners the plan is called lachak-toranj.'},
  mahi:{n:'Mahi',town:'Tabriz',size:'2.4 × 1.6 m',dye:'indigo',
    lede:'Rosettes held in lozenges, with four curled leaves around each one, repeated across the whole field.',
    field:'The curled leaves are read as fish, which is what mahi means. The pattern is also known as Herati.',
    centre:'The medallion is laid over the repeat, so the small pattern seems to carry on beneath it.'},
  heriz:{n:'Setareh',town:'Heriz',size:'2.1 × 1.4 m',dye:'madder',
    lede:'The medallion plan squared off into steps. Curves become angles, and every line is wide enough to read across a room.',
    field:'Stems turn at right angles between diamonds and squared palmettes.',
    centre:'Setareh means star. Here it is a stepped star, drawn one inside another.'},
  boteh:{n:'Boteh',town:'Qom',size:'1.5 × 1.0 m',dye:'weld',
    lede:'One curved figure, turned left in one row and right in the next. In the West it became known as paisley.',
    field:'Each boteh holds a smaller one, and a flower fills the space between.',
    centre:'There is no medallion. The field is one repeat from border to border.'}
};
const keys=Object.keys(P),DYE=[['madder','Madder'],['indigo','Indigo'],['turquoise','Turquoise'],['weld','Weld gold']];
const foot=`<footer class="foot"><div class="wrap">
  <div><a class="brand" href="index.html">Gereh</a><p class="soft" style="margin-top:.8rem">Viewings by appointment<br>hello@example.com</p></div>
  <ul><li><a href="index.html">Home</a></li>${NAV.map(a=>`<li><a href="${a[0]}">${a[1]}</a></li>`).join('')}</ul>
  <p class="soft" style="flex:1 1 100%">Design demo. The carpets and their details are examples.</p>
</div></footer>`;
function page(file,title,main,attrs='',cur=file){
  fs.writeFileSync('site/'+file,`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="site.css">
</head><body${attrs}>
<header class="top wrap">
  <a class="brand" href="index.html">Gereh</a>
  <nav aria-label="Main">${NAV.map(a=>`<a href="${a[0]}"${a[0]===cur?' aria-current="page"':''}>${a[1]}</a>`).join('')}</nav>
</header>
<main>
${main}
</main>
${foot}
<script src="loom.js"></script>
<script src="site.js"></script>
</body></html>
`);
}
const band=(h,p,href,label)=>`<section class="words"><div class="wrap"><h2>${h}</h2><p>${p}</p><a class="link" href="${href}">${label}</a></div></section>`;

page('collection.html','Gereh Collection',`<div class="wrap head"><h1>Four designs, four dyes</h1><p class="lede">Every carpet here can be knotted in madder, indigo, turquoise or weld gold. Choose one to see it up close.</p></div>
<div class="wrap">${keys.map(k=>`<section class="row"><div><h2>${P[k].n}</h2><p class="soft">${P[k].town}, ${P[k].size}</p><a class="link" href="${k}.html">See ${P[k].n}</a></div>
<div class="four">${DYE.map(d=>`<a href="${k}.html#${d[0]}"><canvas class="rugc" data-rug="${k}" data-dye="${d[0]}" data-k="340" role="img" aria-label="${P[k].n} in ${d[1].toLowerCase()}"></canvas>${d[1]}</a>`).join('')}</div></section>`).join('\n')}</div>
${band('A carpet is best judged underfoot.','Viewings are by appointment.','visit.html','Arrange a visit')}`);

keys.forEach((k,i)=>{const q=P[k],a=keys[(i+3)%4],b=keys[(i+1)%4];
page(k+'.html','Gereh '+q.n,`<div class="wrap piece">
  <div class="show" id="show"><canvas class="rugc" id="big" role="img" aria-label="${q.n} carpet, ${q.town}"></canvas><canvas class="loupe" id="loupe" hidden></canvas></div>
  <div class="copy"><h1>${q.n}</h1><p class="lede">${q.lede}</p>
    <fieldset class="dyes"><legend>Dyed in <span id="dyeName">${q.dye}</span></legend><div class="sw" id="swatches"></div></fieldset>
    <dl class="facts"><dt>Design</dt><dd>${q.town}</dd><dt>Size</dt><dd>${q.size}</dd><dt>Knots drawn</dt><dd id="knots"></dd></dl>
    <p class="soft">Move over the carpet, or tap it, to look at the knots.</p>
    <a class="link" href="visit.html">Arrange a visit</a></div>
</div>
<section class="wrap sec" style="padding-top:0"><h2 style="margin-bottom:2rem">Up close</h2><div class="three">
  <figure><canvas id="c1" role="img" aria-label="The corner of the border"></canvas><figcaption><h3>Border</h3><p class="soft">A wide main band between two narrow guards, with rosettes and palmettes taking turns.</p></figcaption></figure>
  <figure><canvas id="c2" role="img" aria-label="Part of the field"></canvas><figcaption><h3>Field</h3><p class="soft">${q.field}</p></figcaption></figure>
  <figure><canvas id="c3" role="img" aria-label="The center of the carpet"></canvas><figcaption><h3>Center</h3><p class="soft">${q.centre}</p></figcaption></figure>
</div></section>
<section class="wrap sec two" style="padding-top:0"><div><h2>In a room of 4 by 5 meters</h2><p class="lede" style="margin-top:1.2rem">Drawn to scale from above, with the carpet in the middle of the floor.</p></div>
  <div class="room"><canvas id="inroom" role="img" aria-label="${q.n} to scale in a room 4 by 5 meters"></canvas><span class="w">4 m</span><span class="h">5 m</span></div></section>
<nav class="wrap" aria-label="Other carpets"><div class="next"><a class="link" href="${a}.html">${P[a].n}</a><a class="link" href="collection.html">The collection</a><a class="link" href="${b}.html">${P[b].n}</a></div></nav>
`,` data-piece="${k}"`,'collection.html')});

const knot=(id,label,d1,d2)=>`<svg viewBox="0 0 230 160" role="img" aria-label="${label}"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#6e1420" stroke-width="13"><path d="${d1}"/></g><g stroke="#a8303d" stroke-width="10"><path d="${d1}"/></g></g><g fill="#e6d8ba" stroke="#8f7f5e" stroke-width="1.5"><circle cx="70" cy="90" r="20"/><circle cx="150" cy="90" r="20"/></g>${d2?'<path d="M72 58H148" stroke="#6e1420" stroke-width="13"/><path d="M68 58H152" stroke="#a8303d" stroke-width="10"/>':''}</svg>`;
page('craft.html','Gereh Craft',`<div class="wrap loomtop"><div class="head"><h1>One knot, then the next</h1><p class="lede">A pile carpet grows from the bottom of the loom upward, one row of knots at a time. Move the slider to weave this one.</p></div>
<section class="weave" aria-label="Weave the carpet"><div class="loom"><canvas id="loomcv" role="img" aria-label="A carpet on the loom, partly woven, with warp threads above it"></canvas></div>
  <div class="slide"><label for="rowsl"><span id="rowout" aria-live="off" style="color:var(--ink)"></span></label><input type="range" id="rowsl" min="0" max="646" value="270"></div></section></div>
<section class="wrap sec" style="padding-top:0"><h2 style="margin-bottom:2.5rem">Two ways to tie it</h2><div class="knots">
  <figure>${knot('s','Symmetric knot, seen from the end of the warps','M103 22 L103 92 C103 126 40 130 40 90 C40 66 52 58 70 58 M117 22 L117 92 C117 126 180 130 180 90 C180 66 168 58 150 58',1)}<figcaption><h3>Symmetric</h3><p class="soft">The yarn crosses over both warps and its two ends come up together between them. Also called the Turkish knot. It is usual in Tabriz and Heriz.</p></figcaption></figure>
  <figure>${knot('a','Asymmetric knot, seen from the end of the warps','M188 22 L188 92 C188 130 118 134 112 104 C108 72 96 59 70 59 C50 59 40 74 40 90 C40 130 104 130 104 92 L104 22',0)}<figcaption><h3>Asymmetric</h3><p class="soft">The yarn goes right around one warp and only behind its neighbor. Also called the Persian knot. It is usual in Kashan and Qom.</p></figcaption></figure>
</div><p class="soft" style="margin-top:1.6rem">Both drawings look along the warps, which show as pale circles. The pile is at the top.</p></section>
<section aria-label="Dyes"><div class="vat">
  <div style="background:#9c1c2a;color:#f7ecd6"><h3>Madder</h3><p>Red, from the dried root of the madder plant.</p></div>
  <div style="background:#1f2f66;color:#f7ecd6"><h3>Indigo</h3><p>Blue, from leaves. The wool leaves the vat green and turns blue in the air.</p></div>
  <div style="background:#2a7274;color:#f7ecd6"><h3>Turquoise</h3><p>A light indigo, with a little weld over it.</p></div>
  <div style="background:#c8933b;color:#1b1420"><h3>Weld</h3><p>Yellow, from the stems, leaves and flowers of weld.</p></div>
</div></section>
<section class="wrap sec"><h2>From fleece to floor</h2><div class="steps">
  <div><h3>Wool</h3><p class="soft">The fleece is washed, combed and spun. Uneven handspun yarn takes the dye unevenly, which gives the color its depth.</p></div>
  <div><h3>Dye</h3><p class="soft">Most plant dyes need a mordant such as alum to fix them to the wool. Indigo does not.</p></div>
  <div><h3>Cartoon</h3><p class="soft">The design is drawn on squared paper, where each square stands for one knot. A mirrored carpet needs only a quarter.</p></div>
  <div><h3>Knots and weft</h3><p class="soft">After each row of knots a weft thread is passed through and beaten down with a heavy comb.</p></div>
  <div><h3>Abrash</h3><p class="soft">When one batch of yarn runs out, the next is never quite the same shade. The soft bands this leaves are called abrash.</p></div>
  <div><h3>Finishing</h3><p class="soft">The pile is sheared level, the carpet is cut from the loom, and the cut warps become the fringe.</p></div>
</div></section>
${band('Wool, root, leaf and patience.','See what they become.','collection.html','The collection')}`);

const TW=[['heriz','Heriz','A small town east of Tabriz. Its weavers are known for turning curved medallion designs into straight lines and steps, in carpets that wear well on a busy floor.','.2 .36 .6'],
['mahi','Tabriz','One of the oldest weaving cities in Iran. Tabriz weavers often tie with a hooked knife, which draws the yarn through and cuts it in one movement.','.2 .36 .6'],
['boteh','Qom','Qom came to carpet weaving late, in the twentieth century, and borrowed freely from older towns. It is best known today for very fine work, much of it in silk.','.2 .3 .6'],
['toranj','Kashan','Famous for the medallion with quartered corners. UNESCO listed the traditional carpet weaving skills of Kashan in 2010.','.2 .36 .6']];
page('towns.html','Gereh Towns',`<div class="wrap head"><h1>Four towns</h1><p class="lede">Persian designs carry the names of the places that made them known.</p></div>
<div class="wrap" style="padding-bottom:var(--gap)"><svg class="map" id="map" viewBox="0 0 760 590" role="img" aria-label="Tabriz and Heriz lie in the northwest of Iran. Qom and Kashan lie south of Tehran."></svg><p class="soft" id="mapnote" style="margin-top:1rem"></p></div>
<div class="wrap">${TW.map(t=>`<section class="town"><div><h2>${t[1]}</h2><p class="lede">${t[2]}</p><a class="link" href="${t[0]}.html">See ${P[t[0]].n}</a></div><canvas data-crop="${t[0]} ${t[3]}" data-ratio=".6667" role="img" aria-label="Detail of the ${P[t[0]].n} carpet"></canvas></section>`).join('\n')}</div>
${band('The knot stayed the same.','How a carpet is made, row by row.','craft.html','The craft')}`);

const CARE=[['Turn it','Rotate the carpet half a turn once or twice a year, so light and footsteps wear it evenly.'],['Vacuum gently','Use suction without a rotating brush, go with the pile, and keep off the fringe.'],['Use a pad','A pad keeps the carpet from sliding and takes some of the wear from below.'],['Watch the sun','Strong daylight fades every dye, plant dyes included. Draw a curtain in the brightest hours.'],['Look for moths','Moths like dark, still places. Lift the carpet now and then and look under the furniture.'],['Roll, never fold','To store it, clean it first, roll it, wrap it in cloth that breathes, and keep it off the floor.']];
const SPILL=[['Water or tea','Blot with a white cloth, pressing straight down. Dab with lukewarm water and blot again. Dry both sides.'],['Wine or juice','Blot at once. Dab with cool water from the edge inward. Do not rub.'],['Mud','Let it dry completely, then brush it off and vacuum.'],['Wax','Let it harden, lift off what you can, and leave the rest to a carpet washer.'],['Grease','Cover with cornstarch for an hour, vacuum, and repeat.'],['Pet accident','Blot, dab with lukewarm water, blot again, and have it washed soon. It can set the dye running.']];
page('care.html','Gereh Care',`<div class="wrap head"><h1>Made to outlive the house</h1><p class="lede">A hand-knotted carpet asks for little, as long as it gets it regularly.</p></div>
<section class="wrap" style="padding-bottom:var(--gap)"><div class="care">${CARE.map(c=>`<div><h3>${c[0]}</h3><p class="soft">${c[1]}</p></div>`).join('')}</div></section>
<section class="words"><div class="wrap"><h2>Test first, on the back.</h2><p>Press a damp white cloth on a hidden corner. If any color comes off, stop and take the carpet to a washer.</p></div></section>
<section class="wrap sec"><h2>When something spills</h2><table><thead><tr><th scope="col">Spill</th><th scope="col">What to do</th></tr></thead><tbody>${SPILL.map(s=>`<tr><th scope="row">${s[0]}</th><td>${s[1]}</td></tr>`).join('')}</tbody></table>
<p class="soft" style="margin-top:2rem;max-width:60ch">Avoid steam cleaners, bleach and strong detergents. For a full wash, use someone who washes hand-knotted wool carpets.</p></section>`);

page('visit.html','Gereh Visit',`<div class="wrap head"><h1>Come and walk on one</h1><p class="lede">Viewings by appointment.</p><p class="mail">hello@example.com</p></div>
<section class="wrap" style="padding-bottom:var(--gap)"><form id="ask" class="two start">
  <div style="display:grid;gap:1.3rem"><h2>Write to us</h2>
    <label for="v-name">Your name<input id="v-name" autocomplete="name"></label>
    <label for="v-piece">Carpet<select id="v-piece"><option value="">Not sure yet</option>${keys.map(k=>`<option value="the ${P[k].n}">${P[k].n}, ${P[k].town}</option>`).join('')}</select></label>
    <label for="v-when">A good day and time<input id="v-when" placeholder="Thursday afternoon"></label>
    <label for="v-room">Room size<input id="v-room" placeholder="4 by 5 meters"></label>
    <label for="v-note">Anything else<input id="v-note"></label></div>
  <div style="display:grid;gap:1.3rem"><label for="message">Your message<textarea id="message"></textarea></label><button class="btn" type="submit">Copy message</button><p class="soft" id="said" role="status">This page does not send email. Copy the message and send it to the address above.</p></div>
</form></section>
<section class="words"><div class="wrap"><h2>Measure the floor first.</h2><p>Note the length and width of the room, and where doors swing. Bring a photo in daylight, so the color can be matched to the light you live in.</p></div></section>`);

// Home: only these edits. Everything else stays byte for byte.
const edits=[
 ...JSON.parse(fs.readFileSync('home-quote.json','utf8')),
 ['<a href="#visit">Visit</a></nav>','<a href="#visit">Visit</a><a class="more" href="#pages">More</a><a class="pg" href="collection.html">Collection</a><a class="pg" href="craft.html">Craft</a><a class="pg" href="towns.html">Towns</a><a class="pg" href="care.html">Care</a></nav>'],
 ['<p>Design demo. The carpets and their details are examples.</p></div></section>',`<p>Design demo. The carpets and their details are examples.</p></div></section>

<footer class="pages" id="pages"><nav class="wrap" aria-label="All pages">${NAV.map(a=>`<a class="link" href="${a[0]}">${a[0]==='visit.html'?'Plan a visit':a[1]}</a>`).join('')}</nav></footer>`],
 ['<div><p>Viewings by appointment</p><p class="mail">hello@example.com</p></div>','<div><p>See the carpets in person. Viewings are by appointment.</p><a class="btn" href="visit.html">Plan a visit</a><p class="mail">hello@example.com</p></div>'],
 ['@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}',`.visit .btn{display:inline-flex;align-items:center;min-height:48px;padding:.6rem 1.6rem;margin-block:1.2rem;background:var(--dye);color:var(--on-dye);text-decoration:none}
.visit .btn:hover{background:var(--ink);color:var(--stone)}
.more{display:none}
.pages{border-top:1px solid var(--line)}
.pages nav{display:flex;flex-wrap:wrap;gap:.5rem 2.5rem;padding-block:2rem 3rem}
@media (max-width:800px){.top nav .pg{display:none}.top nav .more{display:inline}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}`]];
let home=fs.readFileSync('home-original.html','utf8');
for(const [a,b] of edits){if(home.split(a).length!==2)throw Error('not unique: '+a);home=home.replace(a,()=>b)}
fs.writeFileSync('site/index.html',home);
fs.writeFileSync('home-edits.json',JSON.stringify(edits.map(e=>({old_text:e[0],new_text:e[1]})),null,1));
