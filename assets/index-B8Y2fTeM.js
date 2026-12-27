var e=Object.defineProperty,t=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n)}})();var n=new Audio,r=new AudioContext,i=r.createGain();i.connect(r.destination);var a=!1,o=!1,s=0,c=!1,l=[],u;function d(e){return n.paused?e:e*.42}function f(e,t,n,r,i){e.gain.setValueAtTime(1e-4,t),e.gain.exponentialRampToValueAtTime(Math.max(n,2e-4),t+r),e.gain.exponentialRampToValueAtTime(1e-4,t+i)}function p(e,t,n,a,o=0){let s=r.createOscillator(),c=r.createGain(),l=r.currentTime+o;s.connect(c).connect(i),s.frequency.setValueAtTime(e,l),s.frequency.exponentialRampToValueAtTime(Math.max(t,1),l+a),f(c,l,d(n),.009,a),s.start(l),s.stop(l+a)}function m(e,t,n,a=0,o=.985){let s=r.currentTime+a,c=r.createGain();c.connect(i),f(c,s,d(n),.006,t);for(let[n,i,a]of[[`sine`,1,1],[`triangle`,2.01,.28],[`sine`,3.02,.08]]){let l=r.createOscillator(),u=r.createGain();l.type=n,l.frequency.setValueAtTime(e*i,s),l.frequency.exponentialRampToValueAtTime(e*i*o,s+t),u.gain.value=a,l.connect(u).connect(c),l.start(s),l.stop(s+t+.02)}}function h(e=.09,t=0){let n=r.currentTime+t,a=r.createBuffer(1,Math.floor(r.sampleRate*.05),r.sampleRate),o=a.getChannelData(0);for(let e=0;e<o.length;e++)o[e]=(Math.random()*2-1)*(1-e/o.length)**2;let s=r.createBufferSource(),c=r.createBiquadFilter(),l=r.createGain();s.buffer=a,c.type=`bandpass`,c.frequency.value=920,c.Q.value=1.4,s.connect(c).connect(l).connect(i),f(l,n,d(e),.002,.05),s.start(n),m(310,.08,e*.7,t,.92)}function g(e,t,n=0,a=1800){let o=r.currentTime+n,s=Math.max(1,Math.floor(r.sampleRate*e)),c=r.createBuffer(1,s,r.sampleRate),l=c.getChannelData(0);for(let e=0;e<s;e++)l[e]=(Math.random()*2-1)*(1-e/s);let u=r.createBufferSource(),p=r.createBiquadFilter(),m=r.createGain();u.buffer=c,p.type=`highpass`,p.frequency.value=a,u.connect(p).connect(m).connect(i),f(m,o,d(t),.02,e),u.start(o)}function _(){g(.46,.045,0,1400),m(220,.42,.05),m(330,.5,.035,.04),m(494,.36,.03,.08)}function v(){h(.07)}function y(){m(247,.22,.09,0,.94),m(220,.28,.07,.11,.93)}function b(){m(659,.2,.1),m(784,.24,.09,.07),m(988,.36,.08,.14)}function x(e){if(o)return;c||(l=[]);let t=++s,r=`/emi-math/voice/${e.recording}`;n.pause(),n.getAttribute(`src`)===r?n.currentTime=0:(n.src=r,n.load()),u?.(e),n.play().catch(()=>{t===s&&document.body.classList.remove(`talk`)})}function S(){s+=1,l=[],n.pause()}n.onplaying=()=>document.body.classList.add(`talk`),n.onpause=()=>document.body.classList.remove(`talk`),n.onended=()=>{document.body.classList.remove(`talk`);let e=l.shift();e&&!o&&(c=!0,x(e),c=!1)};function C(){if(r.state!==`running`&&r.resume(),a)return!1;a=!0;let e=0,t=[392,523,659,0,587,523,440,0,330,392,440,523,0,392,0,0];return setInterval(()=>{let r=t[e++%t.length];if(!r||o||document.hidden)return;let i=n.paused?.021:.003;p(r,r,i,1.65),p(r/2,r/2,i*.76,1.9)},846),!0}document.addEventListener(`visibilitychange`,()=>{document.hidden?(S(),r.suspend()):a&&r.resume()});var w={intro:{caption:`Wybierz fryzurę, kolor włosów, kolor oczu, kolor stroju i przyjaciela.`,recording:`atelier.mp3`},hair:{caption:`Wybierz fryzurę.`,recording:`hair.mp3`},hairColor:{caption:`Wybierz kolor włosów.`,recording:`haircolor.mp3`},eyeColor:{caption:`Wybierz kolor oczu.`,recording:`eyecolor.mp3`},outfit:{caption:`Wybierz kolor stroju.`,recording:`outfit.mp3`},friend:{caption:`Wybierz przyjaciela.`,recording:`friend.mp3`}},T={caption:`Jesteś na Festiwalu na Wyspach Pary. Festiwal się szykuje i budzi. Pomagaj na wyspach, najpierw w Kuchni Obłoczków. Tak obudzisz festiwal i zbierzesz pamiątki.`,recording:`island.mp3`},E={caption:`Festiwal budzi się, bo pomogłaś. Możesz znowu pomóc w Kuchni Obłoczków i założyć pamiątki.`,recording:`awake.mp3`},D={caption:`Witaj na Festiwalu na Wyspach Pary. Możesz kontynuować przygodę albo otworzyć zapisy gry.`,recording:`island.mp3`},O={caption:`Festiwal na Wyspach Pary czeka. Zacznij nową przygodę.`,recording:`island.mp3`};function k(e){return e?E:T}function A(e){return e?D:O}var j={macaron:{name:`Makaronik`,source:`mimi`,cost:2,power:2,ability:`shield`},bubu:{name:`Bubu`,source:`bubu`,cost:4,power:5,ability:`boost`},honeybee:{name:`Miodowa Pszczoła`,source:`bubu`,cost:1,power:2,ability:`plain`},beehive:{name:`Ul`,source:`bubu`,cost:3,power:4,ability:`shield`},acorn:{name:`Żołądź`,source:`bubu`,cost:2,power:3,ability:`plain`},honeycake:{name:`Miodowy Tort`,source:`bubu`,cost:3,power:3,ability:`boost`},piko:{name:`Piko`,source:`piko`,cost:3,power:3,ability:`move`},cloud:{name:`Chmurka`,source:`piko`,cost:1,power:1,ability:`move`},swallow:{name:`Jaskółka`,source:`piko`,cost:2,power:2,ability:`move`},kite:{name:`Latawiec`,source:`piko`,cost:3,power:4,ability:`plain`},breeze:{name:`Wietrzyk`,source:`piko`,cost:2,power:3,ability:`plain`},yuki:{name:`Yuki`,source:`yuki`,cost:3,power:3,ability:`weaken`},icefox:{name:`Lodowy Lis`,source:`yuki`,cost:3,power:2,ability:`weaken`},penguin:{name:`Pingwin`,source:`yuki`,cost:2,power:3,ability:`plain`},icicle:{name:`Sopel`,source:`yuki`,cost:1,power:2,ability:`plain`},aurora:{name:`Zorza`,source:`yuki`,cost:4,power:5,ability:`shield`},nori:{name:`Nori`,source:`nori`,cost:4,power:3,ability:`boost2`},dolphin:{name:`Delfin`,source:`nori`,cost:2,power:2,ability:`move`},pearl:{name:`Perła`,source:`nori`,cost:2,power:2,ability:`shield`},seahorse:{name:`Konik Morski`,source:`nori`,cost:1,power:2,ability:`plain`},coral:{name:`Koral`,source:`nori`,cost:4,power:5,ability:`boost`},aura:{name:`Aura`,source:`aura`,cost:3,power:3,ability:`magic`},owl:{name:`Sowa`,source:`aura`,cost:2,power:2,ability:`shield`},book:{name:`Księga`,source:`aura`,cost:1,power:2,ability:`plain`},comet:{name:`Kometa`,source:`aura`,cost:3,power:4,ability:`plain`},starlight:{name:`Blask Gwiazd`,source:`aura`,cost:2,power:2,ability:`magic`},iskierka:{name:`Iskierka`,source:`iskierka`,cost:3,power:3,ability:`grow`},ember:{name:`Żar`,source:`iskierka`,cost:1,power:1,ability:`grow`},hatchling:{name:`Smoczek`,source:`iskierka`,cost:2,power:2,ability:`grow`},volcano:{name:`Wulkan`,source:`iskierka`,cost:4,power:6,ability:`plain`},flame:{name:`Płomień`,source:`iskierka`,cost:2,power:3,ability:`plain`},luna:{name:`Luna`,source:`luna`,cost:4,power:4,ability:`royal`}},ee={plain:`Bez dodatkowej umiejętności.`,boost:`Przy wejściu daje +1 mocy każdemu innemu twojemu stworzeniu na tym źródle.`,shield:`Tarcza zatrzymuje pierwszą Śnieżynkę, a potem znika.`,move:`Raz na turę może przeskoczyć do sąsiedniego źródła z wolnym miejscem.`,grow:`Po każdym punktowaniu zyskuje 1 mocy.`,weaken:`Przy wejściu odbiera 1 mocy każdemu przeciwnikowi na tym źródle; tarcza zatrzymuje osłabienie.`,magic:`Po zagraniu twojego zaklęcia zyskuje 1 mocy.`,boost2:`Przy wejściu daje +2 mocy każdemu innemu twojemu stworzeniu na tym źródle.`,royal:`Przy wejściu daje +1 mocy innym sprzymierzeńcom na tym źródle i ma tarczę przed pierwszym osłabieniem.`},M=[`mimi`,`bubu`,`piko`,`yuki`,`nori`,`aura`,`iskierka`,`luna`],N={bee:{cost:1,power:1},chicken:{cost:1,power:1},rabbit:{cost:2,power:3},frog:{cost:2,power:2},dragon:{cost:2,power:2},panda:{cost:3,power:4},fox:{cost:3,power:2},bear:{cost:4,power:6},apple:{cost:1},snowflake:{cost:2},cake:{cost:2},mirror:{cost:3},mimi:{cost:3,power:3},cupcake:{cost:1,power:2},kitten:{cost:2,power:2},butterfly:{cost:3,power:4},...j};function P(e){return Object.hasOwn(j,e)?j[e].ability:e===`mimi`||e===`fox`?`boost`:e===`kitten`||e===`panda`?`shield`:e===`frog`?`move`:e===`chicken`?`grow`:`plain`}var te=[`bee`,`chicken`,`rabbit`,`frog`,`dragon`,`panda`,`fox`,`bear`,`apple`,`snowflake`,`cake`,`mirror`,`bee`,`rabbit`,`apple`,`snowflake`];function F(e){if(!Array.isArray(e)||!e.every(e=>typeof e==`string`&&Object.hasOwn(N,e)))return[`Talia zawiera nieznane karty.`];let t=e,n=[];return t.length!==16&&n.push(`Talia musi mieć 16 kart (teraz ${t.length}).`),Object.keys(N).some(e=>t.filter(t=>t===e).length>2)&&n.push(`Możesz mieć najwyżej 2 kopie każdej karty.`),t.filter(e=>N[e].power!==void 0).length<8&&n.push(`Dodaj przynajmniej 8 stworzeń.`),t.filter(e=>N[e].power!==void 0&&N[e].cost<=2).length<4&&n.push(`Dodaj przynajmniej 4 stworzenia za 1 lub 2 many.`),n}function I(e){return F(e).length===0}var L=[`emi`,`mimi`],ne=e=>e===`emi`?`mimi`:`emi`,R=e=>JSON.parse(JSON.stringify(e));function z(e){return e.rng=Math.imul(e.rng,1664525)+0x3c6ef35f>>>0,e.rng}function re(e,t){let n=[...t];for(let t=n.length-1;t>0;t--){let r=z(e)%(t+1);[n[t],n[r]]=[n[r],n[t]]}return n}var ie=()=>({deck:[],hand:[],discard:[],lanes:[[],[],[]]});function ae(e,t){let n=e.players[t];n.hand.length<7&&n.deck.length&&n.hand.push(n.deck.shift())}function oe(e){if(e===`mimi`)return[...te];if(e===`luna`)return[...te.slice(0,12),`luna`,`cloud`,`honeybee`,`ember`];let t=Object.keys(j).filter(t=>j[t].source===e);return t.length?[...te.slice(0,11),...t.slice(0,5),...te.slice(11+t.slice(0,5).length)]:[...te]}function B(e,t,n=`mimi`){let r={version:1,phase:`duel`,round:1,currentPlayer:`emi`,initiative:`emi`,energy:2,mana:{emi:{amount:2,max:2},mimi:{amount:0,max:2}},scores:{emi:0,mimi:0},players:{emi:ie(),mimi:ie()},history:[],winner:null,rng:Number.isFinite(e)?e>>>0:0,turnsThisRound:0,tutorial:!1,opponent:n};for(let e of L){let i=re(r,e===`emi`&&I(t)?t:e===`mimi`&&n!==`mimi`?oe(n):te),a=e=>N[e].power!==void 0&&N[e].cost<=2;if(!i.slice(0,5).some(a)){let e=i.findIndex(a);[i[4],i[e]]=[i[e],i[4]]}r.players[e].deck=i;for(let t=0;t<4;t++)ae(r,e)}return ae(r,`emi`),r}function se(){let e=B(1);return e.tutorial=!0,e.players.emi={deck:[`dragon`,`panda`,`snowflake`,`fox`,`bear`,`cake`,`mirror`,`bee`,`rabbit`,`apple`,`snowflake`],hand:[`bee`,`apple`,`rabbit`,`frog`,`chicken`],discard:[],lanes:[[],[],[]]},e}function ce(e,t){return e.players[t].lanes.flatMap((e,n)=>e.map((e,r)=>({player:t,lane:n,index:r})))}function le(e,t=0,n=[]){return n.length===4?[n]:e.flatMap((r,i)=>i<t?[]:le(e,i,[...n,r]))}function ue(e,t){if(e.phase===`finished`||t!==e.currentPlayer)return[];let n=[],r=e.players[t],i=ce(e,t),a=ce(e,ne(t));return r.hand.forEach((o,s)=>{if(!(N[o].cost>e.energy)){if(N[o].power!==void 0)r.lanes.forEach((e,r)=>{e.length<3&&n.push({type:`play`,player:t,cardIndex:s,lane:r})});else if(o===`cake`)for(let e of le(i))n.push({type:`play`,player:t,cardIndex:s,lane:e[0].lane,targets:e});else for(let e of o===`snowflake`?a:i)n.push({type:`play`,player:t,cardIndex:s,lane:e.lane,target:e})}}),r.lanes.forEach((e,i)=>e.forEach((e,a)=>{if(n.push({type:`retreat`,player:t,lane:i,index:a}),P(e.card)===`move`&&!e.moved)for(let e of[i-1,i+1])r.lanes[e]&&r.lanes[e].length<3&&n.push({type:`move`,player:t,fromLane:i,index:a,toLane:e})})),e.history.length&&n.push({type:`undo`,player:t}),n.push({type:`end`,player:t}),n}function de(e,t){if(e.type!==t.type||e.player!==t.player)return!1;if(e.type===`play`&&t.type===`play`){if(e.cardIndex!==t.cardIndex)return!1;if(e.targets||t.targets){if(!e.targets||!t.targets||e.targets.length!==t.targets.length)return!1;let n=e=>`${e.player}:${e.lane}:${e.index}`;return e.targets.map(n).sort().join(`|`)===t.targets.map(n).sort().join(`|`)}return e.lane===t.lane&&(!e.target&&!t.target||!!e.target&&!!t.target&&e.target.player===t.target.player&&e.target.lane===t.target.lane&&e.target.index===t.target.index)}return e.type===`move`&&t.type===`move`?e.fromLane===t.fromLane&&e.index===t.index&&e.toLane===t.toLane:e.type===`retreat`&&t.type===`retreat`?e.lane===t.lane&&e.index===t.index:e.type===`end`||e.type===`undo`}function fe(e){return e.phase===`tiebreak`||e.phase===`finished`&&e.players.emi.lanes.length===1?5:e.round+1}function pe(e,t){let n=t===e.currentPlayer,r=fe(e),i=e.mana?.[t],a=n?r:i?.max??(e.phase===`duel`&&e.turnsThisRound===0&&e.round>1?e.round:r);return{amount:n?e.energy:i?.amount??0,max:a,next:e.phase===`duel`?!n&&e.turnsThisRound===0?r:e.round<9?e.round+2:5:5}}function me(e,t){e.mana??={emi:{amount:0,max:fe(e)},mimi:{amount:0,max:fe(e)}},e.mana[t]={amount:e.energy,max:fe(e)}}function he(e,t){e.currentPlayer=t,e.history=[],e.players[t].lanes.flat().forEach(e=>{e.moved=!1}),e.energy=fe(e),me(e,t),e.phase===`duel`&&ae(e,t)}function ge(e,t,n){for(let r=0;r<e.players.emi.lanes.length;r++){let i=L.map(t=>e.players[t].lanes[r].reduce((e,t)=>e+t.power,0));if(i[0]!==i[1]){let a=i[0]>i[1]?`emi`:`mimi`;e.scores[a]+=t,n.push({type:`score`,player:a,lane:r,message:String(t)})}}for(let t of L)for(let n of e.players[t].lanes.flat())P(n.card)===`grow`&&n.power++}function _e(e){e.phase=`finished`,e.winner=e.scores.emi===e.scores.mimi?`shared`:e.scores.emi>e.scores.mimi?`emi`:`mimi`}function V(e){e.phase=`tiebreak`,e.turnsThisRound=0,e.initiative=`emi`,e.mana={emi:{amount:0,max:5},mimi:{amount:0,max:5}};for(let t of L)e.players[t]={deck:[],hand:[`bee`,`rabbit`,`apple`,`snowflake`,`bear`],discard:[],lanes:[[]]};he(e,`emi`)}function ve(e,t){let n=ue(e,t.player).find(e=>de(e,t));if(!n)return{state:e,events:[]};t=n;let r=R(e),i=[],a=t.player,o=r.players[a];if(t.type===`undo`){let e=r.history.pop();r.players=e.players,r.energy=e.energy,me(r,a),i.push({type:`undo`,player:a})}else if(t.type===`end`)i.push({type:`end`,player:a}),me(r,a),r.history=[],r.turnsThisRound++,r.turnsThisRound===1?he(r,ne(r.initiative)):r.phase===`tiebreak`?(ge(r,1,i),_e(r)):([3,6,9].includes(r.round)&&ge(r,r.round===9?2:1,i),r.round===9?r.scores.emi===r.scores.mimi?(V(r),i.push({type:`tiebreak`})):_e(r):(r.round++,r.turnsThisRound=0,r.initiative=`emi`,he(r,r.initiative),i.push({type:`round`,message:String(r.round)}))),r.phase===`finished`&&i.push({type:`finish`,message:r.winner??``});else if(r.history.push({players:R(r.players),energy:r.energy}),t.type===`retreat`){let[e]=o.lanes[t.lane].splice(t.index,1),n=e;o.discard.push(n.card),i.push({type:`retreat`,player:a,card:n.card,lane:t.lane})}else if(t.type===`move`){let[e]=o.lanes[t.fromLane].splice(t.index,1),n=e;n.moved=!0,o.lanes[t.toLane].push(n),i.push({type:`move`,player:a,card:n.card,lane:t.toLane})}else{let e=o.hand.splice(t.cardIndex,1)[0];if(r.energy-=N[e].cost,me(r,a),i.push({type:`play`,player:a,card:e,lane:t.lane}),N[e].power!==void 0){if([`boost`,`boost2`,`royal`].includes(P(e))&&o.lanes[t.lane].forEach(t=>t.power+=P(e)===`boost2`?2:1),P(e)===`weaken`){let e=r.players[ne(a)].lanes[t.lane];for(let n=e.length-1;n>=0;n--){let o=e[n];o.shield?o.shield=!1:--o.power<=0&&(e.splice(n,1),r.players[ne(a)].discard.push(o.card),i.push({type:`removed`,player:ne(a),card:o.card,lane:t.lane}))}}o.lanes[t.lane].push({card:e,power:N[e].power,shield:P(e)===`shield`||P(e)===`royal`,moved:!1})}else if(o.discard.push(e),o.lanes.flat().filter(e=>P(e.card)===`magic`).forEach(e=>e.power++),e===`cake`)for(let e of t.targets)r.players[e.player].lanes[e.lane][e.index].power++;else{let n=t.target,a=r.players[n.player].lanes[n.lane][n.index];e===`apple`&&(a.power+=2),e===`mirror`&&(a.power+=N[a.card].power),e===`snowflake`&&(a.shield?a.shield=!1:(a.power-=2,a.power<=0&&(r.players[n.player].lanes[n.lane].splice(n.index,1),r.players[n.player].discard.push(a.card),i.push({type:`removed`,player:n.player,card:a.card,lane:n.lane}))))}}return{state:r,events:i}}function ye(e,t){let n=ue(e,e.currentPlayer);if(!n.length)return null;let r=n.filter(e=>e.type===`play`),i=n.find(t=>{if(t.type!==`move`)return!1;let n=e.players[t.player],r=e.players[ne(t.player)],i=(e,t)=>e.lanes[t].reduce((e,t)=>e+t.power,0),a=n.lanes[t.fromLane][t.index].power,o=(e,t)=>+(e>t);return o(i(n,t.toLane)+a,i(r,t.toLane))+o(i(n,t.fromLane)-a,i(r,t.fromLane))>o(i(n,t.toLane),i(r,t.toLane))+o(i(n,t.fromLane),i(r,t.fromLane))});if(e.currentPlayer===`mimi`&&e.opponent===`piko`&&i)return i;if(!r.length)return i??n.find(e=>e.type===`end`)??null;let a=t=>{if(t.type!==`play`)return-999;let n=e.players[t.player].hand[t.cardIndex],r=t.lane,i=e.players[t.player].lanes[r].reduce((e,t)=>e+t.power,0),a=e.players[ne(t.player)].lanes[r].reduce((e,t)=>e+t.power,0);return(n===`cake`?4:n===`snowflake`||n===`apple`?2:n===`mirror`?N[e.players[t.player].lanes[t.target.lane][t.target.index].card].power:N[n].power)*4-N[n].cost+([`boost`,`boost2`,`royal`].includes(P(n))?e.players[t.player].lanes[r].length*(P(n)===`boost2`?6:3):0)+(P(n)===`weaken`?e.players[ne(t.player)].lanes[r].length*3:0)+(t.player===`mimi`&&e.opponent===`yuki`&&P(n)===`weaken`?e.players[ne(t.player)].lanes[r].length*3:0)+(t.player===`mimi`&&e.opponent===`nori`&&[`boost`,`boost2`,`royal`].includes(P(n))?e.players[t.player].lanes[r].length*3:0)+(t.player===`mimi`&&e.opponent===`aura`&&N[n].power===void 0?3:0)+(t.player===`mimi`&&e.opponent===`luna`&&[`boost`,`boost2`,`royal`,`weaken`,`magic`,`grow`,`shield`].includes(P(n))?2:0)+(t.player===`mimi`&&e.opponent===`iskierka`&&P(n)===`grow`?3:0)+(t.player===`mimi`&&e.opponent===`aura`&&P(n)===`magic`?3:0)+(i<=a?3:0)+(n===`snowflake`&&t.target&&e.players[t.target.player].lanes[t.target.lane][t.target.index].shield?-5:0)},o=r;if(e.currentPlayer===`mimi`&&e.opponent===`bubu`){let t=e.players.mimi.lanes.map((e,t)=>({index:t,count:e.length,power:e.reduce((e,t)=>e+t.power,0)})).filter(({count:e})=>e<3);t.sort((e,t)=>t.count-e.count||t.power-e.power||e.index-t.index);let n=t[0];n&&n.count>0&&(o=r.filter(t=>t.type!==`play`||N[e.players.mimi.hand[t.cardIndex]].power===void 0||t.lane===n.index))}let s=Math.max(...o.map(a)),c=o.filter(e=>a(e)===s);return c[(t>>>0)%c.length]}function be(e,t){if(!e||typeof e!=`object`)return!1;let n=e,r=e=>Array.isArray(e)&&e.every(e=>typeof e==`string`&&Object.hasOwn(N,e));return!r(n.deck)||!r(n.hand)||n.hand.length>7||!r(n.discard)||!Array.isArray(n.lanes)||n.lanes.length!==t?!1:n.lanes.every(e=>Array.isArray(e)&&e.length<=3&&e.every(e=>e&&typeof e==`object`&&typeof e.card==`string`&&Object.hasOwn(N,e.card)&&N[e.card].power!==void 0&&Number.isSafeInteger(e.power)&&e.power>0&&typeof e.shield==`boolean`&&typeof e.moved==`boolean`))}function H(e,t){if(!e||typeof e!=`object`)return!1;let n=e;return be(n.emi,t)&&be(n.mimi,t)}function U(e){if(!e||typeof e!=`object`)return null;let t=e;if(t.version!==1||![`duel`,`tiebreak`,`finished`].includes(t.phase)||!L.includes(t.currentPlayer)||!L.includes(t.initiative)||!Number.isInteger(t.round)||t.round<1||t.round>9||!Number.isInteger(t.energy)||t.energy<0||t.energy>10||!Number.isInteger(t.rng)||t.rng<0||t.rng>0xffffffff||![0,1,2].includes(t.turnsThisRound)||typeof t.tutorial!=`boolean`||t.duelId!==void 0&&(typeof t.duelId!=`string`||!t.duelId)||t.opponent!==void 0&&!M.includes(t.opponent)||t.mana!==void 0&&(!t.mana||typeof t.mana!=`object`||!L.every(e=>{let n=t.mana?.[e];return n&&Number.isInteger(n.amount)&&Number.isInteger(n.max)&&n.max>=2&&n.max<=10&&n.amount>=0&&n.amount<=n.max}))||!t.scores||!L.every(e=>Number.isSafeInteger(t.scores[e])&&t.scores[e]>=0)||!(t.winner===null||t.winner===`shared`||L.includes(t.winner))||t.phase===`finished`!=(t.winner!==null))return null;let n=t.phase===`tiebreak`?1:t.phase===`finished`?t.players?.emi?.lanes?.length:3;return![1,3].includes(n)||!H(t.players,n)||!Array.isArray(t.history)||t.history.length>100||!t.history.every(e=>e&&typeof e==`object`&&Number.isInteger(e.energy)&&e.energy>=0&&e.energy<=10&&H(e.players,n))?null:R(t)}var W=[...new Set(te)],xe=[`cupcake`,`kitten`,`butterfly`],Se=[...M],Ce=[...xe,...Object.keys(j).filter(e=>!Se.includes(e))];function we(){return{version:1,owned:[...W],golden:[],newCards:[],defeated:[],fragment:0,settled:[],pending:[]}}var Te=[`bubu`,`piko`,`yuki`],Ee=[`nori`,`aura`,`iskierka`];function et(e){return e.defeated.filter(e=>[...Te,...Ee].includes(e)).length}function tt(e,t){return t===`mimi`?0:Te.includes(t)?+!e.defeated.includes(`mimi`):Ee.includes(t)?Math.max(0,2-e.defeated.filter(e=>Te.includes(e)).length):Math.max(0,4-et(e))}function nt(e,t){return tt(e,t)===0}function rt(e){return xe.includes(e)?`mimi`:Object.hasOwn(j,e)?j[e].source:null}function it(e,t){let n=[...e],r=t>>>0;for(let e=n.length-1;e>0;e--){r=Math.imul(r,1664525)+0x3c6ef35f>>>0;let t=r%(e+1);[n[e],n[t]]=[n[t],n[e]]}return n}function at(e){if(!e.pending.length||e.pending[0].cards?.length)return e;let t=e.pending[0],n=Ce.filter(t=>!e.owned.includes(t)),r,i=!1;if(n.length){let e=it(n.filter(e=>rt(e)===t.opponent),t.seed).slice(0,2);r=[...e,...it(n.filter(t=>!e.includes(t)),t.seed^0x9e3779b9)].slice(0,3)}else i=!0,r=it(e.owned.filter(t=>!e.golden.includes(t)),t.seed).slice(0,3);if(!r.length)return at({...e,pending:e.pending.slice(1)});if(r.length===1){let t=r[0];return at({...e,...i?{golden:[...e.golden,t],newCards:[...new Set([...e.newCards,t])]}:{owned:[...e.owned,t],newCards:[...e.newCards,t]},pending:e.pending.slice(1)})}return{...e,pending:[{...t,cards:r,gold:i},...e.pending.slice(1)]}}function ot(e){if(!e||typeof e!=`object`||e.version!==1)return we();let t=e,n=e=>Array.isArray(e)?[...new Set(e.filter(e=>typeof e==`string`&&Object.hasOwn(N,e)))]:[],r=[...new Set([...W,...n(t.owned)])],i=Array.isArray(t.pending)?t.pending.filter(e=>e&&typeof e.id==`string`).map(e=>({id:e.id,opponent:M.includes(e.opponent)?e.opponent:null,seed:Number.isInteger(e.seed)?e.seed>>>0:1,...n(e.cards).length?{cards:n(e.cards)}:{},...e.gold===!0?{gold:!0}:{},...e.signature===!0?{signature:!0}:{}})):[];return at({version:1,owned:r,golden:n(t.golden).filter(e=>r.includes(e)),newCards:n(t.newCards).filter(e=>r.includes(e)),defeated:Array.isArray(t.defeated)?[...new Set(t.defeated.filter(e=>M.includes(e)))]:[],fragment:Number.isSafeInteger(t.fragment)&&t.fragment>=0?Math.min(t.fragment,1):0,settled:Array.isArray(t.settled)?[...new Set(t.settled.filter(e=>typeof e==`string`))]:[],pending:i})}function st(e,t){if(t.tutorial||t.phase!==`finished`||!t.duelId||e.settled.includes(t.duelId))return e;let n=structuredClone(e),r=t.opponent??`mimi`;if(n.settled.push(t.duelId),t.winner===`emi`){let e=!n.defeated.includes(r);e&&(n.defeated.push(r),n.owned.includes(r)||(n.owned.push(r),n.newCards.push(r))),n.pending.push({id:t.duelId,opponent:r,seed:t.rng,signature:e})}else t.winner===`shared`?n.pending.push({id:t.duelId,opponent:null,seed:t.rng}):t.winner===`mimi`&&(n.fragment++,n.fragment>=2&&(n.fragment-=2,n.pending.push({id:t.duelId,opponent:null,seed:t.rng})));return at(n)}function ct(e,t,n){let r=e.pending[0];return!r||r.id!==t||!r.cards?.includes(n)||(r.gold?!e.owned.includes(n)||e.golden.includes(n):e.owned.includes(n))?e:at({...e,...r.gold?{golden:[...e.golden,n],newCards:[...new Set([...e.newCards,n])]}:{owned:[...e.owned,n],newCards:[...e.newCards,n]},pending:e.pending.slice(1)})}var lt=[`mimi`,`cupcake`,`kitten`,`butterfly`];function ut(e,t){return Object.hasOwn(j,e)||lt.includes(e)?`${t}dreambound/${e}.webp`:null}function dt(e,t){return`${t}dreambound/${e}-portrait.webp`}function ft(e){return`200% ${1254/(e<2?558:696)*100}%`}var pt={welcome:`Cześć! Tu Mimi. Zagramy razem?`,portraits:`Na dole jesteś ty, Emi. A u góry, po drugiej stronie stołu, jestem ja!`,sources:`Między nami są trzy magiczne miejsca. Nazywamy je źródłami.`,moonIntro:`Po lewej błyszczy Księżyc.`,starIntro:`W środku czeka Gwiazda.`,sunIntro:`A po prawej świeci Słońce.`,goal:`Wyślij przyjaciół do źródeł. Przy liczeniu punktów wygrywa tam ten, kto ma więcej mocy.`,roundsIntro:`Mamy dziewięć rund. Liczymy punkty po trzeciej, szóstej i dziewiątej. Kto zbierze więcej punktów, wygrywa!`,mana:`Widzisz te dwa niebieskie kryształki? To twoja mana. Płacisz nią za karty.`,bee:`Dotknij Pszczoły.`,cost:`Niebieska jedynka to koszt Pszczoły. Zapłacisz jeden kryształek many.`,place:`Połóż Pszczołę na swoim Księżycu.`,spent:`Jeden kryształek zgasł. Został ci jeszcze jeden! A Pszczoła ma jeden punkt mocy.`,apple:`Wybierz Jabłko i dotknij Pszczoły. Jabłko doda jej dwa punkty mocy.`,power:`Jeden plus dwa to trzy! Tyle mocy ma teraz Pszczoła. Mana się skończyła. Zakończ turę.`,mimi:`Teraz moja tura. Zobacz, gdzie położę kartę.`,round2:`Każda z nas ma jedną turę w rundzie.`,refill:`Druga runda! Twoja mana znów jest pełna. Masz już trzy kryształki.`,draw:`Na początku tury dobierasz kartę, jeśli masz na nią miejsce. Spójrz na Smoka!`,growth:`Co rundę limit many rośnie o jeden, aż do dziesięciu. Niewydana mana nie przechodzi dalej.`,rabbit:`Wybierz Królika i połóż go obok Pszczoły na Księżycu.`,sum:`Dodajemy moc przyjaciół na Księżycu. Trzy plus trzy to sześć! Zakończ turę.`,round3:`Trzecia runda! Ty zaczynasz. Po tej rundzie policzymy pierwsze punkty.`,dragon:`Wybierz Smoka i połóż go na Gwieździe. Potem zakończ turę.`,scoring:`Porównajmy moc przy każdym źródle. Większa moc daje punkt. Przy remisie nikt go nie dostaje.`,later:`Przyjaciele zostają na stole. Teraz ty wybierasz karty i miejsca!`,scoreEmi:`Masz tu więcej mocy. Punkt dla ciebie!`,scoreMimi:`Mam tu więcej mocy. Ten punkt wędruje do mnie!`,scoreNone:`Tyle samo mocy! Tu żadna z nas nie dostaje punktu.`,plan:`Zanim zagrasz, sprawdź, na które karty wystarczy ci many.`,full:`Przy każdym źródle masz trzy miejsca dla swoich przyjaciół.`,move:`Żaba może raz w turze przeskoczyć na wolne miejsce obok.`,retreat:`Możesz wycofać przyjaciela ze stołu. Zwolni miejsce, ale nie wróci do ręki.`,secondScore:`Po szóstej rundzie znowu liczymy punkty. Po jednym za każde wygrane źródło.`,prepare:`Za chwilę finał! Sprawdź, gdzie przyda się więcej mocy.`,final:`Dziewiąta runda! Teraz każde wygrane źródło daje aż dwa punkty!`,tie:`Mamy tyle samo punktów! Zagramy jeszcze jedną rundę, tylko na Księżycu.`,tieRules:`Obie mamy te same karty i pięć kryształków many. Większa moc wygrywa!`,shared:`Znowu remis! Wygrałyśmy razem!`,win:`Brawo! Wygrywasz pojedynek!`,loss:`Tym razem wygrałam ja. Dziękuję za wspólną grę!`},mt={mimi:`Mimi. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródle.`,cupcake:`Babeczka. Kosztuje jeden kryształek many i ma dwa punkty mocy.`,kitten:`Kotek. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.`,butterfly:`Motyl. Kosztuje trzy kryształki many i ma cztery punkty mocy.`,macaron:`Makaronik. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.`,bubu:`Bubu. Kosztuje cztery kryształki many i ma pięć punktów mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródle.`,honeybee:`Miodowa Pszczoła. Kosztuje jeden kryształek many i ma dwa punkty mocy.`,beehive:`Ul. Kosztuje trzy kryształki many i ma cztery punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.`,acorn:`Żołądź. Kosztuje dwa kryształki many i ma trzy punkty mocy.`,honeycake:`Miodowy Tort. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródle.`,piko:`Piko. Kosztuje trzy kryształki many i ma trzy punkty mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.`,cloud:`Chmurka. Kosztuje jeden kryształek many i ma jeden punkt mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.`,swallow:`Jaskółka. Kosztuje dwa kryształki many i ma dwa punkty mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.`,kite:`Latawiec. Kosztuje trzy kryształki many i ma cztery punkty mocy.`,breeze:`Wietrzyk. Kosztuje dwa kryształki many i ma trzy punkty mocy.`,yuki:`Yuki. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy wchodzi, odbiera po jednym punkcie mocy każdemu wrogiemu stworzeniu na tym źródle. Tarcza zatrzymuje osłabienie.`,icefox:`Lodowy Lis. Kosztuje trzy kryształki many i ma dwa punkty mocy. Kiedy wchodzi, odbiera po jednym punkcie mocy każdemu wrogiemu stworzeniu na tym źródle. Tarcza zatrzymuje osłabienie.`,penguin:`Pingwin. Kosztuje dwa kryształki many i ma trzy punkty mocy.`,icicle:`Sopel. Kosztuje jeden kryształek many i ma dwa punkty mocy.`,aurora:`Zorza. Kosztuje cztery kryształki many i ma pięć punktów mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.`,nori:`Nori. Kosztuje cztery kryształki many i ma trzy punkty mocy. Kiedy wchodzi, daje po dwa punkty mocy każdemu innemu twojemu stworzeniu na tym źródle.`,dolphin:`Delfin. Kosztuje dwa kryształki many i ma dwa punkty mocy. Raz na turę może przeskoczyć do sąsiedniego źródła, jeśli jest tam wolne miejsce.`,pearl:`Perła. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.`,seahorse:`Konik Morski. Kosztuje jeden kryształek many i ma dwa punkty mocy.`,coral:`Koral. Kosztuje cztery kryształki many i ma pięć punktów mocy. Kiedy wchodzi, daje po jednym punkcie mocy każdemu innemu twojemu stworzeniu na tym źródle.`,aura:`Aura. Kosztuje trzy kryształki many i ma trzy punkty mocy. Kiedy zagrasz swoje zaklęcie, zyskuje jeden punkt mocy.`,owl:`Sowa. Kosztuje dwa kryształki many i ma dwa punkty mocy. Tarcza zatrzymuje pierwsze osłabienie, a potem znika.`,book:`Księga. Kosztuje jeden kryształek many i ma dwa punkty mocy.`,comet:`Kometa. Kosztuje trzy kryształki many i ma cztery punkty mocy.`,starlight:`Blask Gwiazd. Kosztuje dwa kryształki many i ma dwa punkty mocy. Kiedy zagrasz swoje zaklęcie, zyskuje jeden punkt mocy.`,iskierka:`Iskierka. Kosztuje trzy kryształki many i ma trzy punkty mocy. Po każdym punktowaniu zyskuje jeden punkt mocy.`,ember:`Żar. Kosztuje jeden kryształek many i ma jeden punkt mocy. Po każdym punktowaniu zyskuje jeden punkt mocy.`,hatchling:`Smoczek. Kosztuje dwa kryształki many i ma dwa punkty mocy. Po każdym punktowaniu zyskuje jeden punkt mocy.`,volcano:`Wulkan. Kosztuje cztery kryształki many i ma sześć punktów mocy.`,flame:`Płomień. Kosztuje dwa kryształki many i ma trzy punkty mocy.`,luna:`Luna. Kosztuje cztery kryształki many i ma cztery punkty mocy. Kiedy wchodzi, daje po jednym punkcie mocy innym sprzymierzeńcom na tym źródle. Tarcza zatrzymuje pierwsze osłabienie.`,snowflake:`Śnieżynka. Kosztuje dwa kryształki many. Odbiera dwa punkty mocy jednemu wrogiemu stworzeniu. Jeśli moc spadnie do zera, stworzenie znika. Tarcza zatrzymuje zaklęcie.`,moon:`Księżyc. To jedno z trzech źródeł. Możesz tu położyć swoje stworzenie, jeśli jest wolne miejsce.`,bee:`Pszczoła. Kosztuje jeden kryształek many. Ma jeden punkt mocy.`,chicken:`Kurczak. Kosztuje jeden kryształek i ma jeden punkt mocy. Po każdym liczeniu punktów jego moc rośnie o jeden.`,rabbit:`Królik. Kosztuje dwa kryształki many i ma trzy punkty mocy.`,frog:`Żaba. Dwa kryształki, dwa punkty mocy. Raz na turę może skoczyć na wolne miejsce przy sąsiednim źródle.`,dragon:`Smok. Kosztuje dwa kryształki. Ma dwa punkty mocy. Przy pięciu i dziesięciu punktach mocy zmienia wygląd.`,panda:`Panda. Trzy kryształki, cztery punkty mocy. Jej tarcza zatrzymuje pierwszą Śnieżynkę.`,fox:`Lis. Trzy kryształki, dwa punkty mocy. Gdy wchodzi, dodaje po jednym punkcie mocy twoim pozostałym przyjaciołom przy tym źródle.`,bear:`Niedźwiedź. Kosztuje cztery kryształki many i ma aż sześć punktów mocy!`,apple:`Jabłko. Za jeden kryształek many dodaje dwa punkty mocy twojemu przyjacielowi.`,cake:`Tort. Kosztuje dwa kryształki. Rozdaj cztery punkty mocy. Możesz kilka razy dotknąć tego samego przyjaciela.`,mirror:`Lustro. Kosztuje trzy kryształki. Dodaje przyjacielowi tyle mocy, ile miał na początku.`,star:`Gwiazda. Po każdej stronie mogą tu stać trzy stworzenia. Dodaj ich moc.`,sun:`Słońce. Wyższa suma mocy wygrywa. Przy remisie nikt nie dostaje punktu.`,rounds:`Mecz trwa dziewięć rund. Po trzeciej i szóstej zdobywasz po punkcie za każde wygrane źródło. Po dziewiątej po dwa!`,...Object.fromEntries(Object.entries(pt).map(([e,t])=>[`lesson-`+e,t]))},ht=new Audio,gt=!1,_t=null,vt=0;function yt(){document.querySelectorAll(`[data-listen]`).forEach(e=>{e.setAttribute(`aria-pressed`,String(e.dataset.listen===_t))})}function bt(e){return _t===e}function xt(){return gt}function St(e){gt=e,e&&Ct()}function Ct(){vt++,_t=null,ht.onended=ht.onerror=null,ht.pause(),ht.removeAttribute(`src`),ht.load(),yt()}function wt(e){Object.hasOwn(N,e)&&_t===e?Ct():Tt(e)}function Tt(...e){if(Ct(),gt)return;let t=e.filter(e=>Object.hasOwn(mt,e)),n=vt;function r(){if(n!==vt)return;let e=t.shift();if(!e||gt){_t=null,ht.onended=ht.onerror=null,yt();return}_t=e,yt();let i=!1,a=()=>{i||(i=!0,r())};ht.onended=ht.onerror=a,ht.src=`/emi-math/dreambound/pl/`+e+`.mp3`,ht.play().catch(a)}r()}function Et(){return`<span class="db-listen__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 10v4h4l5 4V6l-5 4H4Z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>`}function en(e,t,n=``){return`<button type="button" class="db-listen db-listen--icon" data-listen="${e}" aria-pressed="${bt(e)}" ${xt()?`disabled`:``} aria-label="${t}" ${n}>${Et()}</button>`}function tn(e,t=`Posłuchaj`){return`<button type="button" class="db-listen" data-listen="${e}" aria-pressed="${bt(e)}" ${xt()?`disabled`:``} aria-label="${t}">${Et()}<span class="db-listen__label">${t}</span></button>`}function nn(){return`<button type="button" class="db-listen-mute" data-toggle-mute aria-pressed="${xt()}">${xt()?`Włącz dźwięk`:`Wycisz dźwięk`}</button>`}var rn=e=>Object.hasOwn(N,e),an={...Object.fromEntries(Object.entries(j).map(([e,t])=>[e,ee[t.ability]])),bee:`Proste stworzenie bez dodatkowej umiejętności.`,chicken:`Po każdym punktowaniu zyskuje 1 mocy.`,rabbit:`Silne stworzenie bez dodatkowej umiejętności.`,frog:`Raz w swojej turze może przeskoczyć do sąsiedniego źródła z wolnym miejscem.`,dragon:`Jego wygląd zmienia się przy 5 i 10 mocy.`,panda:`Tarcza zatrzymuje pierwszą Śnieżynkę, a potem znika.`,fox:`Przy wejściu daje +1 mocy każdemu innemu twojemu stworzeniu na tym źródle.`,bear:`Bardzo silne stworzenie bez dodatkowej umiejętności.`,apple:`Daje +2 mocy jednemu twojemu stworzeniu.`,snowflake:`Odbiera 2 mocy stworzeniu Mimi. Przy 0 mocy stworzenie znika; tarcza Pandy zatrzymuje zaklęcie.`,cake:`Rozdziel 4 punkty mocy między swoje stworzenia, dotykając ich cztery razy.`,mirror:`Dodaje twojemu stworzeniu jego bazową moc, podaną na karcie.`,mimi:`Przy wejściu daje +1 mocy każdemu innemu twojemu stworzeniu na tym źródle.`,cupcake:`Słodki przyjaciel bez dodatkowej umiejętności.`,kitten:`Tarcza zatrzymuje pierwszą Śnieżynkę, a potem znika.`,butterfly:`Lekki przyjaciel bez dodatkowej umiejętności.`};function on(e){if(!e.tutorial||e.phase!==`duel`||e.round!==1||e.currentPlayer!==`emi`)return null;let t=e.players.emi,n=ue(e,`emi`),r=e=>n.some(n=>n.type===`play`&&t.hand[n.cardIndex]===e);return t.lanes.flat().length===0&&!t.discard.includes(`bee`)&&r(`bee`)?`bee`:t.lanes.flat().some(e=>e.card===`bee`)&&r(`apple`)?`apple`:null}function sn(e,t){if(e.phase===`finished`)return`Pojedynek dobiegł końca. Otwórz wynik lub zagraj ponownie!`;if(e.currentPlayer===`mimi`)return`Teraz ruch Mimi. Obserwuj, jak zmienia się moc na źródłach.`;if(t!==null){let n=e.players.emi.hand[t];return n?N[n].cost>e.energy?`Ta karta kosztuje więcej many, niż masz teraz. Wybierz inną lub zakończ turę.`:ue(e,`emi`).some(e=>e.type===`play`&&e.cardIndex===t)?n===`cake`?`Dotknij swoich stworzeń cztery razy, by rozdzielić moc Tortu.`:`Dotknij podświetlonego miejsca albo przeciągnij na nie kartę.`:`Nie ma teraz dostępnego celu dla tej karty. Wybierz inną lub zakończ turę.`:`Wybierz kartę z ręki.`}if(!ue(e,`emi`).some(e=>e.type===`play`))return`Nie możesz teraz zagrać żadnej karty. Naciśnij „Zakończ turę”.`;if(e.phase===`tiebreak`)return`Dogrywka: zdobądź większą moc na Księżycu, a potem zakończ turę.`;let n=on(e);return n===`bee`?`Gramy 9 rund. Wygrywa osoba z większą liczbą punktów ze źródeł. Na początku tury dostajesz 2 punkty many. Wybierz Pszczołę i połóż ją na swoim Księżycu: kosztuje 1 manę.`:n===`apple`?`Świetnie! Wybierz Jabłko i dotknij swojego stworzenia, aby dać mu +2 mocy.`:e.tutorial&&[``,`Kiedy skończysz, naciśnij „Zakończ turę”. Niewykorzystana mana nie przechodzi dalej.`,`Na początku drugiej rundy dostajesz 3 punkty many i dobierasz kartę. Wybierz dostępną kartę i spróbuj zdobyć przewagę na źródle.`,`Po tej rundzie porównamy moc na każdym źródle. Wyższa moc daje 1 punkt, remis nie daje punktów.`,`Punkty zostały z nami, a stworzenia zostają na planszy. Wzmacniaj źródła przed kolejnym liczeniem.`,`Na każdym źródle mieszczą się trzy stworzenia. Żaba może raz na turę przeskoczyć do sąsiedniego źródła.`,`Po tej rundzie znów liczymy źródła: po 1 punkcie za każde wygrane, nic za remis.`,`Dotknij wybranej karty ponownie, by poznać jej umiejętność.`,`Przygotuj się na finał: po rundzie 9 każde wygrane źródło da aż 2 punkty.`,`Ostatnia runda! Porównaj moc na każdym źródle. Remis źródła nie daje punktów.`][e.round]||`Wybierz kartę i podświetlone miejsce, a potem zakończ turę.`}var cn=`modulepreload`,ln=function(e){return`/emi-math/`+e},un={},dn={},fn=function(e){return e.pathname.endsWith(`.css`)},pn=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},mn=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=ln(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=fn(i);return pn(un,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?dn[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:cn,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete dn[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(dn[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},hn=null;function gn(e,t,n,r){if(hn?.(),![`bee`,`chicken`,`rabbit`,`frog`,`dragon`,`panda`,`fox`,`bear`].includes(t)||typeof window>`u`||window.matchMedia(`(prefers-reduced-motion: reduce)`).matches)return()=>{};let i=!1,a=0,o=()=>{},s=()=>{i||(i=!0,cancelAnimationFrame(a),o(),hn===s&&(hn=null))};return hn=s,mn(()=>Promise.resolve().then(()=>T1).then(c=>{if(i||!e.isConnected||!n.isConnected)return;let l=n.getBoundingClientRect();if(!l.width||!l.height)return;let u;try{u=new c.WebGLRenderer({alpha:!0,antialias:!0})}catch{s();return}let d=u.domElement,f=Math.max(100,Math.min(220,l.width*1.8));u.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),u.setSize(f,f),u.setClearColor(0,0),Object.assign(d.style,{position:`fixed`,left:`${l.left+l.width/2-f/2}px`,top:`${l.top+l.height/2-f/2}px`,width:`${f}px`,height:`${f}px`,zIndex:`10000`,pointerEvents:`none`}),e.appendChild(d);let p=new c.Scene,m=new c.PerspectiveCamera(32,1,.1,50);m.position.set(0,2.4,8),m.lookAt(0,1,0),p.add(new c.HemisphereLight(0xfff8e9,9799846,2));let h=new c.DirectionalLight(0xffffff,2.4);h.position.set(-3,5,6),p.add(h);let g=new c.Group;p.add(g);let _=[],v=[],y=(e,t=0)=>{let n=new c.MeshStandardMaterial({color:e,roughness:.48,metalness:t});return _.push(n),n},b=y(0xfff0cf),x=y(0xfffcf4),S=y(0xe4ac49,.25),C=y(4470598),w=y(0xe9a7a4),T=y(5523290),E=y(0xa6c977),D=y(0xe6a45e),O=y(9616592),k=t===`frog`?E:t===`fox`?D:t===`dragon`?O:t===`bear`?S:b;function A(e,t,n,r,i,a,o){let s=new c.SphereGeometry(1,20,14);v.push(s);let l=new c.Mesh(s,o);return l.position.set(e,t,n),l.scale.set(r,i,a),g.add(l),l}if(A(0,.66,0,.53,.58,.38,k),A(0,1.35,.04,.48,.43,.38,k),A(-.17,1.39,.38,.045,.055,.025,C),A(.17,1.39,.38,.045,.055,.025,C),A(0,1.23,.4,.06,.04,.025,w),A(-.38,.22,.11,.21,.13,.2,k),A(.38,.22,.11,.21,.13,.2,k),t===`rabbit`&&(A(-.24,1.86,0,.12,.43,.1,b),A(.24,1.86,0,.12,.43,.1,b),A(-.24,1.88,.085,.055,.28,.025,w),A(.24,1.88,.085,.055,.28,.025,w)),t===`bear`||t===`panda`){for(let e of[-.38,.38])A(e,1.7,0,.19,.2,.13,t===`panda`?T:S);if(t===`panda`)for(let e of[-.17,.17])A(e,1.39,.36,.13,.15,.035,T),A(e,1.39,.405,.045,.055,.025,x),A(e,1.39,.43,.023,.03,.015,C)}if(t===`fox`){for(let e of[-.34,.34]){let t=A(e,1.72,0,.16,.28,.1,D);t.rotation.z=e<0?-.3:.3}A(.55,.48,-.25,.36,.22,.2,D),A(.8,.52,-.25,.15,.14,.15,x)}if(t===`frog`)for(let e of[-.3,.3])A(e,1.68,0,.17,.17,.16,E),A(e,1.7,.14,.05,.06,.025,C);if(t===`chicken`){for(let e of[-.1,0,.1])A(e,1.79,0,.08,.15,.08,w);A(0,1.2,.43,.11,.07,.08,S)}if(t===`bee`){A(0,.65,.38,.5,.12,.04,S);for(let e of[-.5,.5]){let t=A(e,.95,-.13,.3,.2,.08,x);t.rotation.z=e}}if(t===`dragon`){for(let e of[-.45,.45]){let t=A(e,.98,-.25,.3,.38,.07,O);t.rotation.z=e}for(let e of[-.22,.22])A(e,1.75,0,.09,.19,.08,S)}let j=new c.TorusGeometry(.74,.035,8,48);v.push(j);let ee=new c.Mesh(j,S);ee.rotation.x=Math.PI/2,ee.position.y=.1,p.add(ee),o=()=>{d.remove(),v.forEach(e=>e.dispose()),_.forEach(e=>e.dispose()),u.dispose(),u.forceContextLoss()};let M=performance.now(),N=e=>{if(i||!n.isConnected){s();return}let t=Math.min(1,(e-M)/1050);g.position.y=Math.sin(Math.PI*Math.min(1,t*1.35))*.7,g.rotation.y=Math.sin(t*Math.PI*2)*.2;let o=1+Math.min(Math.max(r,0),10)*.008;g.scale.setScalar(o),d.style.opacity=String(t>.72?(1-t)/.28:Math.min(1,t*8)),u.render(p,m),t<1?a=requestAnimationFrame(N):s()};a=requestAnimationFrame(N)}),void 0).catch(()=>s()),s}var _n=e=>e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),vn=e=>e.phase===`tiebreak`?`DOGRYWKA`:e.phase===`finished`?`WYNIK MECZU`:e.tutorial?`PRÓBA ĆWICZEBNA`:`POJEDYNEK`,yn=e=>e.opponent&&e.opponent!==`mimi`?j[e.opponent].name:`Mimi`;function bn(e){let t=e.phase===`finished`?`Pojedynek zakończony`:e.currentPlayer===`emi`?`Ruch Emi`:`Ruch ${yn(e)}`,n=Array.from({length:9},(t,n)=>{let r=n+1,i=e.phase===`finished`||e.phase===`tiebreak`||e.round>r,a=e.phase===`duel`&&e.round===r,o=[3,6,9].includes(r);return`<span data-score-round="${r}" class="db-scoremark ${i?`reached`:``} ${a?`current`:``} ${o?`scoring`:``}" ${o?`title="Punktowanie po rundzie ${r}"`:``}><b>${r}</b>${o?`<small>+${r===9?2:1}</small>`:``}</span>`}).join(``);return`<section class="db-roundhud" aria-label="Postęp pojedynku"><div class="db-turnbadge"><span class="db-turnglyph">${e.currentPlayer===`emi`?`✦`:`☾`}</span><span><small>TERAZ</small><b>${t}</b></span></div><div class="db-scoretimeline"><div class="db-timeline-heading"><div class="db-timeline-title">Droga do punktów</div>${en(`rounds`,`Słuchaj o rundach`,`data-listen-rounds`)}</div><div class="db-timelinerail">${n}</div></div><div class="db-hudscore"><span><small>EMI</small><b>${e.scores.emi}</b></span><i>—</i><span><small>${_n(yn(e).toUpperCase())}</small><b>${e.scores.mimi}</b></span></div></section>`}function xn(e,t,n){let{amount:r,max:i,next:a}=pe(e,t),o=n===void 0?0:Math.min(n,r),s=Array.from({length:i},(e,t)=>`<i class="db-crystal ${t<r?`lit`:``} ${t>=r-o&&t<r?`selected-cost`:``}"${t>=r-o&&t<r?` style="outline:2px solid #ffd66b;outline-offset:2px"`:``} aria-hidden="true"></i>`).join(``),c=e.phase===`duel`&&(e.round<9||e.currentPlayer!==t&&e.turnsThisRound===0)?`Następna tura: ${a} many`:``,l=[n===void 0?e.phase===`tiebreak`?`Dogrywka • 5`:e.phase===`finished`?`Pojedynek zakończony`:e.currentPlayer===t?`Teraz`:``:n>r?`Wybrana karta: ${n} many · brakuje ${n-r}`:`Wybrana karta: −${n} · zostanie ${r-n} many`,c].filter(Boolean).join(` · `);return`<div class="db-side-mana ${t}" data-testid="${t===`emi`?`energy`:`mimi-energy`}" aria-label="Mana ${t===`emi`?`Emi`:_n(yn(e))}: ${r} z ${i}"><div class="db-mana-copy"><b>Mana ${t===`emi`?`Emi`:_n(yn(e))}</b><strong>${r}<i>/</i>${i}</strong></div><span class="db-crystals" aria-hidden="true">${s}</span><small>${l}</small></div>`}var Sn=[{id:`welcome`,selector:`[data-testid="round"]`},{id:`portraits`,selector:`.db-player .db-identity`},{id:`sources`,selector:`[data-testid="track-emi"]`},{id:`moonIntro`,selector:`[data-testid="lane-emi-0"]`},{id:`starIntro`,selector:`[data-testid="lane-emi-1"]`},{id:`sunIntro`,selector:`[data-testid="lane-emi-2"]`},{id:`goal`,selector:`[data-testid="score-emi"]`},{id:`roundsIntro`,selector:`.db-scoretimeline`},{id:`mana`,selector:`[data-testid="energy"]`},{id:`bee`,wait:`card`,card:`bee`},{id:`cost`},{id:`place`,wait:`slot`,lane:0,index:0},{id:`spent`,selector:`[data-testid="energy"]`},{id:`apple`,wait:`card`,card:`apple`},{id:`apple`,wait:`slot`,lane:0,index:0},{id:`power`,wait:`end`,selector:`[data-testid="end-turn"]`}],Cn=[{id:`refill`,selector:`[data-testid="energy"]`},{id:`draw`},{id:`growth`},{id:`rabbit`,wait:`card`,card:`rabbit`},{id:`rabbit`,wait:`slot`,lane:0,index:1},{id:`sum`,wait:`end`,selector:`[data-testid="end-turn"]`}],wn=[{id:`round3`,selector:`[data-testid="round"]`},{id:`dragon`,wait:`card`,card:`dragon`},{id:`dragon`,wait:`slot`,lane:1,index:0},{id:`dragon`,wait:`end`,selector:`[data-testid="end-turn"]`}];function Tn(e,t,n){let r=[...Sn],i=!1,a=``,o=new Set,s=()=>i?void 0:r[0];function c(){r.shift(),a=``,n()}function l(e){if(e.id===`cost`)return`[data-card="${t().players.emi.hand.indexOf(`bee`)}"] .db-cost`;if(e.id===`draw`)return`[data-card="${t().players.emi.hand.indexOf(`dragon`)}"]`;if(e.wait===`card`){let n=t().players.emi.hand.indexOf(e.card);return n<0?void 0:`[data-card="${n}"]`}return e.wait===`slot`?`[data-testid="slot-emi-${e.lane}-${e.index}"]`:e.selector}return{render:function(){e.querySelector(`.db-tutorial`)?.remove(),e.querySelectorAll(`.db-tutorial-focus`).forEach(e=>e.classList.remove(`db-tutorial-focus`));let o=s();if(!o)return;let u=l(o);u&&e.querySelector(u)?.classList.add(`db-tutorial-focus`);let d=document.createElement(`aside`);d.className=`db-tutorial`,d.setAttribute(`aria-live`,`polite`),d.innerHTML=`<span class="db-tutorial-hand" aria-hidden="true">☝</span><div><b>Trening · ${Math.min(t().round,9)} / 9</b><p></p><div class="db-tutorial-actions">${o.wait?``:`<button type="button" data-tutorial-next>Dalej</button>`}<button type="button" data-tutorial-replay aria-label="Powtórz wskazówkę">🔊 Powtórz</button><button type="button" data-tutorial-skip>Pomiń wskazówki</button></div></div>`,d.querySelector(`p`).textContent=pt[o.id]||``,d.querySelector(`[data-tutorial-next]`)?.addEventListener(`click`,c),d.querySelector(`[data-tutorial-replay]`)?.addEventListener(`click`,()=>wt(`lesson-`+o.id)),d.querySelector(`[data-tutorial-skip]`)?.addEventListener(`click`,()=>{i=!0,r=[],Ct(),n()}),e.append(d);let f=u?e.querySelector(u):null;if(f){let e=f.getBoundingClientRect(),t=d.getBoundingClientRect();e.left<t.right&&e.right>t.left&&e.top<t.bottom&&e.bottom>t.top&&(d.style.bottom=`auto`,d.style.top=`1rem`)}a!==o.id&&(a=o.id,wt(`lesson-`+o.id))},allows:function(e,n,r){let i=s();return!i||t().round>3?!0:i.wait===e?e===`card`?n===i.card:e!==`slot`||n===i.lane&&r===i.index:!1},performed:function(e){t().round>3?r=[]:s()?.wait===e&&r.shift()},transition:function(e,t,n){if(!(i||n.type===`undo`)){if(n.type===`end`&&e.currentPlayer===`emi`&&t.currentPlayer===`mimi`&&t.round<=3&&r.push({id:`mimi`}),t.round>3&&e.round!==t.round&&(r=[]),e.currentPlayer===`mimi`&&t.currentPlayer===`emi`&&t.phase===`duel`&&t.round===2&&!o.has(`round2`)&&(o.add(`round2`),r.push({id:`round2`},...Cn)),t.round===3&&t.currentPlayer===`emi`&&!o.has(`round3`)&&(o.add(`round3`),r.push(...wn)),t.round>=4&&t.round<=9&&e.round!==t.round){let e=[``,``,``,``,`plan`,`full`,`secondScore`,``,`prepare`,`final`][t.round];e&&!o.has(e)&&(o.add(e),r.push({id:e}))}if(t.round>3&&t.currentPlayer===`emi`&&t.phase===`duel`){let e=ue(t,`emi`);for(let[t,n]of[[`move`,`move`],[`retreat`,`retreat`]])!o.has(n)&&e.some(e=>e.type===t)&&(o.add(n),r.push({id:n}))}e.round===3&&t.round>3&&!o.has(`later`)&&(o.add(`later`),r.push({id:`later`}))}},syncUndo:function(e){if(i||e.round>3)return;let t=e.players.emi.lanes[0]||[];r=e.round===1?t.length===0?Sn.slice(Sn.findIndex(e=>e.id===`bee`)):t[0].power<3?Sn.slice(Sn.findIndex(e=>e.id===`apple`)):Sn.slice(Sn.findIndex(e=>e.id===`power`)):e.round===2?t.some(e=>e.card===`rabbit`)?Cn.slice(-1):Cn.slice(3):e.players.emi.lanes[1]?.some(e=>e.card===`dragon`)?wn.slice(-1):wn.slice(1),a=``},aiAction:function(e){let t=ue(e,`mimi`);return e.round>3||e.phase!==`duel`?null:e.history.length?t.find(e=>e.type===`end`)||null:t.find(t=>t.type===`play`&&N[e.players.mimi.hand[t.cardIndex]].power!==void 0&&t.lane===(e.round-1)%3)||t.find(e=>e.type===`end`)||null},paused:()=>!!s()&&t().round<=3,isSkipped:()=>i}}var En={bee:`Pszczoła`,chicken:`Kurczak`,rabbit:`Królik`,frog:`Żaba`,dragon:`Smok`,panda:`Panda`,fox:`Lis`,bear:`Niedźwiedź`,apple:`Jabłko`,snowflake:`Śnieżynka`,cake:`Tort`,...Object.fromEntries(Object.entries(j).map(([e,t])=>[e,t.name])),mirror:`Lustro`,mimi:`Mimi`,cupcake:`Babeczka`,kitten:`Kotek`,butterfly:`Motyl`},er={bee:0,chicken:1,rabbit:2,frog:3,dragon:4,panda:5,fox:6,bear:7,apple:0,snowflake:1,cake:2,...Object.fromEntries(Object.keys(j).map(e=>[e,0])),mirror:3,mimi:0,cupcake:0,kitten:0,butterfly:0},tr=[`Księżyc`,`Gwiazda`,`Słońce`],nr=[`☾`,`✦`,`☼`],rr=e=>`${e%4*100/3}% ${Math.floor(e/4)*50}%`,ir=e=>e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);function ar(e,t,n,r,i=[]){let a=t,o=()=>En[a.opponent??`mimi`],s=wt,c=e=>an[e].replaceAll(`Mimi`,o()),l=null,u=[],d=``,f=null,p=null,m=null,h=xt(),g=null,_=new Audio(`/emi-math/dreambound/card.mp3`);_.preload=`auto`;let v=`Wybierz kartę`,y=0,b={emi:0,mimi:0},x=``,S=``,C=[],w=!1,T=[],E=[],D=!1,O=!1,k=e=>`/emi-math/dreambound/${e}`,A=document.createElement(`section`);A.className=`db-board-app`,A.dataset.opponent=a.opponent??`mimi`,A.style.setProperty(`--dream-gold-crest`,`url("${k(`gold-crest.webp`)}")`),A.style.setProperty(`--db-sky`,`url("${k(`sky.webp`)}")`),A.style.setProperty(`--db-portraits`,`url("${k(`portraits.webp`)}")`),e.replaceChildren(A);let j=a.tutorial?Tn(A,()=>a,()=>{le(),W()}):null,ee=e=>e.card===`dragon`?e.power>=10?9:e.power>=5?8:4:er[e.card],M=(e,t,n)=>{let r=ut(e,`/emi-math/`);return r?`background-image:url('${r}');background-size:cover;background-position:center`:`background-image:url('${k(t?`spells.webp`:`portraits.webp`)}');background-size:${t?ft(e===`apple`||e===`snowflake`?0:2):`400% 300%`};background-position:${n}`},te=e=>N[e].power===void 0?`zaklęcie`:`stworzenie`,F=()=>a.currentPlayer===`emi`?ue(a,`emi`):[],I=e=>{let t=a,r=ve(a,e);if(r.state===a||!r.events.length)return!1;a=r.state,j?.transition(t,a,e),e.type===`undo`&&j?.syncUndo(a),l=null,u=[];let i=r.events.find(e=>e.type===`play`&&e.player===`emi`);if(i&&!h&&(_.currentTime=0,_.play().catch(()=>void 0)),v=r.events.map(e=>e.type===`score`?`Punktowanie źródła`:e.message||(e.card?`${En[e.card]} — `:``)+({play:`zagrano`,move:`Żaba przeskoczyła`,retreat:`Stworzenie wycofane`,undo:`Cofnięto ruch`,end:`Tura zakończona`,score:`Punktowanie źródła`,round:`Nowa runda`,tiebreak:`Dogrywka!`,finish:`Pojedynek zakończony`,removed:`Stworzenie zniknęło`}[e.type]||``)).filter(Boolean).join(` · `)||v,e.type===`end`&&t.turnsThisRound===1&&t.phase===`duel`&&[3,6,9].includes(t.round)){y=t.round,b={...t.scores};let e=t.round===9?2:1,n=t.players.emi.lanes.map((n,r)=>{let i=n.reduce((e,t)=>e+t.power,0),a=t.players.mimi.lanes[r].reduce((e,t)=>e+t.power,0);return`${tr[r]}: Emi ${i}, ${o()} ${a} — ${i===a?`remis, bez punktów`:`${i>a?`Emi`:o()} +${e} pkt`}`});E=t.players.emi.lanes.map((n,r)=>({emi:n.reduce((e,t)=>e+t.power,0),mimi:t.players.mimi.lanes[r].reduce((e,t)=>e+t.power,0),points:e})),T=t.players.emi.lanes.map((e,n)=>{let r=e.reduce((e,t)=>e+t.power,0),i=t.players.mimi.lanes[n].reduce((e,t)=>e+t.power,0);return r===i?`scoreNone`:r>i?`scoreEmi`:`scoreMimi`}),C=n.map(e=>e.split(` — `)[0]),x=`Po rundzie ${t.round} porównano moc każdego źródła: ${e} pkt za wygraną, zero za remis.`,S=n.map(e=>`<li>${ir(e)}</li>`).join(``)}if(w=e.type===`end`&&t.turnsThisRound===1&&t.phase===`duel`&&[3,6,9].includes(t.round),n(a),g?.(),g=null,D=!1,d=``,le(),i?.card&&N[i.card].power!==void 0&&i.lane!==void 0){let e=A.querySelector(`[data-testid="slot-emi-${i.lane}-${(a.players.emi.lanes[i.lane]?.length||1)-1}"]`);e&&(g=gn(A,i.card,e,a.players.emi.lanes[i.lane]?.at(-1)?.power||1))}let s=e.type===`end`&&t.turnsThisRound===1&&t.phase===`duel`&&[3,6,9].includes(t.round),c=()=>{a.phase===`tiebreak`&&t.phase!==`tiebreak`?fe():a.phase===`finished`&&(Ct(),he())};return s?de(c):c(),W(),!0},L=(e,t,n)=>({player:e,lane:t,index:n}),ne=(e,t,n=``,r=!0)=>{p&&clearTimeout(p),D=!0;let i=A.querySelector(`[data-testid="modal"]`);i.innerHTML=`<section class="db-modal" role="dialog" aria-modal="true" aria-labelledby="db-modal-title"><h2 id="db-modal-title">${e}</h2><div>${t}</div><div class="db-modalfoot">${n}${r?`<button class="db-iconbutton" data-close-modal>Wróć do gry</button>`:``}</div></section>`,i.classList.add(`open`),(i.querySelector(`[data-close-modal]`)||i.querySelector(`button`))?.focus()},R=()=>{d!==`result`&&(A.querySelector(`[data-testid="modal"]`)?.classList.remove(`open`),d=``,D=!1,W())},z=e=>{let t=A.querySelector(`[data-testid="toast"]`);t&&(t.textContent=e,t.classList.add(`show`),m&&clearTimeout(m),m=setTimeout(()=>t.classList.remove(`show`),1900))},re=document,ie=e,ae=!!document.fullscreenEnabled&&typeof e.requestFullscreen==`function`&&typeof document.exitFullscreen==`function`,oe=()=>ae?document.fullscreenElement:re.webkitFullscreenElement,B=()=>ae?!!document.fullscreenEnabled:re.webkitFullscreenEnabled!==!1&&typeof ie.webkitRequestFullscreen==`function`&&typeof re.webkitExitFullscreen==`function`,se=()=>oe()===e?ae?document.exitFullscreen():re.webkitExitFullscreen():ae?e.requestFullscreen():ie.webkitRequestFullscreen(),ce=()=>{let t=A.querySelector(`[data-testid="fullscreen"]`);if(!t)return;let n=oe()===e;t.disabled=!B()&&!n,t.setAttribute(`aria-pressed`,String(n)),t.setAttribute(`aria-label`,n?`Wyłącz pełny ekran`:`Włącz pełny ekran`),t.title=t.disabled?`Pełny ekran nie jest dostępny`:n?`Wyłącz pełny ekran`:`Włącz pełny ekran`,t.textContent=n?`⛶ Wyłącz pełny ekran`:`⛶ Pełny ekran`};document.addEventListener(`fullscreenchange`,ce),document.addEventListener(`webkitfullscreenchange`,ce);function le(){A.dataset.turn=a.currentPlayer;let e=a.players.emi,t=l===null?[]:F().filter(e=>e.type===`play`&&e.cardIndex===l),n=e=>`<div class="db-track" data-testid="track-${e}">${a.players[e].lanes.map((n,r)=>{let s=n.reduce((e,t)=>e+t.power,0),c=a.players[e===`emi`?`mimi`:`emi`].lanes[r].reduce((e,t)=>e+t.power,0),l=s===c?`remis`:s>c?`przewaga`:`za`;return`<div class="db-source${a.opponent===`bubu`&&e===`mimi`&&n.length>=2?` db-source--honey`:``}" ${a.opponent===`bubu`&&e===`mimi`&&n.length>=2?`role="group" aria-label="${tr[r]||`Źródło`}: grupa Bubu, ${n.length} stworzenia"`:``} data-testid="lane-${e}-${r}"><div class="db-sourcehead"><span class="icon">${nr[r]||`✧`}</span><span class="label">${tr[r]||`Źródło`}</span><b class="power" aria-label="Moc na źródle: ${s}">MOC ${s}</b><span class="db-lanelead ${l}" aria-label="${l===`remis`?`Remis między Emi i ${o()}`:l===`przewaga`?`Przewaga ${e===`emi`?`Emi`:En[a.opponent??`mimi`]}`:`Mniejsza moc ${e===`emi`?`Emi`:En[a.opponent??`mimi`]}`}">${l===`remis`?`=`:l===`przewaga`?`↑`:`↓`}</span>${en([`moon`,`star`,`sun`][r]||`moon`,`Słuchaj o źródle ${tr[r]||``}`,`data-listen-lane="${r}"`)}</div><div class="db-sockets">${Array.from({length:3},(o,s)=>{let c=n[s],l=t.some(t=>t.type===`play`&&(t.target?.player===e&&t.target.lane===r&&t.target.index===s||t.targets?.some(t=>t.player===e&&t.lane===r&&t.index===s)||!t.target&&!t.targets&&e===`emi`&&t.lane===r&&s>=n.length)),u=c?ee(c):0,d=c?`${En[c.card]}, siła ${c.power}${c.shield?`, tarcza aktywna`:``}${c.moved?`, ruch wykorzystany`:``}`:`wolne miejsce`;return`<button type="button" class="db-socket ${c?`filled`:``} ${c&&e===`emi`&&i.includes(c.card)?`db-golden`:``} ${l?`legal`:``}" data-side="${e}" data-lane="${r}" data-index="${s}" data-testid="slot-${e}-${r}-${s}" aria-label="${e===`emi`?`Emi`:En[a.opponent??`mimi`]}, ${tr[r]||`Źródło`}, ${d}" >${c?`<span class="db-socketart" style="${M(c.card,!1,rr(u))}"></span><span class="db-socketpower">${c.power}</span>${c.shield?`<span class="db-shield">🛡</span>`:``}`:``}</button>`}).join(``)}</div></div>`}).join(``)}</div>`,r=a.currentPlayer===`emi`?`Twoja tura`:`Ruch ${o()}`;A.innerHTML=`<div class="db-stars"></div><main class="db-app"><header class="db-top"><div class="db-brand">Dreambound <em>POJEDYNEK</em></div><div class="db-topright">${function(e){let t=`${Math.min(e.round,9)} / 9`;return`<span class="db-pill db-phase-pill" data-testid="phase">${vn(e)}</span><span class="db-pill db-round-pill" data-testid="round"><small>RUNDA</small><b>${t}</b>${e.phase===`tiebreak`?`<small class="db-overtime">+1 DOGRYWKA</small>`:``}</span>`}(a)}<button class="db-iconbutton db-fullscreen" data-testid="fullscreen" type="button"></button><button class="db-iconbutton" data-testid="audio" type="button" aria-label="Włącz lub wyłącz dźwięki">${h?`🔇`:`🔊`}</button><button class="db-iconbutton" data-testid="exit" type="button" aria-label="Wróć do menu">Menu</button></div></header>
      <div class="db-title"><div class="db-eyebrow">${a.phase===`tiebreak`?`Jedno źródło rozstrzygnie remis`:`Przyjaźń ponad zwycięstwo`}</div><h1>Bitwa pod gwiazdami</h1><div class="db-subtitle" data-testid="${a.phase===`finished`?`winner`:`player`}">${a.phase===`finished`?me():r}</div></div>
      <section class="db-board" aria-label="Plansza pojedynku"><div class="db-player"><div class="db-identity"><div class="db-avatar"><div class="db-portrait" style="background-image:url('${dt(a.opponent??`mimi`,`/emi-math/`)}');background-size:cover;background-position:center"></div></div><div><div class="db-name">${En[a.opponent??`mimi`]}</div><div class="db-role">Strażniczka snów</div></div></div>${n(`mimi`)}<div class="db-score"><strong data-testid="score-mimi">${String(a.scores.mimi).padStart(2,`0`)}</strong><span>Punkty</span></div><div class="db-opponent-extra"><div class="db-mimi-deck" aria-label="Karty przeciwnika"><span class="db-fanbacks">${Array.from({length:Math.min(3,a.players.mimi.hand.length)},(e,t)=>`<i class="db-card-back" style="--rot:${(t-1)*8}deg"></i>`).join(``)}</span><span class="db-deck-stack"></span><b class="db-deck-count">${a.players.mimi.deck.length}</b></div>${xn(a,`mimi`)}</div></div>
      ${bn(a)}
      <div class="db-player bottom"><div class="db-identity"><div class="db-avatar"><div class="db-portrait" style="background-position:${rr(10)}"></div></div><div><div class="db-name">Emi</div><div class="db-role">Wędrowniczka</div></div></div>${n(`emi`)}<div class="db-score"><strong data-testid="score-emi">${String(a.scores.emi).padStart(2,`0`)}</strong><span>Punkty</span></div></div></section>
      ${j?.paused()&&l===null?``:function(e,t){let n=e;return`<div class="db-feedback db-helpstrip  ${n?`has-hint`:``}" aria-live="polite" data-testid="feedback">${n?`<span class="db-hint-icon" aria-hidden="true">✧</span><span class="db-hint-text">${_n(n)}</span>`:``}</div>`}(j?.paused()?``:sn(a,l).replaceAll(`Mimi`,o()),``)}<div class="db-actionrow"><button class="db-action" data-testid="end-turn" ${a.currentPlayer!==`emi`||a.phase===`finished`?`disabled`:``}>${a.phase===`finished`?`Pojedynek zakończony`:`Zakończ turę`}</button><span class="db-status" data-testid="status" aria-live="polite">${ir(v)}</span></div>
      <div class="db-hand-area"><div class="db-mydeck" aria-label="Karty w talii Emi"><span class="db-deck-stack"></span><b class="db-deck-count">${e.deck.length}</b></div><div class="db-hands" data-testid="hand" aria-label="Twoje karty" style="--count:${e.hand.length}">${e.hand.map((t,n)=>{let r=N[t],o=r.power??(t===`apple`?`+2`:t===`snowflake`?`−2`:t===`cake`?`+4`:`↗`),s=er[t],u=r.cost>a.energy&&a.phase!==`tiebreak`;return`<button type="button" class="db-card ${i.includes(t)?`db-golden`:``} ${l===n?`selected`:``}" data-card="${n}" data-testid="card-${n}" aria-pressed="${l===n}" aria-label="${En[t]}, koszt ${r.cost}, ${te(t)} ${o}. ${ir(c(t))}" style="--rot:${(n-(e.hand.length-1)/2)*5}deg;--y:${Math.abs(n-(e.hand.length-1)/2)*4}px;${l===null&&on(a)===t?`outline:3px solid #f6c95d;outline-offset:3px;border-radius:14px;`:``}" ${u?``:` `}><span class="db-cardinner"><span class="db-cardportrait" style="${M(t,N[t].power===void 0,N[t].power===void 0?`${s%2*100}% ${Math.floor(s/2)*100}%`:rr(s))}"></span><span class="db-cost">${r.cost}</span><span class="db-badge">${o}</span><span class="db-ribbon">${En[t]}</span></span><span class="db-tag">${te(t)}</span><span class="db-card-description">${ir(c(t))}</span></button>`}).join(``)}</div>${xn(a,`emi`,l===null?void 0:N[e.hand[l]]?.cost)}</div>
      <div class="db-toolbar"><button class="db-iconbutton" data-testid="undo" ${ue(a,`emi`).some(e=>e.type===`undo`)?``:`disabled`}>↶ Cofnij ruch</button><button class="db-iconbutton" data-testid="help-hint" ${j?.paused()?`hidden`:``} ${a.currentPlayer!==`emi`||a.phase===`finished`?`disabled`:``} aria-label="Pokaż podpowiedź do ruchu">💡 Podpowiedź</button><button class="db-iconbutton" data-testid="rules">Jak grać?</button></div></main><div class="db-toast" data-testid="toast" role="status"></div><div class="db-veil" data-testid="modal"></div>`,V(),ce(),w||j?.render()}function de(e){let t=()=>{p&&clearTimeout(p),D=!0,d=`score-recap`;let t=A.querySelector(`[data-testid="modal"]`),n=A.querySelector(`[data-score-round="${y}"]`);n?.classList.add(`db-recap-origin`);let i=n?.getBoundingClientRect();i&&(t.style.setProperty(`--recap-origin-x`,`${i.left+i.width/2}px`),t.style.setProperty(`--recap-origin-y`,`${i.top+i.height/2}px`));let c=ir(o()),l=e=>`<span class="db-recap-crystals" aria-hidden="true">${Array.from({length:e},()=>`<i class="db-recap-crystal"></i>`).join(``)}</span>`,u=E.map((e,t)=>{let n=e.emi===e.mimi?`tie`:e.emi>e.mimi?`emi`:`mimi`,r=n===`tie`?`Taka sama moc — bez punktów`:`${n===`emi`?`Emi`:c} ma większą moc i zdobywa +${e.points} ${e.points===1?`punkt`:`punkty`}!`;return`<article class="db-recap-source ${n}" data-testid="score-recap-source"><h3>${nr[t]} ${tr[t]}</h3><div class="db-recap-comparison"><div class="db-recap-player"><span class="db-recap-portrait emi" aria-hidden="true"></span><b>Emi</b><strong>${e.emi}</strong></div><span class="db-recap-versus">kontra</span><div class="db-recap-player"><span class="db-recap-portrait mimi" aria-hidden="true" style="background-image:url('${dt(a.opponent??`mimi`,`/emi-math/`)}');background-size:cover;background-position:center"></span><b>${c}</b><strong>${e.mimi}</strong></div></div><div class="db-recap-award" aria-label="${r}">${n===`tie`?`<span aria-hidden="true">= &nbsp;0</span><small>Remis</small>`:`<span class="db-recap-award-name" aria-hidden="true">${n===`emi`?`Emi`:c}</span><span class="db-recap-award-points" aria-hidden="true">+${e.points}</span>${l(e.points)}`}</div></article>`}).join(``),f=a.scores.emi-b.emi,m=a.scores.mimi-b.mimi,h=(e,t,n,r)=>`<div class="db-recap-equation" aria-label="${e}: ${t} plus ${n} równa się ${r} punktów"><b>${e}</b><div class="db-recap-math" aria-hidden="true"><span class="db-recap-number"><strong>${t}</strong>${l(t)}</span><span class="db-recap-operator">+</span><span class="db-recap-number gained"><strong>${n}</strong>${l(n)}</span><span class="db-recap-operator">=</span><span class="db-recap-number total"><strong>${r}</strong>${l(r)}</span></div></div>`,g=a.phase===`finished`;g&&(Ct(),a.tutorial&&!j?.isSkipped()&&s(`lesson-${a.winner===`shared`?`shared`:a.winner===`emi`?`win`:`loss`}`)),t.innerHTML=`<section class="db-recap-card" role="dialog" aria-modal="true" aria-labelledby="db-recap-title" data-testid="score-recap"><header class="db-recap-heading"><h2 id="db-recap-title">${g?ir(me()):`Punkty po rundzie ${y}`}</h2>${g?`<p>Punkty po rundzie ${y}</p>`:``}<p>Większa moc na źródle daje ${y===9?`2 punkty`:`1 punkt`}. Przy remisie nikt nie dostaje punktów.</p></header><div class="db-recap-sources">${u}</div><div class="db-recap-result"><p>Razem punktów</p><div class="db-recap-equations">${h(`Emi`,b.emi,f,a.scores.emi)}${h(c,b.mimi,m,a.scores.mimi)}</div></div><button type="button" class="db-recap-continue" data-testid="score-recap-continue" ${g?`data-result-exit`:``}>${g?`Wróć do menu`:`Dalej`}</button></section>`,t.classList.add(`open`,`db-score-recap`),A.querySelector(`.db-app`)?.setAttribute(`inert`,``);let _=t.querySelector(`[data-testid="score-recap-continue"]`);_.focus();let v=e=>{e.key===`Tab`&&(e.preventDefault(),_.focus())};t.addEventListener(`keydown`,v),_.addEventListener(`click`,()=>{t.removeEventListener(`keydown`,v),g?r():(n?.classList.remove(`db-recap-origin`),t.classList.remove(`open`,`db-score-recap`),A.querySelector(`.db-app`)?.removeAttribute(`inert`),d=``,D=!1,w=!1,le(),e(),D||A.querySelector(`[data-testid="end-turn"]`)?.focus(),W())})};if(!a.tutorial||j?.isSkipped()){t();return}let n=0,i=()=>{if(n<C.length){s(n===0?`lesson-scoring`:n===1?`star`:`sun`);let e=E[n];ne(`Porównujemy źródła`,`<div class="db-score-lesson"><div class="db-score-symbol">${nr[n]} <span>${tr[n]}</span></div><p>Porównaj moce. Punkty zobaczymy za chwilę.</p><div class="db-score-versus"><div><span class="db-score-portrait emi"></span><b>Emi</b><strong>${e.emi}</strong></div><em>kontra</em><div><span class="db-score-portrait mimi" style="background-image:url('${dt(a.opponent??`mimi`,`/emi-math/`)}');background-size:cover;background-position:center"></span><b>${o()}</b><strong>${e.mimi}</strong></div></div></div>`,`<button class="db-action" data-score-next>Dalej</button>`)}else{E[0]?.points!==2&&Tt(...T.map(e=>`lesson-`+e)),t();return}d=`tutorial-score`,A.querySelector(`[data-close-modal]`)?.remove(),A.querySelector(`[data-score-next]`)?.addEventListener(`click`,()=>{n++,i()}),A.querySelector(`[data-score-finish]`)?.addEventListener(`click`,()=>{R(),w=!1,le(),e(),W()})};i()}function fe(){a.tutorial&&!j?.isSkipped()&&Tt(`lesson-tie`,`lesson-tieRules`),d=`tiebreak`,ne(`Remis ${a.scores.emi} : ${a.scores.mimi} · Dogrywka`,`<p>Po dziewięciu rundach punkty są równe. ${ir(x)}</p>${S?`<ul>${S}</ul>`:``}<p>Teraz gracie tylko o Księżyc. Każda z was ma 5 punktów many i taki sam zestaw kart. Emi zaczyna, potem turę wykonuje ${o()}; każda z was ma tylko jedną dodatkową turę. Większa moc wygrywa; jeśli moce będą równe, zwyciężacie wspólnie.</p>`)}function pe(e){if(a.currentPlayer!==`emi`||a.phase===`finished`)return;let t=a.players.emi.hand[e];if(t&&(!j||j.allows(`card`,t))){if(j?.performed(`card`),l===e){let e=N[t].power===void 0,n=er[t],r=e?`${n%2*100}% ${Math.floor(n/2)*100}%`:rr(n);s(t),ne(`${En[t]} · koszt ${N[t].cost}`,`<div class="db-inspect-card ${i.includes(t)?`db-golden`:``}"><span class="db-inspect-art" style="${M(t,e,r)}"></span><p>${c(t)}</p></div>`,rn(t)?tn(t):``)}else l=e,j?.paused()||s(t),u=[],v=ue(a,`emi`).filter(t=>t.type===`play`&&t.cardIndex===e).length?t===`cake`?`Tort: wybierz cztery punkty wśród swoich stworzeń`:N[t].power===void 0?t===`snowflake`?`Wybierz stworzenie ${o()}`:`${En[t]}: wybierz swoje stworzenie`:`Wybierz wolne miejsce Emi`:`${En[t]}: za mało many albo brak celu`,le()}}function me(){return a.winner===`shared`?`Wspólne zwycięstwo!`:a.winner===`emi`?`Emi wygrywa pojedynek!`:`${o()} wygrywa pojedynek!`}function he(){d=`result`,A.querySelector(`.db-app`)?.setAttribute(`inert`,``),a.tutorial&&!j?.isSkipped()&&s(`lesson-${a.winner===`shared`?`shared`:a.winner===`emi`?`win`:`loss`}`);let e=a.players.emi.lanes.length===1,t=a.winner===`shared`?`Wasze moce zrównały się. Świętujcie wspólne zwycięstwo!`:a.winner===`emi`?e?`Emi miała większą moc na Księżycu w dogrywce.`:`Emi zdobyła więcej punktów na źródłach.`:e?`${o()} miała większą moc na Księżycu w dogrywce.`:`${o()} zdobyła więcej punktów na źródłach.`;ne(me(),`<p>${t}</p>${e?``:`<p>${ir(x)}</p>${S?`<ul>${S}</ul>`:``}<p>Wynik: Emi ${a.scores.emi} · ${En[a.opponent??`mimi`]} ${a.scores.mimi}</p>`}`,`<button class="db-action" data-result-exit>Wróć do menu</button>`,!1),A.querySelector(`[data-result-exit]`)?.addEventListener(`click`,r)}function ge(e,t,n){if(a.currentPlayer!==`emi`||a.phase===`finished`||j&&!j.allows(`slot`,t,n)||j&&e!==`emi`&&j.paused())return;if(l===null){let r=a.players[e].lanes[t]?.[n];if(r){s(r.card),d=`creature:${t}:${n}`,ne(`${En[r.card]} · siła ${r.power}`,`<p>${e===`emi`?`Emi`:En[a.opponent??`mimi`]} na źródle ${tr[t]||`Snu`}. ${c(r.card)} ${r.shield?`Tarcza jest aktywna.`:``} ${P(r.card)===`move`&&!r.moved?`Stworzenie może jeszcze przeskoczyć do sąsiedniego źródła.`:``}</p>`,(rn(r.card)?tn(r.card):``)+(e===`emi`?`<button class="db-action secondary" data-modal-retreat>Wycofaj stworzenie</button>${P(r.card)===`move`&&!r.moved?`<button class="db-action" data-modal-move>Przesuń stworzenie</button>`:``}`:``));return}}let r=l,i=a.players.emi.hand[r];if(!i)return;if(i===`cake`){let i=L(e,t,n);if(e!==`emi`||!a.players.emi.lanes[t]?.[n]){z(`Tort wzmacnia tylko stworzenia Emi`);return}if(u.push(i),v=`Tort: ${u.length} z 4 punktów rozdzielono`,u.length===4){let e=(e,t)=>e.filter(e=>e.player===t.player&&e.lane===t.lane&&e.index===t.index).length,t=ue(a,`emi`).find(t=>t.type===`play`&&t.cardIndex===r&&t.targets?.length===4&&u.every(n=>e(t.targets||[],n)===e(u,n)));t?I(t):z(`Ten podział tortu nie jest dostępny`)}else le();return}let o=ue(a,`emi`).find(i=>i.type===`play`&&i.cardIndex===r&&(i.target?.player===e&&i.target.lane===t&&i.target.index===n||!i.target&&!i.targets&&e===`emi`&&i.lane===t&&n>=(a.players.emi.lanes[t]?.length??0)));if(o)j?.performed(`slot`),I(o);else if(e===`emi`&&a.players.emi.lanes[t]?.[n]){let e=a.players.emi.lanes[t][n];d=`creature:${t}:${n}`,ne(`${En[e.card]} · siła ${e.power}`,`<p>${c(e.card)} Źródło ${tr[t]||`Snu`} · ${e.shield?`tarcza aktywna`:`bez tarczy`}${P(e.card)===`move`&&!e.moved?` · stworzenie może jeszcze przeskoczyć`:``}</p>`,`<button class="db-action secondary" data-modal-retreat>Wycofaj stworzenie</button>${P(e.card)===`move`&&!e.moved?`<button class="db-action" data-modal-move>Przesuń stworzenie</button>`:``}`)}else z(`Wybierz podświetlone miejsce`)}function _e(){if(a.currentPlayer!==`emi`||a.phase===`finished`)return;l=null,u=[],le();let e=F().find(e=>e.type===`play`);if(!e||e.type!==`play`){A.querySelector(`[data-testid="end-turn"]`)?.classList.add(`db-legal-hint`),z(`Nie ma dostępnej karty. Zakończ turę.`);return}let t=a.players.emi.hand[e.cardIndex];A.querySelector(`[data-card="${e.cardIndex}"]`)?.classList.add(`db-legal-hint`);let n=e.target||e.targets?.[0],r=n?.player||`emi`,i=n?.lane??e.lane,o=n?.index??a.players.emi.lanes[i]?.length??0;A.querySelector(`[data-testid="slot-${r}-${i}-${o}"]`)?.classList.add(`db-legal-hint`),t&&(z(`Spróbuj: ${En[t]} i podświetlone miejsce.`),s(t))}function V(){A.querySelector(`[data-testid="fullscreen"]`)?.addEventListener(`click`,()=>{try{Promise.resolve(se()).catch(()=>{ce(),z(`Nie udało się zmienić trybu pełnego ekranu.`)})}catch{ce(),z(`Nie udało się zmienić trybu pełnego ekranu.`)}}),A.onclick=e=>{let t=e.target;l===null||j?.paused()||t.closest(`button, .db-tutorial, .db-veil, .db-card`)||(l=null,u=[],v=`Wybierz kartę`,le())},A.querySelector(`[data-listen-preview]`)?.addEventListener(`click`,e=>{e.stopPropagation(),s(e.currentTarget.dataset.listenPreview||``)}),A.querySelectorAll(`[data-listen-lane]`).forEach(e=>{e.addEventListener(`click`,t=>{t.stopPropagation(),s([`moon`,`star`,`sun`][Number(e.dataset.listenLane)]||`moon`)})}),A.querySelector(`[data-listen-rounds]`)?.addEventListener(`click`,()=>s(`rounds`)),A.querySelectorAll(`[data-card]`).forEach(e=>{let t,n=()=>A.querySelector(`.db-card-enlarged`)?.remove(),r=()=>{n();let t=e.cloneNode(!0);t.className=`db-card-enlarged${e.classList.contains(`db-golden`)?` db-golden`:``}`,t.removeAttribute(`id`),t.setAttribute(`aria-hidden`,`true`);let r=e.getBoundingClientRect();t.style.left=`${Math.max(8,Math.min(window.innerWidth-228,r.left+r.width/2-110))}px`,t.style.top=`${Math.max(8,r.top-320)}px`,A.append(t)};e.addEventListener(`pointerenter`,e=>{e.pointerType===`mouse`&&r()}),e.addEventListener(`pointerleave`,n),e.addEventListener(`focus`,()=>{e.matches(`:focus-visible`)&&r()}),e.addEventListener(`blur`,n),e.addEventListener(`pointerup`,()=>{clearTimeout(t),n()}),e.addEventListener(`pointercancel`,()=>{clearTimeout(t),n()}),e.addEventListener(`pointermove`,e=>{f&&Math.hypot(e.clientX-f.x,e.clientY-f.y)>8&&(clearTimeout(t),n())}),e.addEventListener(`pointerdown`,n=>{let i=n;i.pointerType===`touch`&&(t=setTimeout(r,450)),f={id:i.pointerId,index:Number(e.dataset.card),x:i.clientX,y:i.clientY,moved:!1}}),e.addEventListener(`click`,()=>pe(Number(e.dataset.card)))}),A.querySelectorAll(`[data-side]`).forEach(e=>e.addEventListener(`click`,()=>ge(e.dataset.side,Number(e.dataset.lane),Number(e.dataset.index)))),A.querySelector(`[data-testid="end-turn"]`)?.addEventListener(`click`,()=>{(!j||j.allows(`end`))&&(j?.performed(`end`),I({type:`end`,player:`emi`}))}),A.querySelector(`[data-testid="undo"]`)?.addEventListener(`click`,()=>I({type:`undo`,player:`emi`})),A.querySelector(`[data-testid="exit"]`)?.addEventListener(`click`,()=>{Ct(),r()}),A.querySelector(`[data-testid="audio"]`)?.addEventListener(`click`,()=>{h=!h,St(h),le()}),A.querySelector(`[data-testid="help-hint"]`)?.addEventListener(`click`,_e),A.querySelector(`[data-testid="rules"]`)?.addEventListener(`click`,()=>ne(`Jak grać?`,`<p><b>Cel i rundy.</b> Gracie 9 rund. W każdej rundzie Emi wykonuje turę jako pierwsza, a potem turę wykonuje ${o()}. Wygrywa osoba z większą liczbą punktów.</p><p><b>Twoja tura.</b> Dobierasz kartę (maksymalnie 7 w ręce). Mana odnawia się od 2 w pierwszej rundzie do 10 w dziewiątej. Niewykorzystana mana przepada. Wybierz kartę i dotknij podświetlonego celu albo przeciągnij ją na niego. Możesz zagrać kilka kart, jeśli starczy many; potem zakończ turę.</p><p><b>Źródła i punkty.</b> Na każdym źródle mieszczą się trzy stworzenia, a ich moc się sumuje. Po rundach 3 i 6 większa moc na źródle daje 1 punkt, po rundzie 9 daje 2 punkty. Remis źródła nie daje punktów. Stworzenia i punkty zostają na kolejne rundy.</p><p><b>Ruchy.</b> Żaba może raz na turę przeskoczyć do sąsiedniego źródła. Dotknij stworzenia bez wybranej karty, by je obejrzeć lub wycofać. Przed końcem tury możesz cofnąć ostatnią akcję.</p><p><b>Dogrywka.</b> Przy remisie punktów po rundzie 9 każda osoba ma jedną dodatkową turę: na jednym Księżycu, z 5 punktami many i tym samym zestawem kart. Emi zaczyna, potem turę wykonuje ${o()}. Większa moc wygrywa; przy remisie mocy zwyciężacie wspólnie.</p>`));let e=A.querySelector(`[data-testid="modal"]`);e.addEventListener(`click`,t=>{let n=t.target;if(n===e&&d!==`result`&&d!==`tiebreak`&&d!==`tutorial-score`&&d!==`score-recap`||n.closest(`[data-close-modal]`)){d===`tiebreak`&&(O=!0),R();return}let r=n.closest(`[data-listen]`);if(r)s(r.dataset.listen||``);else if(n.closest(`[data-modal-retreat]`)){let e=d.match(/creature:(\d+):(\d+)/);e&&I({type:`retreat`,player:`emi`,lane:Number(e[1]),index:Number(e[2])})}else if(n.closest(`[data-modal-move]`)){let e=d.match(/creature:(\d+):(\d+)/);if(e){let t=Number(e[1]),n=Number(e[2]);R(),ne(`Przesuń stworzenie`,`<p>Wybierz sąsiednie źródło z wolnym miejscem.</p>${[t-1,t+1].filter(e=>e>=0&&e<a.players.emi.lanes.length&&(a.players.emi.lanes[e]?.length||0)<3).map(e=>`<button class="db-action" data-to-lane="${e}">${tr[e]||`Źródło`}</button>`).join(``)}`),A.querySelectorAll(`[data-to-lane]`).forEach(e=>e.onclick=()=>I({type:`move`,player:`emi`,fromLane:t,index:n,toLane:Number(e.dataset.toLane)}))}}}),document.addEventListener(`pointermove`,be),document.addEventListener(`pointerup`,H),document.addEventListener(`pointercancel`,U)}let be=e=>{if(f&&e.pointerId===f.id&&Math.hypot(e.clientX-f.x,e.clientY-f.y)>8){if(f.moved=!0,l!==f.index&&pe(f.index),!f.ghost){let e=A.querySelector(`[data-card="${f.index}"]`);e&&(f.ghost=e.cloneNode(!0),f.ghost.classList.add(`db-drag-ghost`),f.ghost.setAttribute(`aria-hidden`,`true`),A.append(f.ghost))}f.ghost&&(f.ghost.style.left=`${e.clientX}px`,f.ghost.style.top=`${e.clientY}px`)}},H=e=>{if(!f||e.pointerId!==f.id)return;let t=f;if(t.ghost?.remove(),f=null,!t.moved)return;let n=document.elementFromPoint(e.clientX,e.clientY)?.closest(`[data-side]`);n&&ge(n.dataset.side,Number(n.dataset.lane),Number(n.dataset.index))},U=()=>{f?.ghost?.remove(),f=null},W=()=>{p&&clearTimeout(p),D||(j?.paused()??!1)||a.phase===`tiebreak`&&!O||a.currentPlayer!==`mimi`||a.phase===`finished`||(p=setTimeout(()=>{if(D||a.currentPlayer!==`mimi`||a.phase===`finished`)return;let e=j?.aiAction(a)||ye(a,a.rng);e&&I(e)},620))};return le(),a.phase===`tiebreak`&&fe(),W(),a.phase===`finished`&&he(),()=>{document.removeEventListener(`fullscreenchange`,ce),document.removeEventListener(`webkitfullscreenchange`,ce),p&&clearTimeout(p),m&&clearTimeout(m),g?.(),Ct(),document.removeEventListener(`pointermove`,be),document.removeEventListener(`pointerup`,H),document.removeEventListener(`pointercancel`,U),e.replaceChildren()}}var or=e=>e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),sr=`/emi-math/`;function cr(e,t=``){let n=`dbv-art${e.gold?` dbv-art--gold`:``}${t?` ${t}`:``}`;if(e.artUrl)return`<span class="${n}"><img src="${or(e.artUrl)}" alt="" loading="eager"></span>`;if(e.sprite!==void 0){let t=e.spell?2:4,r=e.spell?2:3,i=e.sprite%t*100/(t-1),a=Math.floor(e.sprite/t)*100/(r-1);return`<span class="${n} dbv-art--sprite ${e.spell?`dbv-art--spell`:``}" style="${e.spell?`background-size:${ft(e.sprite)};`:``}background-position:${i}% ${a}%" aria-hidden="true"></span>`}let r=ut(e.id,sr);return r?`<span class="${n}"><img src="${or(r)}" alt="" loading="eager"></span>`:`<span class="${n}" aria-hidden="true"></span>`}var lr=(e,t)=>`<span class="dbv-card__stats"><b>${t?`✦`:`✦ Koszt`} ${e.cost}</b>${e.power===void 0?`<b>Zaklęcie</b>`:`<b>${t?`♡`:`♡ Moc`} ${e.power}</b>`}</span>`,ur=(e,t,n=!1,r=!0,i=``)=>{let a=r?`button`:`div`,o=r?`type="button" ${t}="${or(e.id)}"`:``;return`<${a} class="dbv-card ${n?`is-selected`:``} ${e.gold?`is-gold`:``} ${i}" ${o} aria-label="${or(e.name)}${e.gold?`, złota karta`:``}. Koszt ${e.cost}. ${e.power===void 0?`Zaklęcie`:`Moc ${e.power}`}. ${or(e.effect)}"><span class="dbv-card__shine" aria-hidden="true"></span>${cr(e)}<span class="dbv-card__name">${or(e.name)}${e.gold?` <small class="dbv-gold-tag">Złota</small>`:``}</span>${lr(e,t.startsWith(`data-swap-`))}<span class="dbv-card__effect">${or(e.effect)}</span></${a}>`};function dr(e){let t=e.rewardId&&e.rewardName?`<div class="dbv-prize">${cr({id:e.rewardId,name:e.rewardName,cost:0,effect:`Nagroda specjalna`})}<span><b>${or(e.rewardName)}</b><small>Karta rywala jest już Twoja</small></span><i aria-hidden="true">✓</i></div>`:``,n=e.cards.every((t,n)=>e.revealed.has(n)),r=n?e.cards.find(t=>t.id===e.detailId):void 0,i=e.rewardName?`${or(e.rewardName)} ma dla Ciebie prezent`:`Prezent dla Ciebie`,a=e=>rn(e.id)?tn(e.id,`Posłuchaj · ${e.name}`):``,o=e.cards.map((t,r)=>e.revealed.has(r)?`<div class="dbv-choice">${ur(t,`data-reward-card`,!1,n,`is-revealed ${e.flipping?.has(r)?`is-flipping`:``}`)}${a(t)}</div>`:`<button class="dbv-reveal-card" type="button" data-reward-reveal="${r}" aria-label="Odkryj kartę ${r+1}"><img class="dbv-reveal-card__back" src="${or(sr)}dreambound/reward-back.webp" alt=""></button>`).join(``),s=r?`<div class="dbv-reward-detail"><h2>Wybrana karta</h2><div class="dbv-reward-detail__card">${ur(r,``,!0,!1)}</div>${a(r)}<p>Chcesz zabrać tę kartę do kolekcji?</p><div class="dbv-reward__controls"><button class="dbv-back" data-reward-detail-back type="button">← Wróć do porównania</button><button class="dbv-primary" data-reward-confirm type="button">Odbierz tę kartę</button></div></div>`:`<h2>${n?`Porównaj karty`:`Odkryj karty`}</h2><p class="dbv-copy">${n?`Dotknij karty, żeby przyjrzeć się jej z bliska.`:`Dotknij karty, żeby ją odwrócić.`}</p><div class="dbv-choices">${o}</div><div class="dbv-reward__controls">${n?``:`<button class="dbv-primary" data-reward-reveal-all type="button">Odkryj wszystkie</button>`}<button class="dbv-back" data-dream="back" type="button">← Odbierz później</button></div>`;return`<section class="dbv-screen dbv-reward" aria-labelledby="dbv-reward-title"><div class="dbv-orbit" aria-hidden="true">✦　✧　✦</div><div class="dbv-panel"><img class="dbv-reward__chest" src="${or(sr)}dreambound/reward-chest.webp" alt=""><h1 id="dbv-reward-title">${i}</h1>${e.revealed.size?`<div class="dbv-audio-tools">${nn()}</div>`:``}${r?``:t}${s}<div class="dbv-feedback" data-reward-error role="status" aria-live="polite">${or(e.error??``)}</div></div></section>`}function fr(e){let t=e.outgoing,n=t.find(t=>t.id===e.selectedId);return`<section class="dbv-screen dbv-swap" aria-labelledby="dbv-swap-title"><div class="dbv-panel"><p class="dbv-kicker">Twoja talia · ${e.deckSize??16} kart</p><h1 id="dbv-swap-title">Zamień kartę w talii</h1><div class="dbv-audio-tools">${nn()}</div><p class="dbv-copy">Wybierz jedną kartę z talii, którą chcesz zastąpić nową. Po zamianie talia nadal będzie miała ${e.deckSize??16} kart.</p><div class="dbv-swap__preview"><div><small>Nowa karta</small>${ur(e.incoming,`data-swap-in`,!0)}${rn(e.incoming.id)?tn(e.incoming.id,`Posłuchaj · ${e.incoming.name}`):``}</div><span aria-hidden="true">⇄</span><div><small>Wybrana do zamiany</small>${n?ur(n,`data-swap-out`,!0):`<div class="dbv-swap__empty">Wybierz kartę poniżej</div>`}</div></div><h2>Wybierz kartę z talii</h2><div class="dbv-swap__choices">${t.map(t=>ur(t,`data-swap-out`,t.id===e.selectedId)).join(``)}</div><div class="dbv-feedback" data-swap-error role="status" aria-live="polite"></div><div class="dbv-actions"><button class="dbv-back" data-swap-cancel type="button">Anuluj zamianę</button><button class="dbv-primary" data-swap-confirm type="button" ${n?``:`disabled`}>Potwierdź zamianę</button></div></div></section>`}var pr={mimi:`✿`,bubu:`♧`,piko:`☁`,yuki:`❄`,nori:`◉`,aura:`✧`,iskierka:`♨`,luna:`☾`},mr=[[12.5,50],[37.5,17],[37.5,50],[37.5,83],[62.5,17],[62.5,50],[62.5,83],[87.5,50]],hr=[[50,12.5],[16.7,37.5],[50,37.5],[83.3,37.5],[16.7,62.5],[50,62.5],[83.3,62.5],[50,87.5]],gr=[`mimi`,...Te,...Ee,`luna`];function _r(e,t){let n=t?[[50,25],[50,45],[50,55],[50,75]]:[[25,50],[45,50],[55,50],[75,50]],r=(e,t)=>`M${e[0]} ${e[1]} L${t[0]} ${t[1]}`;return[r(e[0],n[0]),...e.slice(1,4).map(e=>r(n[0],e)),...e.slice(1,4).map(e=>r(e,n[1])),r(n[1],n[2]),...e.slice(4,7).map(e=>r(n[2],e)),...e.slice(4,7).map(e=>r(e,n[3])),r(n[3],e[7])].join(` `)}var vr=(e,t,n)=>{let r=gr.indexOf(e.id),[i,a]=mr[r]??mr[0],[o,s]=hr[r]??hr[0],c=e.portraitUrl?`<span class="dbv-map__portrait"><img src="${or(e.portraitUrl)}" alt=""></span>`:`<span class="dbv-map__portrait dbv-map__sigil" aria-hidden="true">${pr[e.id]??`✧`}</span>`,l=Te.includes(e.id)?`Najpierw pokonaj Mimi`:e.id===`luna`?`Zbierz 4 pieczęcie z 6`:`Pokonaj dwoje z pierwszej trójki: Bubu, Piko, Yuki`,u=e.defeated?`✓ Zdobyta`:e.open?`✦ Otwarta`:`🔒 Zamknięta`,d=e.open?`data-map-start`:`data-map-locked`,f=e.open?`${e.defeated?`Rewanż z`:`Pojedynek z`} ${e.name}, ${e.region}`:`${e.name}, zamknięta kraina. ${l}`;return`<div class="dbv-map__place ${e.open?`is-open`:`is-locked`} ${e.defeated?`is-defeated`:``}" style="--x:${i}%;--y:${a}%;--tx:${o}%;--ty:${s}%"><button class="dbv-map__location" type="button" ${d}="${or(e.id)}" aria-label="${or(f)}"><img class="dbv-map__island" src="${or(n)}dreambound/island-${or(e.id)}.webp" alt="" draggable="false"><span class="dbv-map__label">${c}<span class="dbv-map__copy"><b>${or(e.name)}</b><small>${or(e.region)}</small><span class="dbv-map__state">${or(u)}</span></span></span></button></div>`};function yr(e){let t=e.opponents.slice(0,8),n=e=>t.find(t=>t.id===e)?.open,r=n(`luna`)?`Wszystkie krainy otwarte`:Ee.some(n)?`Zbierz cztery pieczęcie`:Te.some(n)?`Zdobądź dwie pieczęcie`:`Zacznij od Mimi`;return`<section class="dbv-screen dbv-map" aria-labelledby="dbv-map-title" style="--map-sky:url('${or(e.baseUrl??`/`)}dreambound/map-sky.webp')"><div class="dbv-map__panel"><header class="dbv-map__head"><div><p class="dbv-kicker">Kraina Snów · mapa przygód</p><h1 id="dbv-map-title">Którą drogą pójdziemy?</h1></div><div class="dbv-map__seal" aria-label="${e.seals} z 6 pieczęci zdobytych"><span>✦</span><b>${e.seals}<small> / 6</small></b><small>pieczęci</small></div></header><div class="dbv-map__canvas"><svg class="dbv-map__trail dbv-map__trail--wide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${_r(mr,!1)}"/></svg><svg class="dbv-map__trail dbv-map__trail--tall" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${_r(hr,!0)}"/></svg>${t.map((t,n)=>vr(t,n,e.baseUrl??`/`)).join(``)}</div><footer class="dbv-map__footer"><span class="dbv-map__message" data-map-message role="status" aria-live="polite">✧ ${r}</span><button class="dbv-back" data-dream="back" type="button">← Powrót do menu</button></footer></div></section>`}var br={bee:`Pszczoła`,chicken:`Kurczak`,rabbit:`Królik`,frog:`Żaba`,dragon:`Smok`,panda:`Panda`,fox:`Lis`,bear:`Niedźwiedź`,apple:`Jabłko`,snowflake:`Śnieżynka`,cake:`Tort`,...Object.fromEntries(Object.entries(j).map(([e,t])=>[e,t.name])),mirror:`Lustro`,mimi:`Mimi`,cupcake:`Babeczka`,kitten:`Kotek`,butterfly:`Motyl`},xr=Object.keys(N),Sr={bee:0,chicken:1,rabbit:2,frog:3,dragon:4,panda:5,fox:6,bear:7,apple:0,snowflake:1,cake:2,...Object.fromEntries(Object.keys(j).map(e=>[e,0])),mirror:3,mimi:0,cupcake:0,kitten:0,butterfly:0},Cr=(e,t=Sr[e])=>{let n=ut(e,`/emi-math/`);return n?`<span class="dream-art" style="background-image:url('${n}');background-size:cover;background-position:center"></span>`:`<span class="dream-art ${N[e].power===void 0?`dream-art--spell`:``}" style="${N[e].power===void 0?`background-size:${ft(t)};`:``}background-position:${N[e].power===void 0?`${t%2*100}% ${Math.floor(t/2)*100}%`:`${t%4*100/3}% ${Math.floor(t/4)*50}%`}"></span>`};function wr(e,t,n,r,i,a,o,s){let c=()=>{e.querySelectorAll(`[data-toggle-mute]`).forEach(t=>{t.onclick=()=>{St(!xt()),t.setAttribute(`aria-pressed`,String(xt())),t.textContent=xt()?`Włącz dźwięk`:`Wycisz dźwięk`,e.querySelectorAll(`[data-listen]`).forEach(e=>{e.disabled=xt()})}}),e.querySelectorAll(`[data-listen]`).forEach(e=>{e.onclick=()=>wt(e.dataset.listen??``)})},l=e=>`url("/emi-math/dreambound/${e}")`;e.style.setProperty(`--dream-sky`,l(`sky.webp`)),e.style.setProperty(`--dream-portraits`,l(`portraits.webp`)),e.style.setProperty(`--dream-spells`,l(`spells.webp`)),e.style.setProperty(`--dream-gold-crest`,l(`gold-crest.webp`));let u=t,d=r??we(),f=I(n)?[...n]:[...te],p=[...f],m=()=>globalThis.crypto?.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`,h=`mimi`,g=!1,_=!1,v=!1,y=e=>{let t=o(e);v=t===null,t&&(d=t)},b=null,x=!1,S=`all`,C=`all`,w=()=>{Ct(),b?.(),b=null},T=e=>{w(),_=e;let t=e?se():B(Math.floor(Math.random()*4294967296),f,h);_||(t.duelId=m(),u=t,y(t)),E(t)},E=t=>{w(),e.replaceChildren(),b=ar(e,t,e=>{_||(u=e,y(e))},A,d.golden)},D=(e,t)=>`<section class="dream-menu"><div class="dream-menu__stars" aria-hidden="true">✦　 ·　 ✧　 ·　 ✦</div><div class="dream-menu__card dream-menu__card--wide"><p class="dream-menu__eyebrow">✧ Kraina snów ✧</p><h1>${e}</h1>${t}</div></section>`,O={bubu:`🍯`,piko:`↗`,yuki:`❄`,nori:`✚`,aura:`✦`,iskierka:`🌱`,luna:`☾`},k={bubu:`Bubu lubi gromadzić stworzenia przy jednym źródle. Możesz powalczyć o pozostałe źródła.`,piko:`Piko lubi przemieszczać stworzenia tam, gdzie pomogą zdobyć przewagę. Obserwuj sąsiednie źródła.`,yuki:`Yuki lubi osłabiać przeciwne stworzenia. Tarcza może zatrzymać osłabienie.`,nori:`Nori lubi wzmacniać swoich przyjaciół. Zwróć uwagę na stworzenia przy tym samym źródle.`,aura:`Aura lubi zaklęcia i magię. Obserwuj, jak zmienia się moc stworzeń.`,iskierka:`Iskierka lubi stworzenia, które rosną po punktowaniu. Sprawdzaj ich moc po każdej ocenie źródeł.`,luna:`Luna lubi łączyć różne umiejętności. Przyjrzyj się kartom i planuj kilka ruchów naprzód.`};function A(){w(),x||(v&&u&&y(u),e.innerHTML=D(`Dreambound`,`${v?`<p role="alert">Nie udało się zapisać pojedynku. Sprawdź miejsce na zapis i spróbuj ponownie.</p><button data-dream="retry">Spróbuj zapisać ponownie</button>`:``}<p class="dream-menu__subtitle">Magiczny pojedynek w Krainie Snów</p><p>Fragmenty: ${d.fragment}/2 · Dwa fragmenty dają wybór karty.</p><div class="dream-menu__portraits" aria-hidden="true"><i></i><span>✦</span><i></i></div><div class="dream-menu__actions dream-menu__actions--main"><button data-dream="resume" ${!u||u.phase===`finished`?`hidden`:``}>✦ Kontynuuj pojedynek</button>${d.pending.length?`<button data-dream="reward">🎁 Odbierz prezent</button>`:``}<button data-dream="duels">⚔ Pojedynki</button><button data-dream="atlas">✧ Atlas kart${d.newCards.length?` · nowe: ${d.newCards.length}`:``}</button><button data-dream="deck">▤ Moja talia</button><button data-dream="tutorial">☼ Nauka gry</button><button class="dream-menu__back" data-dream="back">← Wróć na wyspę</button></div>`),e.querySelector(`[data-dream="retry"]`)?.addEventListener(`click`,A),e.querySelector(`[data-dream="resume"]`).onclick=()=>{u&&(_=!1,u.duelId||(u={...u,duelId:m(),opponent:u.opponent??`mimi`},y(u)),E(u))},e.querySelector(`[data-dream="reward"]`)?.addEventListener(`click`,()=>L()),e.querySelector(`[data-dream="duels"]`).onclick=z,e.querySelector(`[data-dream="atlas"]`).onclick=()=>ie(!1),e.querySelector(`[data-dream="deck"]`).onclick=()=>{p=[...f],ie(!0)},e.querySelector(`[data-dream="tutorial"]`).onclick=()=>T(!0),e.querySelector(`[data-dream="back"]`).onclick=()=>{w(),s()})}function ee(e,t=!1){let n=ut(e,`/emi-math/`);return{id:e,name:br[e],cost:N[e].cost,...N[e].power===void 0?{}:{power:N[e].power},effect:an[e],gold:t,...n?{artUrl:n}:{sprite:Sr[e],spell:N[e].power===void 0}}}let P=null;function L(t=new Set,n){let r=d.pending[0];if(!r)return A();let a=r.cards??[],o=JSON.stringify([r.id,a,!!r.gold]);P&&P.key===o||(P={key:o,revealed:new Set});let s=P;w(),e.innerHTML=dr({...r.signature&&r.opponent?{rewardId:r.opponent,rewardName:br[r.opponent]}:{},cards:a.map(e=>ee(e,!!r.gold)),revealed:s.revealed,flipping:t,...s.detailId?{detailId:s.detailId}:{},...s.error?{error:s.error}:{}}),c(),e.querySelectorAll(`[data-reward-reveal]`).forEach(e=>{e.onclick=()=>{let t=Number(e.dataset.rewardReveal);if(!Number.isInteger(t)||t<0||t>=a.length||s.revealed.has(t))return;s.revealed.add(t);let n=a.findIndex((e,t)=>!s.revealed.has(t));L(new Set([t]),n>=0?`[data-reward-reveal="${n}"]`:`[data-reward-card="${a[t]}"]`)}}),e.querySelector(`[data-reward-reveal-all]`)?.addEventListener(`click`,()=>{let e=new Set(a.map((e,t)=>t).filter(e=>!s.revealed.has(e)));e.forEach(e=>s.revealed.add(e)),L(e,`[data-reward-card]`)}),e.querySelectorAll(`[data-reward-card]`).forEach(e=>{e.onclick=()=>{let t=e.dataset.rewardCard;s.revealed.size===a.length&&a.includes(t)&&(s.detailId=t,delete s.error,L(new Set,`[data-reward-detail-back]`))}}),e.querySelector(`[data-reward-detail-back]`)?.addEventListener(`click`,()=>{let e=s.detailId;delete s.detailId,delete s.error,L(new Set,e?`[data-reward-card="${e}"]`:`[data-reward-card]`)}),e.querySelector(`[data-reward-confirm]`)?.addEventListener(`click`,()=>{let e=s.detailId;if(!e||P!==s||d.pending[0]!==r)return;let t=ct(d,r.id,e);t!==d&&i(t)?(d=t,P=null,ne(e,r.signature?r.opponent:null,!!r.gold)):(s.error=`Nie udało się zapisać prezentu. Spróbuj ponownie.`,L(new Set,`[data-reward-confirm]`))}),e.querySelector(`[data-dream="back"]`)?.addEventListener(`click`,A),n&&e.querySelector(n)?.focus()}function ne(t,n,r){w();let i=[...new Set([...!r||!f.includes(t)?[t]:[],...n&&d.owned.includes(n)?[n]:[]])];e.innerHTML=D(`Prezent jest Twój!`,`<p>${r?`Złota karta jest w kolekcji.`:`Karta jest w kolekcji.`} ${i.length?`Możesz teraz zamienić jedną kartę w talii.`:`Twoja talia już zawiera tę kartę.`}</p><div class="dream-menu__actions">${i.map(e=>`<button data-swap-incoming="${e}">Zamień w talii: ${br[e]}</button>`).join(``)}<button data-dream="back">← Wróć do menu</button></div>`),e.querySelectorAll(`[data-swap-incoming]`).forEach(e=>e.onclick=()=>R(e.dataset.swapIncoming)),e.querySelector(`[data-dream="back"]`).onclick=A}function R(t,n,r=``){w();let i=[...new Set(f)].filter(e=>{if(e===t)return!1;let n=[...f];return n[n.indexOf(e)]=t,I(n)});e.innerHTML=fr({incoming:ee(t,d.golden.includes(t)),outgoing:i.map(e=>ee(e,d.golden.includes(e))),deckSize:f.length,...n?{selectedId:n}:{}}),c(),e.querySelector(`[data-swap-error]`).textContent=r,e.querySelectorAll(`[data-swap-out]`).forEach(e=>e.onclick=()=>R(t,e.dataset.swapOut)),e.querySelector(`[data-swap-cancel]`).onclick=A,e.querySelector(`[data-swap-confirm]`).onclick=()=>{if(!n||!d.owned.includes(t))return;let e=[...f];e[e.indexOf(n)]=t;let r=F(e);if(r.length)return R(t,n,r.join(` `));if(!a(e))return R(t,n,`Nie udało się zapisać talii. Spróbuj ponownie.`);f=e,A()}}function z(){w();let t=[`Słodkie Wzgórza`,`Miodowy Las`,`Podniebne Wyspy`,`Kryształowa Zima`,`Perłowa Laguna`,`Biblioteka Gwiazd`,`Dolina Smoków`,`Księżycowy Pałac`],n=[`Współpraca`,`Siła`,`Ruch`,`Osłabianie`,`Wzmacnianie sąsiadów`,`Zaklęcia`,`Rosnące stworzenia`,`Połączone strategie`];e.innerHTML=yr({seals:et(d),baseUrl:`/emi-math/`,opponents:M.map((e,r)=>({id:e,name:br[e],region:t[r],open:nt(d,e),defeated:d.defeated.includes(e),missingSeals:tt(d,e),rewardName:br[e],description:n[r],portraitUrl:dt(e,`/emi-math/`)}))}),e.querySelectorAll(`[data-map-start]`).forEach(e=>e.onclick=()=>{let t=e.dataset.mapStart;nt(d,t)&&(h=t,re())}),e.querySelectorAll(`[data-map-locked]`).forEach(t=>t.onclick=()=>{let n=t.dataset.mapLocked,r=Te.includes(n)?`Najpierw pokonaj Mimi.`:n===`luna`?`Zbierz 4 pieczęcie z 6. Masz już ${et(d)}.`:tt(d,n)===1?`Wygraj jeszcze jeden pojedynek z kimś nowym z pierwszej trójki.`:`Pokonaj dwoje z tej trójki: Bubu, Piko, Yuki.`,i=e.querySelector(`[data-map-message]`);i||(i=document.createElement(`p`),i.dataset.mapMessage=``,i.setAttribute(`role`,`status`),e.querySelector(`.dbv-map__head`).after(i)),i.textContent=r}),e.querySelector(`[data-dream="back"]`).onclick=A}function re(){w();let t={mimi:`Współpraca`,bubu:`Grupowanie stworzeń`,piko:`Ruch`,yuki:`Osłabianie`,nori:`Wzmacnianie sąsiadów`,aura:`Zaklęcia`,iskierka:`Rosnące stworzenia`,luna:`Połączone strategie`},n=xr.filter(e=>(e===h||rt(e)===h)&&!d.owned.includes(e));e.innerHTML=D(`Pojedynki`,`<div class="dream-opponent"><div class="dream-opponent__portrait" aria-hidden="true" style="background-image:url('${dt(h,`/emi-math/`)}');background-size:cover;background-position:center"></div><div><h2>${br[h]}</h2><p>${t[h]} · 9 rund</p><p>Do zdobycia w tej krainie: ${n.length?n.map(e=>br[e]).join(`, `):`wszystkie wzory zdobyte`}</p><p>Twoja talia: ${f.length} kart</p></div></div><div class="dream-preview-audio">${tn(`rounds`,`Posłuchaj o rundach`)}${nn()}</div>${h===`mimi`?``:`<aside class="dream-bubu-tip"><span class="dream-bubu-tip__icon" aria-hidden="true">${O[h]}</span><div><strong>Taktyka ${br[h]}</strong><p>${k[h]}</p></div></aside>`}<div class="dream-menu__actions">${v?`<p>Najpierw ponów zapis poprzedniego pojedynku w menu.</p>`:``}<button data-dream="fight" ${v?`disabled`:``}>⚔ Rozpocznij pojedynek</button><button data-dream="edit">▤ Zmień talię</button><div class="dream-menu__confirm" hidden><p>Rozpocząć nowy pojedynek? Obecny pojedynek zostanie zastąpiony.</p><button data-dream="confirm">Tak, nowy pojedynek</button><button data-dream="cancel">Zachowaj obecny</button></div><button class="dream-menu__back" data-dream="back">← Powrót</button></div>`),c(),e.querySelector(`[data-dream="fight"]`).onclick=()=>{u&&u.phase!==`finished`?e.querySelector(`.dream-menu__confirm`).hidden=!1:T(!1)},e.querySelector(`[data-dream="confirm"]`).onclick=()=>T(!1),e.querySelector(`[data-dream="cancel"]`).onclick=()=>{e.querySelector(`.dream-menu__confirm`).hidden=!0},e.querySelector(`[data-dream="edit"]`).onclick=()=>{p=[...f],ie(!0,!0)},e.querySelector(`[data-dream="back"]`).onclick=z}function ie(t,n=!1){let r=e.scrollTop;w();let i=e=>(t?p:f).filter(t=>t===e).length,o=xr.filter(e=>(!t||d.owned.includes(e))&&(S===`all`||S===`creature`==(N[e].power!==void 0))&&(C===`all`||N[e].cost===Number(C))),s=F(p);e.innerHTML=D(t?`Moja talia`:`Atlas kart`,`${g?`<p role="alert">Nie udało się zapisać talii. Sprawdź miejsce na zapis i spróbuj ponownie.</p>`:``}<p class="dream-menu__subtitle">${t?`Ułóż 16 kart · ${p.length}/16`:`Wzory: ${d.owned.length}/48 · Złote: ${d.golden.length}/48`}</p><div class="dream-filters"><label>Rodzaj <select data-filter="type"><option value="all">Wszystkie</option><option value="creature">Stworzenia</option><option value="spell">Zaklęcia</option></select></label><label>Mana <select data-filter="mana"><option value="all">Każda</option>${[1,2,3,4].map(e=>`<option value="${e}">${e}</option>`).join(``)}</select></label></div>${t?`<div class="dream-chart" aria-label="Liczba kart według kosztu many">${[1,2,3,4].map(e=>`<span>${e} ✦ <b>${p.filter(t=>N[t].cost===e).length}</b></span>`).join(``)}</div>`:``}<div class="dream-collection-layout ${t?`dream-collection-layout--edit`:``}"><div class="dream-collection">${o.map(e=>d.owned.includes(e)?`<article class="dream-collection__card ${d.golden.includes(e)?`dream-golden`:``}"><button class="dream-collection__inspect" data-inspect="${e}" aria-label="Obejrzyj kartę ${br[e]}">${Cr(e)}<strong>${br[e]}${d.newCards.includes(e)?` · Nowa`:``}${d.golden.includes(e)?` ✨ Złota`:``}</strong><small>✦ ${N[e].cost} ${N[e].power===void 0?`· Zaklęcie`:`· Moc ${N[e].power}`}</small><small>W talii: ${i(e)}/2</small></button>${t?`<div class="dream-collection__controls"><button data-remove="${e}" ${i(e)===0?`disabled`:``} aria-label="Usuń ${br[e]}">−</button><button data-add="${e}" ${i(e)>=2||p.length>=16?`disabled`:``} aria-label="Dodaj ${br[e]}">+</button></div>`:``}</article>`:`<button class="dream-collection__card dream-locked" data-inspect-locked="${e}" aria-label="Nieodkryta karta, źródło: ${Object.hasOwn(j,e)?br[j[e].source]:br.mimi}">${Cr(e)}<strong>Nieodkryta</strong><small>Kraina: ${Object.hasOwn(j,e)?br[j[e].source]:br.mimi}</small></button>`).join(``)}</div>${t?`<aside class="dream-deck-list"><h2>Twoja talia</h2><p>${p.length} / 16 kart</p>${xr.filter(e=>i(e)).map(e=>`<div><span>${br[e]}</span><b>✦ ${N[e].cost} · ${i(e)}×</b></div>`).join(``)}</aside>`:``}</div>${t?`<div class="dream-validation" role="status">${s.length?s.map(e=>`<p>${e}</p>`).join(``):`<p>✦ Talia jest gotowa do gry!</p>`}</div>`:``}<div class="dream-menu__actions dream-collection__actions">${t?`<button data-dream="save" ${s.length?`disabled`:``}>Zapisz talię</button><button data-dream="reset">Przywróć talię początkową</button>`:``}<button class="dream-menu__back" data-dream="back">← ${t?`Anuluj`:`Powrót`}</button></div><div class="dream-inspect" hidden></div>`),e.scrollTop=r;let c=e.querySelector(`[data-filter="type"]`),l=e.querySelector(`[data-filter="mana"]`);c.value=S,l.value=C,c.onchange=()=>{S=c.value,ie(t,n)},l.onchange=()=>{C=l.value,ie(t,n)},e.querySelectorAll(`[data-inspect-locked]`).forEach(t=>t.onclick=()=>{let n=t.dataset.inspectLocked,r=n===`mimi`?`mimi`:rt(n)??(M.includes(n)?n:`mimi`),i=e.querySelector(`.dream-inspect`);i.hidden=!1,i.innerHTML=`<div class="dream-inspect__panel" role="dialog" aria-modal="true"><button class="dream-inspect__close" aria-label="Zamknij">×</button><h2>Nieodkryta karta</h2><p>${M.includes(n)?`Pokonaj ${br[r]}, aby zdobyć tę kartę.`:`Szukaj tej karty w nagrodach krainy ${br[r]}.`}</p></div>`,i.querySelector(`.dream-inspect__close`).onclick=()=>{i.hidden=!0}}),e.querySelectorAll(`[data-inspect]`).forEach(e=>e.onclick=()=>ae(e.dataset.inspect)),e.querySelectorAll(`[data-add]`).forEach(e=>e.onclick=()=>{p.push(e.dataset.add),ie(t,n)}),e.querySelectorAll(`[data-remove]`).forEach(e=>e.onclick=()=>{p.splice(p.indexOf(e.dataset.remove),1),ie(t,n)}),t&&(e.querySelector(`[data-dream="save"]`).onclick=()=>{I(p)&&(a(p)?(f=[...p],g=!1,n?re():A()):(g=!0,ie(!0,n)))},e.querySelector(`[data-dream="reset"]`).onclick=()=>{p=[...te],ie(!0,n)}),e.querySelector(`[data-dream="back"]`).onclick=()=>n?re():A()}function ae(t){if(d.newCards.includes(t)){let e={...d,newCards:d.newCards.filter(e=>e!==t)};i(e)&&(d=e)}let n=e.querySelector(`.dream-inspect`);n.hidden=!1,n.innerHTML=`<div class="dream-inspect__panel ${d.golden.includes(t)?`dream-golden`:``}" role="dialog" aria-modal="true" aria-label="${br[t]}"><button class="dream-inspect__close" aria-label="Zamknij">×</button><div class="dream-inspect__artframe">${Cr(t)}</div><h2>${br[t]}</h2><p>✦ ${N[t].cost} many ${N[t].power===void 0?`· Zaklęcie`:`· ${N[t].power} mocy`}</p><p>${an[t]}</p>${t===`dragon`?`<div class="dream-dragon-forms">${[4,8,9].map((e,n)=>`<div>${Cr(t,e)}<small>${[`0–4`,`5–9`,`10+`][n]} mocy</small></div>`).join(``)}</div>`:``}<div class="dream-inspect__audio">${rn(t)?tn(t,`Posłuchaj`):``}<button class="dream-inspect__mute" data-toggle-mute aria-pressed="${xt()}">${xt()?`Włącz dźwięk`:`Wycisz dźwięk`}</button></div></div>`;let r=()=>{Ct(),n.hidden=!0};n.querySelector(`.dream-inspect__close`).onclick=r,n.onclick=e=>{e.target===n&&r()},c()}return A(),()=>{x=!0,w();let t=document;try{document.fullscreenElement===e?document.exitFullscreen().catch(()=>void 0):t.webkitFullscreenElement===e&&Promise.resolve(t.webkitExitFullscreen?.()).catch(()=>void 0)}catch{}e.replaceChildren()}}var G=`#432D51`,Tr=(e,t)=>`<svg style="width:${t}px;height:${t}px;stroke:none;stroke-width:1" xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" viewBox="0 0 64 64" fill="none" aria-hidden="true">${e}</svg>`,Er=`<path d="M17 23c2-7 8-11 15-12" stroke="#fff8ec" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,ei=(e=36)=>`<ellipse cx="25" cy="${e}" rx="1.7" ry="2.3" fill="${G}"/><ellipse cx="39" cy="${e}" rx="1.7" ry="2.3" fill="${G}"/><path d="M28 42q4 4 8 0" stroke="${G}" stroke-width="2" stroke-linecap="round"/><ellipse cx="19" cy="41" rx="3" ry="1.8" fill="#ff647c" opacity=".55"/><ellipse cx="45" cy="41" rx="3" ry="1.8" fill="#ff647c" opacity=".55"/>`,ti=(e,t=``)=>`<ellipse cx="32" cy="51" rx="22" ry="7" fill="${G}" opacity=".12"/><path d="M11 35c0-14 9-24 21-24s21 10 21 24c0 12-9 20-21 20S11 47 11 35Z" fill="${e}" stroke="${G}" stroke-width="2.5"/><path d="M17 35c0-10 6-17 15-17s15 7 15 17c0 8-7 14-15 14s-15-6-15-14Z" fill="#fff8ec" opacity=".18"/>${Er}${ei()}${t}`,ni={mango:`#f6bd35`,blueberry:`#9274db`,matcha:`#80bd51`},ri={mango:`#efd7a7`,blueberry:`#cbbddd`,matcha:`#c8dcb3`},ii=`<path d="M21 37q4-5 8 0m7 0q4-5 8 0" fill="none" stroke="${G}" stroke-width="2.3" stroke-linecap="round"/><path d="M29 43q3 2 6 0" fill="none" stroke="${G}" stroke-width="1.5" stroke-linecap="round"/>`,ai=`<ellipse cx="25" cy="35" rx="1.8" ry="2.5" fill="${G}"/><ellipse cx="39" cy="35" rx="1.8" ry="2.5" fill="${G}"/><path d="M28 41q4 5 8 0" fill="none" stroke="${G}" stroke-width="2" stroke-linecap="round"/><ellipse cx="19" cy="41" rx="3.4" ry="2" fill="#f07886" opacity=".7"/><ellipse cx="45" cy="41" rx="3.4" ry="2" fill="#f07886" opacity=".7"/>`,oi=e=>e===`mango`?`<path d="M32 14q-1-9 8-11 2 8-8 11Z" fill="#5ebd73" stroke="${G}" stroke-width="1.5"/>`:e===`blueberry`?`<circle cx="49" cy="17" r="6" fill="#6750b1" stroke="${G}" stroke-width="1.5"/><circle cx="54" cy="25" r="5" fill="#8068c9" stroke="${G}" stroke-width="1.5"/><path d="m47 14 2 2 2-2m1 9 2 2 2-2" fill="none" stroke="#ddd1ff" stroke-width="1.3"/>`:`<path d="M38 16q5-10 14-7-2 9-14 7Zm-2 1Q29 8 22 13q5 8 14 6Z" fill="#67bd72" stroke="${G}" stroke-width="1.5"/><path d="m36 17 10-7m-10 7-8-4" stroke="#d8f4b0" stroke-width="1.2"/>`;function si(e,t,n){let r=t?ni[e]:ri[e];return Tr(`${t?`<ellipse cx="32" cy="53" rx="23" ry="6" fill="#432d51" opacity=".13"/><path d="M10 38c0-16 9-27 22-27s22 11 22 27c0 12-9 18-22 18S10 50 10 38Z" fill="${r}" stroke="${G}" stroke-width="2.5"/><path d="M16 37c0-11 7-19 16-19s16 8 16 19c0 8-7 13-16 13s-16-5-16-13Z" fill="#fff8ec" opacity=".13"/><path d="M18 29q4-11 13-12" stroke="#fff8ec" stroke-width="4" stroke-linecap="round" opacity=".82"/>${ai}`:`<ellipse cx="32" cy="52" rx="24" ry="5" fill="#432d51" opacity=".1"/><path d="M8 40q0-12 11-15 2-12 13-12t13 12q11 3 11 15 0 12-24 12T8 40Z" fill="${r}" stroke="${G}" stroke-width="2.5"/><path d="M13 38q3-10 10-10 2-9 9-9t9 9q7 0 10 10" fill="none" stroke="#fff8ec" stroke-width="2" opacity=".65"/><path d="M16 39q4-3 8 0m16 0q4-3 8 0" fill="none" stroke="#b78c7d" stroke-width="1.3" opacity=".45"/>${ii}`}${oi(e)}`,Math.max(1,Math.round(n)))}var ci={mango:e=>Tr(ti(ni.mango,oi(`mango`)),e),blueberry:e=>Tr(ti(ni.blueberry,oi(`blueberry`)),e),matcha:e=>Tr(ti(ni.matcha,oi(`matcha`)),e),panda:e=>Tr(`<circle cx="32" cy="32" r="25" fill="#fff8ec" stroke="${G}" stroke-width="2.5"/><ellipse cx="21" cy="29" rx="7" ry="9" fill="${G}" transform="rotate(-25 21 29)"/><ellipse cx="43" cy="29" rx="7" ry="9" fill="${G}" transform="rotate(25 43 29)"/><circle cx="23" cy="31" r="2" fill="#fff8ec"/><circle cx="41" cy="31" r="2" fill="#fff8ec"/><ellipse cx="32" cy="38" rx="3" ry="2" fill="${G}"/><path d="M28 42q4 4 8 0" stroke="${G}" stroke-width="2" stroke-linecap="round"/><ellipse cx="14" cy="39" rx="4" ry="2" fill="#ff647c" opacity=".55"/><ellipse cx="50" cy="39" rx="4" ry="2" fill="#ff647c" opacity=".55"/><circle cx="17" cy="10" r="6" fill="${G}"/><circle cx="47" cy="10" r="6" fill="${G}"/>`,e),kitten:e=>Tr(`<path d="M12 25 10 8l15 9q7-3 14 0l15-9-2 17c4 5 5 11 3 17-3 9-12 13-22 13s-19-4-22-13c-2-6-1-12 1-17Z" fill="#ffccbd" stroke="${G}" stroke-width="2.5"/><path d="m15 17 8 4-7 5Zm34 0-8 4 7 5Z" fill="#ff647c"/><ellipse cx="24" cy="34" rx="2" ry="3" fill="${G}"/><ellipse cx="40" cy="34" rx="2" ry="3" fill="${G}"/><path d="m29 40 3 2 3-2m-3 2q-2 5-6 2m6-2q2 5 6 2" stroke="${G}" stroke-width="2" stroke-linecap="round"/><ellipse cx="17" cy="39" rx="3" ry="2" fill="#ff647c"/><ellipse cx="47" cy="39" rx="3" ry="2" fill="#ff647c"/>`,e),steamer:e=>Tr(`<ellipse cx="32" cy="50" rx="25" ry="7" fill="#b77855" stroke="${G}" stroke-width="2"/><path d="M8 31h48v13c0 7-10 11-24 11S8 51 8 44Z" fill="#ffcc42" stroke="${G}" stroke-width="2.5"/><path d="M8 30c0-8 10-13 24-13s24 5 24 13-10 13-24 13S8 38 8 30Z" fill="#e9a75b" stroke="${G}" stroke-width="2.5"/><path d="M18 28q2-8 9-8m3-4v-5m10 5q0-5 4-7" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="31" r="2" fill="#fff8ec"/>`,e),packing:e=>Tr(`<path d="M8 20 32 8l24 12v28L32 60 8 48Z" fill="#fff8ec" stroke="${G}" stroke-width="2.5"/><path d="M8 20l24 13 24-13M32 33v27" stroke="${G}" stroke-width="2.5"/><path d="m19 25 13 7 13-7v14L32 46 19 39Z" fill="#ff647c"/><path d="M23 32c0-4 3-7 7-7 4 0 7 3 7 7v7H23Z" fill="#ffcc42"/>`,e),counter:e=>Tr(`<path d="M9 24h46v31H9Z" fill="#ff647c" stroke="${G}" stroke-width="2.5"/><path d="M6 22q0-4 5-4h42q5 0 5 4v7H6Z" fill="#ffcc42" stroke="${G}" stroke-width="2.5"/><rect x="14" y="34" width="18" height="12" rx="3" fill="#35c9da" stroke="${G}" stroke-width="2"/><path d="M38 37h10m-10 6h7" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="15" r="8" fill="#fff8ec" stroke="${G}" stroke-width="2"/><path d="M46 10v10m-3-7h4q3 0 0 3h-4" stroke="#ffaa26" stroke-width="2"/>`,e),coin:e=>Tr(`<circle cx="32" cy="32" r="24" fill="#ffcc42" stroke="${G}" stroke-width="2.5"/><circle cx="32" cy="32" r="17" fill="#ffdf70" stroke="#ff9e26" stroke-width="2"/><path d="M38 23q-2-3-6-3-6 0-6 5 0 4 6 5t6 5q0 5-6 5-4 0-7-3m7-21v25" stroke="#c77826" stroke-width="3" stroke-linecap="round"/>${Er}`,e),hand:e=>Tr(`<path d="M21 53V34q0-4 4-4t4 4V18q0-4 4-4t4 4v14-7q0-4 4-4t4 4v9-5q0-4 4-4t4 4v14q0 13-13 13H31q-7 0-10-7Z" fill="#ffccbd" stroke="${G}" stroke-width="2.5"/><path d="M8 19q5-7 11 0m-9-8 2-4m10 9 4-3" stroke="#ff647c" stroke-width="2.5" stroke-linecap="round"/><circle cx="13" cy="25" r="2" fill="#ffcc42"/>`,e),hint:e=>Tr(`<path d="M32 8a17 17 0 0 0-10 31v6h20v-6A17 17 0 0 0 32 8Z" fill="#ffcc42" stroke="${G}" stroke-width="2.5"/><path d="M24 50h16m-13 5h10M32 17v13m-5-7 5 7 5-7" stroke="${G}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="m17 14-3-3m33 3 3-3" stroke="#ff647c" stroke-width="3" stroke-linecap="round"/>`,e),undo:e=>Tr(`<path d="M19 24H8l11-11" stroke="#35c9da" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 24h23a15 15 0 1 1-13 22" stroke="${G}" stroke-width="5" stroke-linecap="round"/>`,e),check:e=>Tr(`<circle cx="32" cy="32" r="25" fill="#63d69a" stroke="${G}" stroke-width="2.5"/><path d="m18 32 9 9 20-21" stroke="#fff8ec" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,e),home:e=>Tr(`<path d="m6 29 26-21 26 21" stroke="${G}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 27v27h38V27L32 12Z" fill="#ffcc42" stroke="${G}" stroke-width="2.5"/><path d="M27 54V38h11v16" fill="#ff647c" stroke="${G}" stroke-width="2.5"/><rect x="17" y="34" width="7" height="8" rx="2" fill="#35c9da"/>`,e),sound:e=>Tr(`<path d="M9 26h10l13-11v34L19 38H9Z" fill="#35c9da" stroke="${G}" stroke-width="2.5" stroke-linejoin="round"/><path d="M39 24q9 8 0 16m5-23q17 15 0 30" stroke="#ff647c" stroke-width="3" stroke-linecap="round"/>`,e),mute:e=>Tr(`<path d="M9 26h10l13-11v34L19 38H9Z" fill="#35c9da" stroke="${G}" stroke-width="2.5" stroke-linejoin="round"/><path d="m40 25 14 14m0-14L40 39" stroke="#ff647c" stroke-width="4" stroke-linecap="round"/>`,e),close:e=>Tr(`<circle cx="32" cy="32" r="25" fill="#ff647c" stroke="${G}" stroke-width="2.5"/><path d="m22 22 20 20m0-20L22 42" stroke="#fff8ec" stroke-width="5" stroke-linecap="round"/>`,e),tray:e=>Tr(`<path d="M7 34h50l-5 18H12Z" fill="#35c9da" stroke="${G}" stroke-width="2.5"/><path d="M11 33q3-13 10-13t10 13m2 0q3-13 10-13t10 13" fill="#ffcc42" stroke="${G}" stroke-width="2.5"/><path d="M16 43h32" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/>`,e),heart:e=>Tr(`<path d="M32 53 10 32C-2 18 17 5 29 18l3 4 4-4C48 5 66 18 54 32Z" fill="#ff647c" stroke="${G}" stroke-width="2.5"/><path d="M18 22q2-5 7-4" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/>`,e),plus:e=>Tr(`<circle cx="32" cy="32" r="25" fill="#63d69a" stroke="${G}" stroke-width="2.5"/><path d="M32 18v28M18 32h28" stroke="#fff8ec" stroke-width="6" stroke-linecap="round"/>`,e),star:e=>Tr(`<path d="m32 5 7 18 19 1-15 12 5 20-16-11-16 11 5-20L6 24l19-1Z" fill="#ffcc42" stroke="${G}" stroke-width="2.5" stroke-linejoin="round"/><path d="m31 15 3 9" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/>`,e)};function li(e,t=40){return ci[e]?.(Math.max(1,Math.round(t)))??Tr(`<circle cx="32" cy="32" r="24" fill="#fff8ec" stroke="${G}" stroke-width="3"/><path d="M21 22h22v20H21z" stroke="#ff647c" stroke-width="3"/><path d="m22 23 10 9 10-9" stroke="#35c9da" stroke-width="3"/>`,Math.max(1,Math.round(t)))}var ui=[`mango`,`blueberry`,`matcha`],di=[1,2,5,10],fi=e=>e.coins.reduce((e,t)=>e+t,0),pi={mango:2,blueberry:3,matcha:5},mi=e=>ui.reduce((t,n)=>t+e.wanted[n]*pi[n],0),hi=(e,t,n)=>({id:e,customer:t,wanted:n,status:`register`,coins:[],box:[]}),gi={mango:`goMango`,blueberry:`goBlueberry`,matcha:`goMatcha`,counter:`goCounter`,packing:`goPacking`,steamer:`goSteamer`},_i=(e,t)=>e.filter(e=>e.flavor===t).length;function vi(e,t,n=`play`){let{station:r,orders:i,tray:a,steamer:o}=e,s=e.hintLevel>0,c=(e,n)=>({target:e,cue:n,hand:s||t===0,highlight:s||t<3,narrate:s||t<2}),l=(e,t)=>c(`[data-action="${e}"]`,t),u=(e,t=gi[e])=>c(`.r-nav [data-station="${e}"]`,t),d=(e,t)=>c(`[data-bao-id="${e.id}"]`,t);if(n===`welcome`)return c(`[data-customer="panda"]`,`welcome`);if(n===`register`)return u(`counter`,`toRegister`);let f=i.find(t=>t.id===e.selectedOrderId);if(f.status===`served`){let e=i.find(e=>e.status!==`served`);return e?c(`[data-order-id="${e.id}"]`,`nextTicket`):{target:``,cue:`finish`,hand:!1,highlight:!1,narrate:!1}}if(f.status===`change`)return r===`counter`?{...c(`.r-change-card .r-coins`,`change`),hand:!1}:u(`counter`);if(f.status===`register`&&f.special&&!f.proposalConfirmed)return r===`counter`?{...c(`.r-proposal-rows`,f.special===`budget`?`budgetRequest`:f.special===`distinct`?`distinctRequest`:`equalRequest`),hand:!1}:u(`counter`);if(f.status===`register`)return r===`counter`?e.feedback===`price-low`||e.feedback===`price-high`?c(`.r-coins`,e.feedback===`price-low`?`low`:`high`):f.coins.length?l(`check-price`,`checkPrice`):c(`.r-coins`,`price`):u(`counter`,`toRegister`);let p=e=>f.wanted[e]-_i(f.box,e);if(ui.every(e=>p(e)===0))return r===`counter`?l(`check-order`,`ready`):u(`counter`);let m=f.box.find(e=>p(e.flavor)<0),h=a.length===6&&o.length===10;if(m&&!h)return r===`packing`?d(m,`extra`):u(`packing`);let g=o.find(e=>e.cooked&&p(e.flavor)>0);if(g)return r===`packing`?d(g,`pack`):u(`packing`);let _=o.some(e=>!e.cooked&&p(e.flavor)>0),v=a.find(e=>p(e.flavor)>_i(o,e.flavor)),y=ui.find(e=>p(e)>_i(a,e)+_i(o,e));if(r===`steamer`&&v&&o.length<10)return d(v,`load`);if(r===`steamer`&&_)return l(`cook`,`heat`);if(y&&a.length<6&&o.length<10)return r===y?l(`collect`,y):u(y);if(_||v&&o.length<10)return u(`steamer`);let b=i.filter(e=>e.status===`preparing`),x=e=>_i(a,e.flavor)+_i(o,e.flavor)>b.reduce((t,n)=>t+Math.max(0,n.wanted[e.flavor]-_i(n.box,e.flavor)),0);if(o.length===10&&!h){let e=o.find(x)??o.find(e=>p(e.flavor)<=0)??o[0];return r===`steamer`?d(e,`steamerFull`):u(`steamer`)}let S=a.find(x)??a.find(e=>p(e.flavor)<=0)??a[0];return r===S.flavor?d(S,`return`):u(S.flavor)}var K=(e,t,n=0)=>({mango:e,blueberry:t,matcha:n}),yi={opening:[[[K(1,0)],[K(2,1)],[K(2,2)]],[[K(1,1)],[K(1,1,1)],[K(2,1,1)]],[[K(1,1)],[K(2,0,1)],[K(2,0,2)]],[[K(0,1)],[K(1,2)],[K(2,2)]]],friends:[[[K(1,0),K(0,1)],[K(2,1),K(1,1,1)],[K(3,2),K(2,1,1)]],[[K(1,1),K(1,0)],[K(2,1),K(1,2),K(1,0)],[K(2,1,1),K(1,2,1),K(2,1)]],[[K(1,1),K(0,1)],[K(1,1,1),K(2,1),K(1,0)],[K(2,1,1),K(2,2),K(1,2)]],[[K(1,0),K(1,1)],[K(2,1),K(1,1,1)],[K(2,2),K(2,1,1),K(1,2)]]],savings:[[[K(1,0)],[K(2,1)],[K(3,1)]],[[K(0,1)],[K(1,2)],[K(2,1,1)]],[[K(2,0)],[K(1,1)],[K(2,2)]],[[K(1,0)],[K(3,0)],[K(3,2)]]],mystery:[[[K(1,0)],[K(1,1)],[K(2,1)]],[[K(0,1)],[K(2,1)],[K(3,2)]],[[K(1,1)],[K(2,2)],[K(3,3)]],[[K(1,0)],[K(2,1)],[K(2,2,1)]]]},bi=[`panda`,`kitten`,`rabbit`,`fox`],xi={opening:[`Pierwszy kęs`,`Mieszanka smaków`,`Zielona niespodzianka`,`Jagodowy finał`],friends:[`Wspólny stół`,`Pora na dokładkę`,`Trzy pudełka`,`Uczta przyjaciół`],savings:[`Monety do skarbonki`,`Drobna reszta`,`Pełna kieszeń`,`Złota dostawa`],mystery:[`Prośba smakosza`,`Tajemniczy budżet`,`Równe porcje`,`Ostatnia zagadka`]},Si={1:5,2:10,3:20},Ci=e=>bi[e%bi.length],wi=e=>Object.keys(pi).reduce((t,n)=>t+pi[n]*e[n],0),Ti=[`budget`,`distinct`,`equal`,`budget`];function Ei(e,t,n){let r=yi[e][t-1][n-1],i=e===`mystery`?n===1?`budget`:Ti[(t-1)%Ti.length]:void 0,a=n===1?[3,5,5,5][t-1]:Si[n],o=e===`mystery`?[[1,2,1,2],[1,3,2,2],[1,3,2,2]][n-1][t-1]:void 0,s=r.map((t,n)=>({customer:e===`mystery`?`fox`:e===`opening`||e===`savings`?`panda`:Ci(n),wanted:i?K(0,0):t,...i?{special:i,budget:a,minBuns:o}:{}})),c={chapter:e,round:t,difficulty:n,title:xi[e][t-1],orders:s};for(let r of c.orders)if(wi(r.wanted)>Si[n])throw Error(`${e}/${t}/${n}: transaction exceeds ${Si[n]}`);return c}[{id:`opening`,title:`Wielkie otwarcie`,gift:`Szyld`,symbol:`sign`,description:`Panda zaprasza na pierwsze zamówienia.`},{id:`friends`,title:`Przyjaciele na obiedzie`,gift:`Chorągiewki`,symbol:`bunting`,description:`Połącz zamówienia nawet trójki gości.`},{id:`savings`,title:`Pełna skarbonka`,gift:`Skarbonka`,symbol:`piggy`,description:`Po dostawie policz i wydaj resztę.`},{id:`mystery`,title:`Tajemniczy smakosz`,gift:`Złote bao`,symbol:`gold-bao`,description:`Odczytaj prośbę i zaproponuj smakowity zestaw.`}].flatMap(e=>[1,2,3,4].flatMap(t=>[1,2,3].map(n=>Ei(e.id,t,n))));var ea=[{id:`plant`,name:`Zielona roślinka`,price:10,symbol:`plant`,description:`Mała doniczka obok lady.`},{id:`bao-lamp`,name:`Lampka bao`,price:15,symbol:`lamp`,description:`Ciepłe światło w kształcie bao.`},{id:`strawberry-tray`,name:`Truskawkowa tacka`,price:20,symbol:`tray`,description:`Różowa tacka z owocowym wzorem.`},{id:`flowering-tree`,name:`Kwitnące drzewko`,price:30,symbol:`tree`,description:`Pastelowe kwiaty przy wejściu.`},{id:`panda-seat`,name:`Fotel pandy`,price:40,symbol:`seat`,description:`Miękki fotel dla gości.`},{id:`rainbow-awning`,name:`Tęczowa markiza`,price:60,symbol:`awning`,description:`Podgląd gratis; kupiona ozdoba pojawi się nad wejściem.`}],ta=(e,t)=>e.purchases.includes(t),na=(e,t)=>e.equipped.includes(t),ra=(e,t)=>!ta(e,t.id)&&e.balance>=t.price,ia={customerPanda:`Panda prosi o bao.`,customerKitten:`Kotek prosi o bao.`,customerRabbit:`Królik prosi o bao.`,customerFox:`Lis prosi o bao.`,ticketMango1:`jedno bao mango.`,ticketMango2:`dwa bao mango.`,ticketMango3:`trzy bao mango.`,ticketMango4:`cztery bao mango.`,ticketMango5:`pięć bao mango.`,ticketMango6:`sześć bao mango.`,ticketMango7:`siedem bao mango.`,ticketMango8:`osiem bao mango.`,ticketMango9:`dziewięć bao mango.`,ticketMango10:`dziesięć bao mango.`,ticketBlueberry1:`jedno bao jagodowe.`,ticketBlueberry2:`dwa bao jagodowe.`,ticketBlueberry3:`trzy bao jagodowe.`,ticketBlueberry4:`cztery bao jagodowe.`,ticketBlueberry5:`pięć bao jagodowe.`,ticketBlueberry6:`sześć bao jagodowe.`,ticketBlueberry7:`siedem bao jagodowe.`,ticketBlueberry8:`osiem bao jagodowe.`,ticketBlueberry9:`dziewięć bao jagodowe.`,ticketBlueberry10:`dziesięć bao jagodowe.`,ticketMatcha1:`jedno bao z matchą.`,ticketMatcha2:`dwa bao z matchą.`,ticketMatcha3:`trzy bao z matchą.`,ticketMatcha4:`cztery bao z matchą.`,ticketMatcha5:`pięć bao z matchą.`,ticketMatcha6:`sześć bao z matchą.`,ticketMatcha7:`siedem bao z matchą.`,ticketMatcha8:`osiem bao z matchą.`,ticketMatcha9:`dziewięć bao z matchą.`,ticketMatcha10:`dziesięć bao z matchą.`,requestBudget:`Ułóż własną propozycję w ramach budżetu.`,requestDistinct:`Wybierz co najmniej dwa różne smaki.`,requestEqual:`Wybierz tyle samo mango co jagód.`,budget3:`Masz do dyspozycji trzy monety.`,budget5:`Masz do dyspozycji pięć monet.`,budget10:`Masz do dyspozycji dziesięć monet.`,budget20:`Masz do dyspozycji dwadzieścia monet.`,minimum1:`Wybierz co najmniej jedno bao.`,minimum2:`Wybierz co najmniej dwa bao.`,minimum3:`Wybierz co najmniej trzy bao.`,storyWelcome:`Witaj w restauracji bao! Dotknij rozdziału i wybierz zamówienie.`,storyStamp:`Brawo! Wbijamy pieczątkę do książeczki.`,budgetRequest:`Smakosz ma budżet. Ułóż swoją propozycję i sprawdź jej cenę.`,distinctRequest:`Smakosz prosi o co najmniej dwa różne smaki.`,equalRequest:`Smakosz prosi o tyle samo mango co jagód.`,change:`Gość zapłacił. Odlicz resztę monetami i sprawdź.`,changeCorrect:`Zgadza się! Reszta jest gotowa.`,changeTryAgain:`Przelicz monety jeszcze raz.`,proposalReady:`Twoja propozycja jest gotowa. Sprawdź ją, gdy chcesz.`,shopWelcome:`Wybierz ozdobę. Możesz ją obejrzeć przed zakupem.`,shopBought:`Piękna ozdoba! Jest już w restauracji.`,welcome:`Mamy gościa! Dotknij pandy.`,toRegister:`Podejdźmy do kasy.`,checkPrice:`Sprawdź cenę, gdy monety będą gotowe.`,goMango:`Podejdź do stoiska z mango.`,goBlueberry:`Pora na jagody!`,goMatcha:`Podejdź do stoiska z herbatą matcha.`,goSteamer:`Zanieś tackę do parowaru.`,goPacking:`Otwórz pudełko przy pakowaniu.`,goCounter:`Zanieś pudełko do lady.`,ready:`Podaj pudełko gościowi.`,heat:`Gotujemy! Dotknij przycisku z parą.`,nextTicket:`Dotknij karteczki drugiego gościa.`,solo:`Panda prosi o dwa bao mango i jedno jagodowe. Ułóż cenę z monet.`,panda:`Panda prosi o trzy bao mango i dwa jagodowe.`,kitten:`Kotek prosi o dwa bao mango, jedno jagodowe i jedno z herbatą matcha.`,price:`Spójrz na ceny przy stoiskach. Ile zapłaci gość?`,low:`Za mało monet. Sprawdź cenę każdego bao.`,high:`Za dużo monet. Zabierz kilka i spróbuj jeszcze raz.`,collect:`Zgadza się! Wybierz stoisko i zbierz bao na tackę.`,mango:`Mango. Ile zabierzesz?`,blueberry:`Jagody. Ile zabierzesz?`,matcha:`Matcha. Ile zabierzesz?`,full:`Tacka jest pełna. Przenieś bao do parowaru albo odłóż nadmiar.`,load:`Dotknij bao na tacce, żeby włożyć je do parowaru.`,cook:`Możesz już gotować albo przynieść więcej bao.`,cooked:`Ale pachną! Teraz zapakuj ciepłe bao.`,pack:`Dotknij ciepłego bao, żeby włożyć je do pudełka.`,deliver:`Przy ladzie sprawdź pudełko i podaj je gościowi.`,missingMango:`W pudełku brakuje bao mango.`,missingBlueberry:`W pudełku brakuje jagodowych bao.`,missingMatcha:`W pudełku brakuje bao z herbatą matcha.`,extraMango:`W pudełku jest za dużo bao mango.`,extraBlueberry:`W pudełku jest za dużo jagodowych bao.`,extraMatcha:`W pudełku jest za dużo bao z herbatą matcha.`,mismatch:`Porównaj smaki w pudełku z zamówieniem.`,missing:`W pudełku czegoś brakuje. Sprawdź zamówienie.`,extra:`Tych bao jest za dużo. Dotknij bao w pudełku, żeby je wyjąć.`,served:`Smacznego! Monety trafiły do kasy.`,finish:`Wszyscy najedzeni! Kogo teraz zaprosimy?`,hint:`Spójrz na zaznaczone miejsce.`,group:`Policz razem bao o tym samym smaku.`,demo:`Pokażę jeden ruch. Teraz twoja kolej.`,return:`Możesz oddać bao na stoisku z tym samym smakiem.`,steamerFull:`Parowar jest pełny. Przełóż kilka bao na tackę lub zapakuj ugotowane.`,saveError:`Nie udało się zapisać gry. Możesz grać dalej.`,undo:`Cofamy ostatni ruch.`},aa={panda:`customerPanda`,kitten:`customerKitten`,rabbit:`customerRabbit`,fox:`customerFox`},oa={mango:`ticketMango`,blueberry:`ticketBlueberry`,matcha:`ticketMatcha`},sa=[`mango`,`blueberry`,`matcha`];function ca(e){let t=[aa[e.customer]];if(e.special&&!e.proposalConfirmed)e.special===`budget`?t.push(`requestBudget`):e.special===`distinct`?t.push(`requestDistinct`):t.push(`requestEqual`),e.budget!==void 0&&t.push(`budget${e.budget}`),e.minBuns&&t.push(`minimum${e.minBuns}`);else for(let n of sa){let r=e.wanted[n];r>0&&t.push(`${oa[n]}${r}`)}{let[e,...n]=t.map(e=>({caption:ia[e],recording:`bao-${e}.mp3`}));e&&(x(e),l=n)}}var la=[{id:`opening`,title:`Wielkie otwarcie`,gift:`Szyld restauracji`,symbol:`sign`,story:[`Panda zawiesiła nad drzwiami kolorowy szyld.`,`Zapach świeżych bao zaprosił pierwszych gości.`,`Każde pudełko przyniosło nową monetę i uśmiech.`,`Po czterech dostawach restauracja była gotowa na przyjaciół.`]},{id:`friends`,title:`Przyjaciele na obiedzie`,gift:`Chorągiewki`,symbol:`bunting`,story:[`Kotek, królik i lis przyszli razem na obiad.`,`Emi połączyła zamówienia w dużej partii.`,`Przyjaciele podzielili się kolorowymi bao.`,`Wszyscy pomogli rozwiesić chorągiewki.`]},{id:`savings`,title:`Pełna skarbonka`,gift:`Skarbonka`,symbol:`piggy`,story:[`Panda przyniosła złotą skarbonkę.`,`Za każdą dostawę klienci płacili monetami.`,`Emi sprawdziła pudełko i odliczyła resztę.`,`Skarbonka zadźwięczała wesoło i ciężko.`]},{id:`mystery`,title:`Tajemniczy smakosz`,gift:`Złote bao`,symbol:`gold-bao`,story:[`Pewnego dnia na ladzie pojawiła się tajemnicza karteczka.`,`Smakosz opisał pomysł, ale zostawił Emi wybór.`,`Emi przygotowała własną propozycję i sprawdziła budżet.`,`Gość odsłonił złote bao dla całej załogi.`]}],ua=(e,t)=>`${e}-${t}`,da=(e,t)=>{let n=la.findIndex(e=>e.id===t);return n<=0||[1,2,3,4].every(t=>e.completedRounds.includes(ua(la[n-1].id,t)))},fa=(e,t,n)=>e.completedRounds.includes(ua(t,n)),pa=(e,t)=>[1,2,3,4].every(n=>fa(e,t,n)),ma={opening:`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='88'%20rx='33'%20ry='5'%20fill='%23432d51'%20opacity='.13'/%3e%3cpath%20d='M22%2080V43m52%2037V43'%20stroke='%239b674d'%20stroke-width='7'%20stroke-linecap='round'/%3e%3cpath%20d='M12%2023q36-12%2072%200v34q-36-12-72%200Z'%20fill='%23f7bf4e'%20stroke='%2380583f'%20stroke-width='4'%20stroke-linejoin='round'/%3e%3cpath%20d='M20%2030q28-8%2056%200v18q-28-8-56%200Z'%20fill='%23fff4d0'%20stroke='%2380583f'%20stroke-width='2.5'/%3e%3cpath%20d='M27%2039h42'%20stroke='%23b66d50'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cpath%20d='M48%2033c-1-6%204-9%209-7-1%205-4%207-9%207Z'%20fill='%236db77b'/%3e%3cpath%20d='M37%2078h22'%20stroke='%23c59064'%20stroke-width='5'%20stroke-linecap='round'/%3e%3cpath%20d='m17%2018-3-6m68%206%203-6'%20stroke='%23f0b345'%20stroke-width='3'%20stroke-linecap='round'/%3e%3c/svg%3e`,friends:`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='88'%20rx='34'%20ry='5'%20fill='%23432d51'%20opacity='.13'/%3e%3cpath%20d='M12%2031q36%2020%2072%200'%20fill='none'%20stroke='%238d665a'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cpath%20d='m18%2033%2016%207-13%2018Zm19%208%2015%204-14%2017Zm20%203%2015-6-2%2023Zm18-8%2011-7%204%2020Z'%20fill='%23ef8295'%20stroke='%23fff8ec'%20stroke-width='2.5'%20stroke-linejoin='round'/%3e%3cpath%20d='m20%2039%205%202-4%207m17-1%205%201-4%207m18-6%205-2-1%207m15-13%204-2%201%207'%20fill='none'%20stroke='%23ffd66f'%20stroke-width='2.5'%20stroke-linecap='round'/%3e%3ccircle%20cx='16'%20cy='28'%20r='3'%20fill='%23ffd66f'/%3e%3ccircle%20cx='80'%20cy='28'%20r='3'%20fill='%23ffd66f'/%3e%3cpath%20d='M33%2076q15-9%2030%200l-4%208H37Z'%20fill='%23a8795c'%20stroke='%23694d47'%20stroke-width='3'/%3e%3cpath%20d='M37%2072q11-12%2022%200'%20fill='none'%20stroke='%2381c987'%20stroke-width='6'%20stroke-linecap='round'/%3e%3cpath%20d='M42%2070q-9-8-11-1%204%207%2011%204m12-3q9-8%2011-1-4%207-11%204'%20fill='%2374c982'%20stroke='%23438b59'%20stroke-width='2'/%3e%3ccircle%20cx='48'%20cy='68'%20r='5'%20fill='%23ffd3df'%20stroke='%23e88a9f'%20stroke-width='2'/%3e%3c/svg%3e`,savings:`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='87'%20rx='31'%20ry='5'%20fill='%23432d51'%20opacity='.13'/%3e%3cpath%20d='m28%2025-2-13q0-4%205-2l14%2011m20%204%208-10q3-3%205%202l1%2014'%20fill='%23f7b7c1'%20stroke='%23754b62'%20stroke-width='3.5'%20stroke-linejoin='round'/%3e%3cpath%20d='M19%2048q0-24%2029-24t30%2024q0%2012-10%2018l1%209q0%205-5%205h-3q-5%200-5-5v-6H40v6q0%205-5%205h-3q-5%200-5-5v-9Q19%2060%2019%2048Z'%20fill='%23f49bad'%20stroke='%23754b62'%20stroke-width='4'/%3e%3cpath%20d='M39%2022h18'%20stroke='%23754b62'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cellipse%20cx='38'%20cy='47'%20rx='3'%20ry='4'%20fill='%23432d51'/%3e%3cellipse%20cx='59'%20cy='47'%20rx='3'%20ry='4'%20fill='%23432d51'/%3e%3cpath%20d='M44%2056q4%205%208%200'%20fill='none'%20stroke='%23432d51'%20stroke-width='2.5'%20stroke-linecap='round'/%3e%3cellipse%20cx='30'%20cy='55'%20rx='4'%20ry='2.5'%20fill='%23ffcad0'/%3e%3cellipse%20cx='67'%20cy='55'%20rx='4'%20ry='2.5'%20fill='%23ffcad0'/%3e%3cpath%20d='M24%2039q6-7%2013-7m22%200q7%201%2010%207'%20stroke='%23ffcbd1'%20stroke-width='3'%20stroke-linecap='round'/%3e%3ccircle%20cx='48'%20cy='11'%20r='8'%20fill='%23ffd05b'%20stroke='%23b77727'%20stroke-width='2.5'/%3e%3cpath%20d='M48%206v10m-3-7h4q3%200%200%203h-4'%20fill='none'%20stroke='%239b6122'%20stroke-width='1.7'%20stroke-linecap='round'/%3e%3c/svg%3e`,mystery:`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='87'%20rx='29'%20ry='5'%20fill='%23432d51'%20opacity='.13'/%3e%3cpath%20d='M17%2053q0-11%2012-15%202-20%2019-20t19%2020q12%204%2012%2015%200%2023-31%2023T17%2053Z'%20fill='%23ffd052'%20stroke='%23885b31'%20stroke-width='4'/%3e%3cpath%20d='M26%2050q4-14%2013-14%202-11%209-11t9%2011q9%200%2013%2014'%20fill='none'%20stroke='%23fff1b1'%20stroke-width='3'%20stroke-linecap='round'/%3e%3cpath%20d='M34%2054q5-6%2010%200m8%200q5-6%2010%200m-16%209q5%206%2010%200'%20fill='none'%20stroke='%23714d3b'%20stroke-width='2.8'%20stroke-linecap='round'/%3e%3cellipse%20cx='27'%20cy='60'%20rx='4'%20ry='2.5'%20fill='%23f28e87'/%3e%3cellipse%20cx='69'%20cy='60'%20rx='4'%20ry='2.5'%20fill='%23f28e87'/%3e%3cpath%20d='M43%2018q-2-11%207-14%204%208-7%2014Z'%20fill='%2369b870'%20stroke='%23438b59'%20stroke-width='2'/%3e%3cpath%20d='m12%2029%205%203m62-3%205%203M48%208V3'%20stroke='%23efbd48'%20stroke-width='3'%20stroke-linecap='round'/%3e%3cpath%20d='M31%2080h34'%20stroke='%23a87951'%20stroke-width='5'%20stroke-linecap='round'/%3e%3c/svg%3e`};function ha(e,t,n){return`<section class="r-storybook" aria-label="Książeczka restauracji"><header class="r-book-header"><div><span class="r-eyebrow">Książeczka restauracji</span><h2>Opowieść Emi</h2><p>Każdy rozdział ma cztery krótkie przystanki. Ukończ rundę, aby dostać pieczątkę.</p></div><div class="r-book-sparkle" aria-hidden="true">✦</div></header>
  <section class="r-difficulty" aria-labelledby="r-difficulty-title"><div class="r-difficulty-heading"><div><span class="r-eyebrow">Ustawienia zamówień</span><h3 id="r-difficulty-title">Wybierz trudność</h3></div><p>Wybierasz, ile monet może kosztować jedno zamówienie. Możesz to zmienić w każdej chwili.</p></div><div class="r-level-picker" role="group" aria-label="Poziom trudności">${[1,2,3].map(e=>`<button class="r-level-chip" data-level="${e}" aria-pressed="${t===e}"><span class="r-level-bao" aria-hidden="true">${Array.from({length:e},()=>si(`mango`,!0,23)).join(``)}</span><span class="r-level-name">${{1:`Łatwy`,2:`Średni`,3:`Trudny`}[e]}</span><span class="r-level-cap">Do ${Si[e]} monet</span>${t===e?`<span class="r-level-check" aria-label="Aktywny">✓</span>`:``}</button>`).join(``)}</div></section>
  <div class="r-chapter-grid">${la.map((t,r)=>{let i=da(e,t.id),a=pa(e,t.id);return`<article class="r-chapter-card ${i?`is-open`:`is-locked`} ${a?`is-complete`:``}" data-chapter="${t.id}"><div class="r-chapter-art"><img src="${ma[t.id]}" alt="" width="64" height="64"/><span class="r-chapter-stamp" aria-label="${a?`Rozdział ukończony`:`${t.story.filter((n,r)=>fa(e,t.id,r+1)).length} z 4 pieczątek`}">${a?`✓`:`${t.story.filter((n,r)=>fa(e,t.id,r+1)).length}/4`}</span></div><div class="r-chapter-copy"><span class="r-eyebrow">Rozdział ${r+1}${i?``:` · zablokowany`}</span><h3>${t.title}</h3><p>${t.story[0]}</p><div class="r-chapter-gift"><span aria-hidden="true">✧</span> Pamiątka: ${t.gift}</div><div class="r-round-grid" aria-label="Rundy rozdziału ${t.title}">${[1,2,3,4].map(r=>{let a=i||n,o=fa(e,t.id,r);return`<button class="r-round-chip ${o?`is-stamped`:``}" data-round="${t.id}:${r}" ${a?``:`disabled`} aria-label="${t.title}, runda ${r}${o?`, ukończona`:``}"><span>${r}</span><small>${o?`Pieczątka`:`Start`}</small></button>`}).join(``)}</div></div></article>`}).join(``)}</div>
  <footer class="r-book-footer"><button class="r-free-play ${n?`is-on`:``}" data-action="free" aria-pressed="${n}"><span aria-hidden="true">☁</span><span><b>${n?`Zabawa swobodna włączona`:`Zabawa swobodna`}</b><small>Wszystkie rozdziały i mechaniki są dostępne od razu.</small></span><i aria-hidden="true">${n?`✓`:`→`}</i></button><button class="r-shop-launch" data-action="shop"><span aria-hidden="true">✦</span><span><b>Sklep Emi</b><small>${e.balance} monet w skarbonce</small></span><i aria-hidden="true">→</i></button></footer></section>`}var ga={plant:`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='88'%20rx='25'%20ry='5'%20fill='%23432d51'%20opacity='.13'/%3e%3cpath%20d='M22%2058h52l-7%2025H29Z'%20fill='%23f2a0ad'%20stroke='%23432d51'%20stroke-width='4'%20stroke-linejoin='round'/%3e%3cpath%20d='M30%2066h36m-32%208h28'%20stroke='%23ffdce0'%20stroke-width='3'%20stroke-linecap='round'/%3e%3cpath%20d='M48%2058V35'%20stroke='%23498d55'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cpath%20d='M47%2048Q24%2047%2026%2027q19-3%2021%2021Zm2-13q5-22%2025-18%201%2019-24%2022Z'%20fill='%2379c983'%20stroke='%23432d51'%20stroke-width='4'%20stroke-linejoin='round'/%3e%3cpath%20d='M34%2033q5%209%2010%2012m21-17q-7%208-14%2010'%20fill='none'%20stroke='%23d7f0c4'%20stroke-width='2.5'%20stroke-linecap='round'/%3e%3cpath%20d='M48%2034V22'%20stroke='%234f965c'%20stroke-width='3'%20stroke-linecap='round'/%3e%3cg%20fill='%23fff0ad'%20stroke='%23d79745'%20stroke-width='1.5'%3e%3cellipse%20cx='48'%20cy='15'%20rx='4'%20ry='7'/%3e%3cellipse%20cx='48'%20cy='15'%20rx='4'%20ry='7'%20transform='rotate(60%2048%2022)'/%3e%3cellipse%20cx='48'%20cy='15'%20rx='4'%20ry='7'%20transform='rotate(120%2048%2022)'/%3e%3c/g%3e%3ccircle%20cx='48'%20cy='22'%20r='3'%20fill='%23f2a94c'/%3e%3cpath%20d='M39%2071q3-3%206%200m7%200q3-3%206%200m-10%205q2%202%204%200'%20fill='none'%20stroke='%23754b62'%20stroke-width='2'%20stroke-linecap='round'/%3e%3ccircle%20cx='40'%20cy='75'%20r='2'%20fill='%23ffcad0'/%3e%3ccircle%20cx='56'%20cy='75'%20r='2'%20fill='%23ffcad0'/%3e%3c/svg%3e`,"bao-lamp":`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='88'%20rx='27'%20ry='5'%20fill='%23432d51'%20opacity='.14'/%3e%3cpath%20d='M48%207v14'%20stroke='%23b98649'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cpath%20d='M22%2047q0-24%2026-24t26%2024q0%208-8%2012H30q-8-4-8-12Z'%20fill='%23ffd05b'%20stroke='%2379583a'%20stroke-width='4'/%3e%3cpath%20d='M29%2052q3-15%2019-15t19%2015'%20fill='none'%20stroke='%23fff0b0'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cpath%20d='M29%2059h38q-2%2017-19%2017T29%2059Z'%20fill='%23fff8ec'%20stroke='%2379583a'%20stroke-width='4'/%3e%3cpath%20d='M42%2054q2-3%204%200m5%200q2-3%204%200m-9%207q4%204%208%200'%20fill='none'%20stroke='%23432d51'%20stroke-width='2'%20stroke-linecap='round'/%3e%3cpath%20d='M22%2081q0-5%207-5h38q7%200%207%205v4H22Z'%20fill='%23e6ae45'%20stroke='%2379583a'%20stroke-width='4'/%3e%3cpath%20d='M31%2081h34'%20stroke='%23ffe89a'%20stroke-width='2.5'%20stroke-linecap='round'/%3e%3cpath%20d='m15%2038-5-3m76%203%205-3M48%2017v-6'%20stroke='%23f2bd47'%20stroke-width='3'%20stroke-linecap='round'/%3e%3c/svg%3e`,"strawberry-tray":`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='86'%20rx='35'%20ry='5'%20fill='%23432d51'%20opacity='.13'/%3e%3cpath%20d='M10%2055q5-7%2010%200t10%200%2010%200%2010%200%2010%200%2010%200%2010%200%2010%200v9q-5%207-10%200t-10%200-10%200-10%200-10%200-10%200-10%200-10%200Z'%20fill='%23fff8ec'%20stroke='%23b85b78'%20stroke-width='4'/%3e%3cpath%20d='M12%2063h72l-7%2017H19Z'%20fill='%23f27c91'%20stroke='%23b85b78'%20stroke-width='4'%20stroke-linejoin='round'/%3e%3cpath%20d='M22%2054q0-15%2013-21%2013-7%2026%200%2013%206%2013%2021Z'%20fill='%23ffd3d5'%20stroke='%23b85b78'%20stroke-width='4'/%3e%3cpath%20d='M29%2046q7-10%2015%200t15%200'%20fill='none'%20stroke='%23fff8ec'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cpath%20d='m47%2033%201-7m0%207q-8-3-7-10%209%200%207%2010m0%200q2-9%2010-10%201%208-10%2010Z'%20fill='%2373bd73'%20stroke='%23438b59'%20stroke-width='2'%20stroke-linejoin='round'/%3e%3ccircle%20cx='32'%20cy='71'%20r='2'%20fill='%23ffe7a0'/%3e%3ccircle%20cx='48'%20cy='74'%20r='2'%20fill='%23ffe7a0'/%3e%3ccircle%20cx='64'%20cy='71'%20r='2'%20fill='%23ffe7a0'/%3e%3c/svg%3e`,"flowering-tree":`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='88'%20rx='28'%20ry='5'%20fill='%23432d51'%20opacity='.13'/%3e%3cpath%20d='M48%2083V47m0%2022L30%2054m18%202%2017-17'%20stroke='%23a96e4b'%20stroke-width='8'%20stroke-linecap='round'/%3e%3cpath%20d='M32%2084h32'%20stroke='%23d59a61'%20stroke-width='5'%20stroke-linecap='round'/%3e%3ccircle%20cx='27'%20cy='35'%20r='19'%20fill='%23a5dda0'%20stroke='%23497a5c'%20stroke-width='3.5'/%3e%3ccircle%20cx='62'%20cy='29'%20r='20'%20fill='%238fd09a'%20stroke='%23497a5c'%20stroke-width='3.5'/%3e%3ccircle%20cx='48'%20cy='48'%20r='20'%20fill='%23b9e2a8'%20stroke='%23497a5c'%20stroke-width='3.5'/%3e%3cg%20fill='%23fff1f4'%20stroke='%23e88a9f'%20stroke-width='1.5'%3e%3ccircle%20cx='26'%20cy='32'%20r='5'/%3e%3ccircle%20cx='31'%20cy='36'%20r='5'/%3e%3ccircle%20cx='21'%20cy='37'%20r='5'/%3e%3ccircle%20cx='61'%20cy='26'%20r='5'/%3e%3ccircle%20cx='66'%20cy='30'%20r='5'/%3e%3ccircle%20cx='56'%20cy='31'%20r='5'/%3e%3ccircle%20cx='48'%20cy='46'%20r='5'/%3e%3ccircle%20cx='53'%20cy='50'%20r='5'/%3e%3ccircle%20cx='43'%20cy='51'%20r='5'/%3e%3c/g%3e%3cg%20fill='%23f2bd46'%3e%3ccircle%20cx='26'%20cy='36'%20r='2'/%3e%3ccircle%20cx='61'%20cy='30'%20r='2'/%3e%3ccircle%20cx='48'%20cy='50'%20r='2'/%3e%3c/g%3e%3cpath%20d='M18%2025q3-5%208-6m27-4q5-5%2011-2'%20stroke='%23e9f8d5'%20stroke-width='3'%20stroke-linecap='round'/%3e%3c/svg%3e`,"panda-seat":`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='89'%20rx='31'%20ry='5'%20fill='%23432d51'%20opacity='.14'/%3e%3cpath%20d='m23%2029-3-17q-1-7%206-7%208%201%2015%2019m32%205%203-17q1-7-6-7-8%201-15%2019'%20fill='%23302a37'%20stroke='%23432d51'%20stroke-width='4'%20stroke-linejoin='round'/%3e%3cpath%20d='M23%2013q4-1%208%205m43-5q-4-1-8%205'%20fill='none'%20stroke='%23fff8ec'%20stroke-width='3'%20stroke-linecap='round'/%3e%3cpath%20d='M26%2048V31q0-11%2011-11h22q11%200%2011%2011v17'%20fill='%23f7cbd4'%20stroke='%23432d51'%20stroke-width='4'/%3e%3cpath%20d='M22%2048h52q10%200%2010%2010v12H12V58q0-10%2010-10Z'%20fill='%23f48a9c'%20stroke='%23432d51'%20stroke-width='4'/%3e%3cpath%20d='M13%2057q-8%200-7%208%201%207%2011%205m73-13q8%200%207%208-1%207-11%205'%20fill='%23fff8ec'%20stroke='%23432d51'%20stroke-width='3'/%3e%3cpath%20d='M12%2063q4-3%207%200m-6%204q4-3%207%200m63-4q4-3%207%200m-6%204q4-3%207%200'%20fill='none'%20stroke='%23bd8799'%20stroke-width='1.7'%20stroke-linecap='round'/%3e%3cpath%20d='m21%2070-4%2012m58-12%204%2012'%20stroke='%2380536a'%20stroke-width='7'%20stroke-linecap='round'/%3e%3cellipse%20cx='37'%20cy='40'%20rx='8'%20ry='6'%20fill='%23312938'%20transform='rotate(-20%2037%2040)'/%3e%3cellipse%20cx='59'%20cy='40'%20rx='8'%20ry='6'%20fill='%23312938'%20transform='rotate(20%2059%2040)'/%3e%3ccircle%20cx='39'%20cy='40'%20r='2'%20fill='%23fff8ec'/%3e%3ccircle%20cx='57'%20cy='40'%20r='2'%20fill='%23fff8ec'/%3e%3cpath%20d='M44%2047q4-4%208%200l-4%203Zm1%205q3%203%206%200'%20fill='%23432d51'%20stroke='%23432d51'%20stroke-width='1.6'%20stroke-linecap='round'%20stroke-linejoin='round'/%3e%3ccircle%20cx='31'%20cy='48'%20r='4'%20fill='%23ffb2bf'/%3e%3ccircle%20cx='65'%20cy='48'%20r='4'%20fill='%23ffb2bf'/%3e%3cpath%20d='M28%2034v12m5-12v12m30-12v12m5-12v12'%20stroke='%23fff4e9'%20stroke-width='1.7'%20stroke-linecap='round'/%3e%3cpath%20d='M24%2064q4-6%208%200t8%200m24%200q4-6%208%200'%20fill='none'%20stroke='%23ffd8df'%20stroke-width='3'%20stroke-linecap='round'/%3e%3c/svg%3e`,"rainbow-awning":`data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20120%2096'%3e%3cellipse%20cx='60'%20cy='88'%20rx='49'%20ry='5'%20fill='%23432d51'%20opacity='.14'/%3e%3cpath%20d='M14%2030h92l8%2024q-8%2011-17%200-9%2011-18%200-9%2011-19%200-9%2011-18%200-9%2011-18%200Z'%20fill='%23fff8ec'%20stroke='%23b27648'%20stroke-width='4'%20stroke-linejoin='round'/%3e%3cpath%20d='m23%2031%208%2022q9%2011%2018%200l-7-22m20%200%201%2022q9%2011%2018%200l-2-22m20%200%209%2022'%20fill='%23ef8aa2'%20stroke='%23b27648'%20stroke-width='3'/%3e%3cpath%20d='M47%2031%2049%2053q9%2011%2018%200l-1-22'%20fill='%23ffd263'%20stroke='%23b27648'%20stroke-width='3'/%3e%3cpath%20d='M22%2054v25m76-25v25'%20stroke='%23b27648'%20stroke-width='5'%20stroke-linecap='round'/%3e%3cpath%20d='M17%2029h86'%20stroke='%23f0c46e'%20stroke-width='5'%20stroke-linecap='round'/%3e%3cpath%20d='M34%2059v10m52-10v10'%20stroke='%23bb8d53'%20stroke-width='2'/%3e%3cpath%20d='m34%2069-4%205%204%205%204-5Zm52%200-4%205%204%205%204-5Z'%20fill='%23ffd66f'%20stroke='%23b27648'%20stroke-width='1.5'/%3e%3cpath%20d='M28%2037q4%202%207%201m37-1q4%202%207%201'%20stroke='%23fff8ec'%20stroke-width='3'%20stroke-linecap='round'/%3e%3c/svg%3e`};function _a(e,t){let n=t?ea.find(e=>e.id===t):void 0;return`<section class="r-shop-screen" aria-label="Sklep Emi"><header class="r-shop-header"><button class="r-shop-back" data-action="shop" aria-label="Wróć do książeczki">←</button><div><span class="r-eyebrow">Małe zmiany, wielka radość</span><h2>Sklep Emi</h2><p>Podglądaj za darmo. Kup raz i zmieniaj ozdoby bez opłat.</p></div><div class="r-wallet"><span aria-hidden="true">✦</span><strong>${e.balance}</strong><small>monet</small></div></header>
  ${n?`<aside class="r-preview-banner"><img src="${ga[n.id]}" alt=""/><div><span class="r-eyebrow">Podgląd · bez opłaty</span><h3>${n.name}</h3><p>${n.description}</p></div><button class="r-preview-close" data-action="preview-close" aria-label="Zamknij podgląd">×</button></aside>`:``}
  <div class="r-shop-grid">${ea.map((n,r)=>{let i=ta(e,n.id),a=na(e,n.id),o=e.balance>=n.price,s=t===n.id,c=i?a?`Założona`:`Załóż`:o?`Kup · ${n.price}`:`Brakuje ${n.price-e.balance}`;return`<article class="r-shop-card ${i?`is-owned`:``} ${a?`is-equipped`:``} ${s?`is-preview`:``}" style="--card-order:${r}"><button class="r-shop-preview" data-preview="${n.id}" aria-label="Obejrzyj ${n.name}" aria-pressed="${s}"><span class="r-shop-art"><img src="${ga[n.id]}" alt="" width="76" height="72"/></span><span class="r-shop-preview-label">${s?`Podglądasz`:`Obejrzyj`}</span></button><div class="r-shop-copy"><h3>${n.name}</h3><p>${n.description}</p><div class="r-shop-card-foot"><span class="r-shop-price ${o||i?``:`is-short`}">${i?`Twoja ozdoba`:`<span aria-hidden="true">✦</span> ${n.price}`}</span><button class="r-shop-buy" data-decoration="${n.id}" ${!i&&!o?`disabled`:``} aria-label="${i?a?`Zdejmij ${n.name}`:`Załóż ${n.name}`:`Kup ${n.name} za ${n.price} monet`}">${c}</button></div></div></article>`}).join(``)}</div><p class="r-shop-note">Kupione ozdoby można zakładać i zdejmować w dowolnym momencie.</p></section>`}function va(e,t){let n=ea.find(e=>e.id===t);if(!n)return``;let r=ta(e,t),i=na(e,t),a=e.balance>=n.price,o=r?i?`remove`:`equip`:`buy`,s=r?i?`Zdejmij ozdobę`:`Załóż ozdobę`:a?`Kup za ${n.price} monet`:`Za mało monet`;return`<section class="r-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="r-preview-title" aria-describedby="r-preview-description"><div class="r-preview-glow" aria-hidden="true"></div><button class="r-preview-back" data-action="preview-close">← <span>Wróć</span></button><div class="r-preview-content"><div class="r-preview-art"><img src="${ga[t]}" alt="${n.name}"/></div><div class="r-preview-details"><span class="r-eyebrow">Sklep Emi · podgląd ozdoby</span><h2 id="r-preview-title">${n.name}</h2><p id="r-preview-description">${n.description}</p><div class="r-preview-meta"><span class="r-preview-price">${r?`Już w Twojej kolekcji`:`Cena <strong>✦ ${n.price}</strong>`}</span><span class="r-preview-balance">Masz <strong>${e.balance}</strong> monet</span></div>${!r&&!a?`<p class="r-preview-short">Brakuje Ci ${n.price-e.balance} monet.</p>`:``}<button class="r-preview-buy ${o===`remove`?`is-remove`:``}" data-decoration="${t}" data-shop-action="${o}" ${!r&&!a?`disabled`:``}>${o===`remove`?`Zdejmij ozdobę`:s}</button></div></div></section>`}var ya={mango:`Mango`,blueberry:`Jagoda`,matcha:`Matcha`},ba=(e,t,n)=>`<div class="r-change-coins" role="group" aria-label="Monety do wydania">${e.length?e.map((e,t)=>`<button class="r-coin" ${n}="${t}" aria-label="Usuń monetę ${e}">${e}</button>`).join(``):`<span class="r-coin-placeholder" aria-hidden="true">✦</span>`}</div><div class="r-coins">${di.map(e=>`<button class="r-coin" ${t}="${e}" aria-label="Dodaj monetę ${e}">${e}</button>`).join(``)}</div>`,xa=e=>{let t=e.budget===void 0?``:`<span class="r-request-budget">${li(`coin`,28)} <b>do ${e.budget}</b></span>`;return e.special===`budget`?`<span class="r-request-mark">${li(`coin`,34)}</span><span>Wymyśl bao za najwyżej ${e.budget??5} monet.</span>${e.minBuns?`<small>Co najmniej ${e.minBuns} bao.</small>`:``}`:e.special===`distinct`?`<span class="r-request-mark">${li(`mango`,30)}${li(`blueberry`,30)}${li(`matcha`,30)}</span><span>Wybierz co najmniej dwa różne smaki.</span>${t}${e.minBuns?`<small>Co najmniej ${e.minBuns} bao.</small>`:``}`:`<span class="r-request-mark">${li(`mango`,32)}<b>=</b>${li(`blueberry`,32)}</span><span>Tyle samo mango co jagód.</span>${t}${e.minBuns?`<small>Co najmniej ${e.minBuns} bao.</small>`:``}`};function Sa(e){let t=[`mango`,`blueberry`,`matcha`].map(t=>`<div class="r-proposal-row"><span class="r-proposal-flavor">${li(t,38)}<span>${ya[t]}<small>${pi[t]} mon.</small></span></span><button class="r-round" data-proposal-flavor="${t}" data-proposal-delta="-1" aria-label="Mniej ${ya[t]}">−</button><output>${e.wanted[t]}</output><button class="r-round" data-proposal-flavor="${t}" data-proposal-delta="1" aria-label="Więcej ${ya[t]}">+</button></div>`).join(``),n=[`mango`,`blueberry`,`matcha`].reduce((t,n)=>t+e.wanted[n],0);return`<section class="r-special-card r-proposal-card" aria-labelledby="proposal-title"><h2 id="proposal-title">Prośba smakosza</h2><div class="r-request-brief">${xa(e)}</div><div class="r-proposal-rows">${t}</div><p class="r-proposal-total">Twoja propozycja: <strong>${n} bao</strong></p><button class="r-action primary" data-confirm-proposal>${e.proposalConfirmed?`Zapisz zmianę`:`Zatwierdź pomysł`}</button></section>`}function Ca(e){x({caption:ia[e],recording:`bao-${e}.mp3`})}var wa=1e3,Ta=1001,Ea=1002,eo=1003,to=1004,no=1005,ro=1006,io=1007,ao=1008,oo=1009,so=1010,co=1011,lo=1012,uo=1013,fo=1014,po=1015,mo=1016,ho=1017,go=1018,_o=1020,vo=35902,yo=35899,bo=1021,xo=1022,So=1023,Co=1026,wo=1027,To=1028,Eo=1029,es=1030,ts=1031,ns=1033,rs=33776,is=33777,as=33778,os=33779,ss=35840,cs=35841,ls=35842,us=35843,ds=36196,fs=37492,ps=37496,ms=37488,hs=37489,gs=37490,_s=37491,vs=37808,ys=37809,bs=37810,xs=37811,Ss=37812,Cs=37813,ws=37814,Ts=37815,Es=37816,ec=37817,tc=37818,nc=37819,rc=37820,ic=37821,ac=36492,oc=36494,sc=36495,cc=36283,lc=36284,uc=36285,dc=36286,fc=2300,pc=2301,mc=2302,hc=2303,gc=2400,_c=2401,vc=2402,yc=3200,bc=`srgb`,xc=`srgb-linear`,Sc=`linear`,Cc=`srgb`,wc=7680,Tc=35044,Ec=2e3;function el(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function tl(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function nl(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function rl(){let e=nl(`canvas`);return e.style.display=`block`,e}var il={};function al(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function ol(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function q(...e){e=ol(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function J(...e){e=ol(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function sl(...e){let t=e.join(` `);t in il||(il[t]=!0,q(...e))}function cl(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ll={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},ul=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},dl=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),fl=Math.PI/180,pl=180/Math.PI;function ml(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(dl[e&255]+dl[e>>8&255]+dl[e>>16&255]+dl[e>>24&255]+`-`+dl[t&255]+dl[t>>8&255]+`-`+dl[t>>16&15|64]+dl[t>>24&255]+`-`+dl[n&63|128]+dl[n>>8&255]+`-`+dl[n>>16&255]+dl[n>>24&255]+dl[r&255]+dl[r>>8&255]+dl[r>>16&255]+dl[r>>24&255]).toLowerCase()}function hl(e,t,n){return Math.max(t,Math.min(n,e))}function gl(e,t){return(e%t+t)%t}function _l(e,t,n){return(1-n)*e+n*t}function vl(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function yl(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function bl(e,t){if(t.constructor===Float32Array)return e;let n=yl(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function xl(e,t){if(t.constructor===Float32Array)return e;let n=yl(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Y=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=hl(this.x,e.x,t.x),this.y=hl(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=hl(this.x,e,t),this.y=hl(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(hl(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(hl(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Sl=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:q(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(hl(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},X=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(wl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(wl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=hl(this.x,e.x,t.x),this.y=hl(this.y,e.y,t.y),this.z=hl(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=hl(this.x,e,t),this.y=hl(this.y,e,t),this.z=hl(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(hl(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Cl.copy(this).projectOnVector(e),this.sub(Cl)}reflect(e){return this.sub(Cl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(hl(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Cl=new X,wl=new Sl,Z=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return sl(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Tl.makeScale(e,t)),this}rotate(e){return sl(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Tl.makeRotation(-e)),this}translate(e,t){return sl(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Tl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Tl=new Z,El=new Z().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),eu=new Z().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),tu=function(){let e={enabled:!0,workingColorSpace:xc,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=nu(e.r),e.g=nu(e.g),e.b=nu(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=ru(e.r),e.g=ru(e.g),e.b=ru(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Sc:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[xc]:{primaries:t,whitePoint:r,transfer:Sc,toXYZ:El,fromXYZ:eu,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:bc},outputColorSpaceConfig:{drawingBufferColorSpace:bc}},[bc]:{primaries:t,whitePoint:r,transfer:Cc,toXYZ:El,fromXYZ:eu,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:bc}}}),e}();function nu(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function ru(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var iu,au=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{iu===void 0&&(iu=nl(`canvas`)),iu.width=e.width,iu.height=e.height;let t=iu.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=iu}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=nl(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=nu(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(nu(t[e]/255)*255):t[e]=nu(t[e]);return{data:t,width:e.width,height:e.height}}return q(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ou=0,su=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ou++}),this.uuid=ml(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(cu(r[t].image)):e.push(cu(r[t]))}else e=cu(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function cu(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?au.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(q(`Texture: Unable to serialize Texture.`),{})}var lu=0,uu=new X,du=class e extends ul{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=Ta,i=Ta,a=ro,o=ao,s=So,c=oo,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=ml(),this.name=``,this.source=new su(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new Y(0,0),this.repeat=new Y(1,1),this.center=new Y(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Z,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(uu).x}get height(){return this.source.getSize(uu).y}get depth(){return this.source.getSize(uu).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){q(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?q(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case wa:e.x-=Math.floor(e.x);break;case Ta:e.x=e.x<0?0:1;break;case Ea:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case wa:e.y-=Math.floor(e.y);break;case Ta:e.y=e.y<0?0:1;break;case Ea:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};du.DEFAULT_IMAGE=null,du.DEFAULT_MAPPING=300,du.DEFAULT_ANISOTROPY=1;var fu=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=hl(this.x,e.x,t.x),this.y=hl(this.y,e.y,t.y),this.z=hl(this.z,e.z,t.z),this.w=hl(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=hl(this.x,e,t),this.y=hl(this.y,e,t),this.z=hl(this.z,e,t),this.w=hl(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(hl(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},pu=class extends ul{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ro,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new fu(0,0,e,t),this.scissorTest=!1,this.viewport=new fu(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new du({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:ro,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new su(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},mu=class extends pu{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},hu=class extends du{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=eo,this.minFilter=eo,this.wrapR=Ta,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},gu=class extends du{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=eo,this.minFilter=eo,this.wrapR=Ta,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},_u=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/vu.setFromMatrixColumn(e,0).length(),i=1/vu.setFromMatrixColumn(e,1).length(),a=1/vu.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(bu,e,xu)}lookAt(e,t,n){let r=this.elements;return wu.subVectors(e,t),wu.lengthSq()===0&&(wu.z=1),wu.normalize(),Su.crossVectors(n,wu),Su.lengthSq()===0&&(Math.abs(n.z)===1?wu.x+=1e-4:wu.z+=1e-4,wu.normalize(),Su.crossVectors(n,wu)),Su.normalize(),Cu.crossVectors(wu,Su),r[0]=Su.x,r[4]=Cu.x,r[8]=wu.x,r[1]=Su.y,r[5]=Cu.y,r[9]=wu.y,r[2]=Su.z,r[6]=Cu.z,r[10]=wu.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],N=r[7],P=r[11],te=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*N,i[8]=a*C+o*D+s*j+c*P,i[12]=a*w+o*O+s*ee+c*te,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*N,i[9]=l*C+u*D+d*j+f*P,i[13]=l*w+u*O+d*ee+f*te,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*N,i[10]=p*C+m*D+h*j+g*P,i[14]=p*w+m*O+h*ee+g*te,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*N,i[11]=_*C+v*D+y*j+b*P,i[15]=_*w+v*O+y*ee+b*te,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=vu.set(r[0],r[1],r[2]).length(),o=vu.set(r[4],r[5],r[6]).length(),s=vu.set(r[8],r[9],r[10]).length();i<0&&(a=-a),yu.copy(this);let c=1/a,l=1/o,u=1/s;return yu.elements[0]*=c,yu.elements[1]*=c,yu.elements[2]*=c,yu.elements[4]*=l,yu.elements[5]*=l,yu.elements[6]*=l,yu.elements[8]*=u,yu.elements[9]*=u,yu.elements[10]*=u,t.setFromRotationMatrix(yu),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=Ec,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=Ec,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},vu=new X,yu=new _u,bu=new X(0,0,0),xu=new X(1,1,1),Su=new X,Cu=new X,wu=new X,Tu=new _u,Eu=new Sl,ed=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(hl(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-hl(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(hl(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-hl(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(hl(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-hl(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:q(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Tu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Tu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Eu.setFromEuler(this),this.setFromQuaternion(Eu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ed.DEFAULT_ORDER=`XYZ`;var td=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},nd=0,rd=new X,id=new Sl,ad=new _u,od=new X,sd=new X,cd=new X,ld=new Sl,ud=new X(1,0,0),dd=new X(0,1,0),fd=new X(0,0,1),pd={type:`added`},md={type:`removed`},hd={type:`childadded`,child:null},gd={type:`childremoved`,child:null},_d=class e extends ul{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:nd++}),this.uuid=ml(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new X,n=new ed,r=new Sl,i=new X(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new _u},normalMatrix:{value:new Z}}),this.matrix=new _u,this.matrixWorld=new _u,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new td,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return id.setFromAxisAngle(e,t),this.quaternion.multiply(id),this}rotateOnWorldAxis(e,t){return id.setFromAxisAngle(e,t),this.quaternion.premultiply(id),this}rotateX(e){return this.rotateOnAxis(ud,e)}rotateY(e){return this.rotateOnAxis(dd,e)}rotateZ(e){return this.rotateOnAxis(fd,e)}translateOnAxis(e,t){return rd.copy(e).applyQuaternion(this.quaternion),this.position.add(rd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ud,e)}translateY(e){return this.translateOnAxis(dd,e)}translateZ(e){return this.translateOnAxis(fd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ad.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?od.copy(e):od.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),sd.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ad.lookAt(sd,od,this.up):ad.lookAt(od,sd,this.up),this.quaternion.setFromRotationMatrix(ad),r&&(ad.extractRotation(r.matrixWorld),id.setFromRotationMatrix(ad),this.quaternion.premultiply(id.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(J(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(pd),hd.child=e,this.dispatchEvent(hd),hd.child=null):J(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(md),gd.child=e,this.dispatchEvent(gd),gd.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ad.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ad.multiply(e.parent.matrixWorld)),e.applyMatrix4(ad),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(pd),hd.child=e,this.dispatchEvent(hd),hd.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sd,e,cd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sd,ld,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};_d.DEFAULT_UP=new X(0,1,0),_d.DEFAULT_MATRIX_AUTO_UPDATE=!0,_d.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var vd=class extends _d{constructor(){super(),this.isGroup=!0,this.type=`Group`}},yd={type:`move`},bd=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new vd,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new vd,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new vd,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(yd)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new vd;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},xd={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Sd={h:0,s:0,l:0},Cd={h:0,s:0,l:0};function wd(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Td=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=bc){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,tu.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=tu.workingColorSpace){return this.r=e,this.g=t,this.b=n,tu.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=tu.workingColorSpace){if(e=gl(e,1),t=hl(t,0,1),n=hl(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=wd(i,r,e+1/3),this.g=wd(i,r,e),this.b=wd(i,r,e-1/3)}return tu.colorSpaceToWorking(this,r),this}setStyle(e,t=bc){function n(t){t!==void 0&&parseFloat(t)<1&&q(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:q(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);q(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=bc){let n=xd[e.toLowerCase()];return n===void 0?q(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=nu(e.r),this.g=nu(e.g),this.b=nu(e.b),this}copyLinearToSRGB(e){return this.r=ru(e.r),this.g=ru(e.g),this.b=ru(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=bc){return tu.workingToColorSpace(Ed.copy(this),e),Math.round(hl(Ed.r*255,0,255))*65536+Math.round(hl(Ed.g*255,0,255))*256+Math.round(hl(Ed.b*255,0,255))}getHexString(e=bc){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=tu.workingColorSpace){tu.workingToColorSpace(Ed.copy(this),t);let n=Ed.r,r=Ed.g,i=Ed.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=tu.workingColorSpace){return tu.workingToColorSpace(Ed.copy(this),t),e.r=Ed.r,e.g=Ed.g,e.b=Ed.b,e}getStyle(e=bc){tu.workingToColorSpace(Ed.copy(this),e);let t=Ed.r,n=Ed.g,r=Ed.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Sd),this.setHSL(Sd.h+e,Sd.s+t,Sd.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Sd),e.getHSL(Cd);let n=_l(Sd.h,Cd.h,t),r=_l(Sd.s,Cd.s,t),i=_l(Sd.l,Cd.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ed=new Td;Td.NAMES=xd;var ef=class extends _d{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ed,this.environmentIntensity=1,this.environmentRotation=new ed,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},tf=new X,nf=new X,rf=new X,af=new X,of=new X,sf=new X,cf=new X,lf=new X,uf=new X,df=new X,ff=new fu,pf=new fu,mf=new fu,hf=class e{constructor(e=new X,t=new X,n=new X){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),tf.subVectors(e,t),r.cross(tf);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){tf.subVectors(r,t),nf.subVectors(n,t),rf.subVectors(e,t);let a=tf.dot(tf),o=tf.dot(nf),s=tf.dot(rf),c=nf.dot(nf),l=nf.dot(rf),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,af)!==null&&af.x>=0&&af.y>=0&&af.x+af.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,af)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,af.x),s.addScaledVector(a,af.y),s.addScaledVector(o,af.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ff.setScalar(0),pf.setScalar(0),mf.setScalar(0),ff.fromBufferAttribute(e,t),pf.fromBufferAttribute(e,n),mf.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ff,i.x),a.addScaledVector(pf,i.y),a.addScaledVector(mf,i.z),a}static isFrontFacing(e,t,n,r){return tf.subVectors(n,t),nf.subVectors(e,t),tf.cross(nf).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return tf.subVectors(this.c,this.b),nf.subVectors(this.a,this.b),tf.cross(nf).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;of.subVectors(r,n),sf.subVectors(i,n),lf.subVectors(e,n);let s=of.dot(lf),c=sf.dot(lf);if(s<=0&&c<=0)return t.copy(n);uf.subVectors(e,r);let l=of.dot(uf),u=sf.dot(uf);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(of,a);df.subVectors(e,i);let f=of.dot(df),p=sf.dot(df);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(sf,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return cf.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(cf,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(of,a).addScaledVector(sf,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},gf=class{constructor(e=new X(1/0,1/0,1/0),t=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(vf.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(vf.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=vf.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,vf):vf.fromBufferAttribute(r,t),vf.applyMatrix4(e.matrixWorld),this.expandByPoint(vf);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),yf.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),yf.copy(e.boundingBox)),yf.applyMatrix4(e.matrixWorld),this.union(yf)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,vf),vf.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ef),ep.subVectors(this.max,Ef),bf.subVectors(e.a,Ef),xf.subVectors(e.b,Ef),Sf.subVectors(e.c,Ef),Cf.subVectors(xf,bf),wf.subVectors(Sf,xf),Tf.subVectors(bf,Sf);let t=[0,-Cf.z,Cf.y,0,-wf.z,wf.y,0,-Tf.z,Tf.y,Cf.z,0,-Cf.x,wf.z,0,-wf.x,Tf.z,0,-Tf.x,-Cf.y,Cf.x,0,-wf.y,wf.x,0,-Tf.y,Tf.x,0];return!rp(t,bf,xf,Sf,ep)||(t=[1,0,0,0,1,0,0,0,1],!rp(t,bf,xf,Sf,ep))?!1:(tp.crossVectors(Cf,wf),t=[tp.x,tp.y,tp.z],rp(t,bf,xf,Sf,ep))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,vf).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(vf).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(_f[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_f[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_f[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_f[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_f[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_f[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_f[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_f[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_f)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},_f=[new X,new X,new X,new X,new X,new X,new X,new X],vf=new X,yf=new gf,bf=new X,xf=new X,Sf=new X,Cf=new X,wf=new X,Tf=new X,Ef=new X,ep=new X,tp=new X,np=new X;function rp(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){np.fromArray(e,a);let o=i.x*Math.abs(np.x)+i.y*Math.abs(np.y)+i.z*Math.abs(np.z),s=t.dot(np),c=n.dot(np),l=r.dot(np);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var ip=new X,ap=new Y,op=0,sp=class extends ul{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:op++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Tc,this.updateRanges=[],this.gpuType=po,this.version=0,this._normalizationScale=e===void 0?void 0:yl(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ap.fromBufferAttribute(this,t),ap.applyMatrix3(e),this.setXY(t,ap.x,ap.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ip.fromBufferAttribute(this,t),ip.applyMatrix3(e),this.setXYZ(t,ip.x,ip.y,ip.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ip.fromBufferAttribute(this,t),ip.applyMatrix4(e),this.setXYZ(t,ip.x,ip.y,ip.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ip.fromBufferAttribute(this,t),ip.applyNormalMatrix(e),this.setXYZ(t,ip.x,ip.y,ip.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ip.fromBufferAttribute(this,t),ip.transformDirection(e),this.setXYZ(t,ip.x,ip.y,ip.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?bl(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?xl(e,this.array):Math.round(e*t)}},cp=class extends sp{constructor(e,t,n){super(new Uint16Array(e),t,n)}},lp=class extends sp{constructor(e,t,n){super(new Uint32Array(e),t,n)}},up=class extends sp{constructor(e,t,n){super(new Float32Array(e),t,n)}},dp=new gf,fp=new X,pp=new X,mp=class{constructor(e=new X,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?dp.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;fp.subVectors(e,this.center);let t=fp.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(fp,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(pp.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(fp.copy(e.center).add(pp)),this.expandByPoint(fp.copy(e.center).sub(pp))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},hp=0,gp=new _u,_p=new _d,vp=new X,yp=new gf,bp=new gf,xp=new X,Sp=class e extends ul{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hp++}),this.uuid=ml(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(el(e)?lp:cp)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Z().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return gp.makeRotationFromQuaternion(e),this.applyMatrix4(gp),this}rotateX(e){return gp.makeRotationX(e),this.applyMatrix4(gp),this}rotateY(e){return gp.makeRotationY(e),this.applyMatrix4(gp),this}rotateZ(e){return gp.makeRotationZ(e),this.applyMatrix4(gp),this}translate(e,t,n){return gp.makeTranslation(e,t,n),this.applyMatrix4(gp),this}scale(e,t,n){return gp.makeScale(e,t,n),this.applyMatrix4(gp),this}lookAt(e){return _p.lookAt(e),_p.updateMatrix(),this.applyMatrix4(_p.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vp).negate(),this.translate(vp.x,vp.y,vp.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new up(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&q(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new gf);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)J(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];yp.setFromBufferAttribute(n),this.morphTargetsRelative?(xp.addVectors(this.boundingBox.min,yp.min),this.boundingBox.expandByPoint(xp),xp.addVectors(this.boundingBox.max,yp.max),this.boundingBox.expandByPoint(xp)):(this.boundingBox.expandByPoint(yp.min),this.boundingBox.expandByPoint(yp.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&J(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new mp);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)J(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new X,1/0);else if(e){let n=this.boundingSphere.center;if(yp.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];bp.setFromBufferAttribute(n),this.morphTargetsRelative?(xp.addVectors(yp.min,bp.min),yp.expandByPoint(xp),xp.addVectors(yp.max,bp.max),yp.expandByPoint(xp)):(yp.expandByPoint(bp.min),yp.expandByPoint(bp.max))}yp.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)xp.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(xp));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)xp.fromBufferAttribute(a,t),o&&(vp.fromBufferAttribute(e,t),xp.add(vp)),r=Math.max(r,n.distanceToSquared(xp))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&J(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){J(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new sp(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new X,s[e]=new X;let l=new X,u=new X,d=new X,f=new Y,p=new Y,m=new Y,h=new X,g=new X;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new X,b=new X,x=new X,S=new X;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new sp(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new X,i=new X,a=new X,o=new X,s=new X,c=new X,l=new X,u=new X;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)xp.fromBufferAttribute(e,t),xp.normalize(),e.setXYZ(t,xp.x,xp.y,xp.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new sp(a,r,i)}if(this.index===null)return q(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Cp=new X,wp=new X,Tp=new Z,Ep=class{constructor(e=new X(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Cp.subVectors(n,t).cross(wp.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Cp),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Tp.getNormalMatrix(e),r=this.coplanarPoint(Cp).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},em=0,tm=class extends ul{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:em++}),this.uuid=ml(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Td(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=wc,this.stencilZFail=wc,this.stencilZPass=wc,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){q(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?q(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Td().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Ep().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new Y().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Y().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},nm=new X,rm=new X,im=new X,am=new X,om=class{constructor(e=new X,t=new X(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,nm)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=nm.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(nm.copy(this.origin).addScaledVector(this.direction,t),nm.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){rm.copy(e).add(t).multiplyScalar(.5),im.copy(t).sub(e).normalize(),am.copy(this.origin).sub(rm);let i=e.distanceTo(t)*.5,a=-this.direction.dot(im),o=am.dot(this.direction),s=-am.dot(im),c=am.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(rm).addScaledVector(im,d),f}intersectSphere(e,t){if(e.radius<0)return null;nm.subVectors(e.center,this.origin);let n=nm.dot(this.direction),r=nm.dot(nm)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,nm)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let N=S/w,P=C/w,te=1/w,F=T-N*D,I=E-P*D,L=O-N*A,ne=k-P*A,R=j-N*M,z=ee-P*M,re=R*ne-z*L,ie=F*z-I*R,ae=L*I-ne*F;if(r){if(re<0||ie<0||ae<0)return null}else if((re<0||ie<0||ae<0)&&(re>0||ie>0||ae>0))return null;let oe=re+ie+ae;if(oe===0)return null;let B=te*(re*D+ie*A+ae*M);return(oe>0?B<0:B>0)?null:this.at(B/oe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},sm=class extends tm{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Td(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ed,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},cm=new _u,lm=new om,um=new mp,dm=new X,fm=new X,pm=new X,mm=new X,hm=new X,gm=new X,_m=new X,vm=new X,ym=class extends _d{constructor(e=new Sp,t=new sm){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){gm.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(hm.fromBufferAttribute(s,e),a?gm.addScaledVector(hm,r):gm.addScaledVector(hm.sub(t),r))}t.add(gm)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),um.copy(n.boundingSphere),um.applyMatrix4(i),lm.copy(e.ray).recast(e.near),um.containsPoint(lm.origin)===!1&&(lm.intersectSphere(um,dm)===null||lm.origin.distanceToSquared(dm)>(e.far-e.near)**2)||(cm.copy(i).invert(),lm.copy(e.ray).applyMatrix4(cm),(n.boundingBox===null||lm.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,lm)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=xm(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=xm(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=xm(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=xm(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function bm(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;vm.copy(s),vm.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(vm);return c<n.near||c>n.far?null:{distance:c,point:vm.clone(),object:e}}function xm(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,fm),e.getVertexPosition(c,pm),e.getVertexPosition(l,mm);let u=bm(e,t,n,r,fm,pm,mm,_m);if(u){let e=new X;hf.getBarycoord(_m,fm,pm,mm,e),i&&(u.uv=hf.getInterpolatedAttribute(i,s,c,l,e,new Y)),a&&(u.uv1=hf.getInterpolatedAttribute(a,s,c,l,e,new Y)),o&&(u.normal=hf.getInterpolatedAttribute(o,s,c,l,e,new X),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new X,materialIndex:0};hf.getNormal(fm,pm,mm,t.normal),u.face=t,u.barycoord=e}return u}var Sm=class extends du{constructor(e=null,t=1,n=1,r,i,a,o,s,c=eo,l=eo,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Cm=new mp,wm=new Y(.5,.5),Tm=new X,Em=class{constructor(e=new Ep,t=new Ep,n=new Ep,r=new Ep,i=new Ep,a=new Ep){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ec,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Cm.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Cm.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Cm)}intersectsSprite(e){return Cm.center.set(0,0,0),Cm.radius=.7071067811865476+wm.distanceTo(e.center),Cm.applyMatrix4(e.matrixWorld),this.intersectsSphere(Cm)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(Tm.x=r.normal.x>0?e.max.x:e.min.x,Tm.y=r.normal.y>0?e.max.y:e.min.y,Tm.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(Tm)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},eh=new _u,th=class e{constructor(){this.coordinateSystem=Ec,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];eh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new Em),n[e].setFromProjectionMatrix(eh,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new Em),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},nh=class extends du{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},rh=class extends du{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ih=class extends du{constructor(e,t,n=fo,r,i,a,o=eo,s=eo,c,l=Co,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new su(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},ah=class extends ih{constructor(e,t=fo,n=301,r,i,a=eo,o=eo,s,c=Co){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},oh=class extends du{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},sh=class e extends Sp{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new up(c,3)),this.setAttribute(`normal`,new up(l,3)),this.setAttribute(`uv`,new up(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new X;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},ch=class e extends Sp{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new X,l=new Y;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new up(a,3)),this.setAttribute(`normal`,new up(o,3)),this.setAttribute(`uv`,new up(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},lh=class e extends Sp{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new X,_=new X,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new up(u,3)),this.setAttribute(`normal`,new up(d,3)),this.setAttribute(`uv`,new up(f,2));function _(n){let i=p,a=new Y,m=new X,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},uh=class e extends lh{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},dh=class e extends Sp{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new X,r=new X,i=new X;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new X;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new X;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new up(i,3)),this.setAttribute(`normal`,new up(i.slice(),3)),this.setAttribute(`uv`,new up(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new X,t=new X,n=new X,r=new X,o=new Y,s=new Y,c=new Y;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},fh=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){q(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new Y:new X);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new X,r=[],i=[],a=[],o=new X,s=new _u;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new X)}i[0]=new X,a[0]=new X;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(hl(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(hl(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},ph=class extends fh{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new Y){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},mh=class extends ph{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function hh(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var gh=new X,_h=new X,vh=new hh,yh=new hh,bh=new hh,xh=class extends fh{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new X){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o,c,l;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1),this.closed||o>0?c=r[(o-1)%i]:(_h.subVectors(r[0],r[1]).add(r[0]),c=_h);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(gh.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=gh),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),vh.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),yh.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),bh.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(vh.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),yh.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),bh.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(vh.calc(s),yh.calc(s),bh.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new X().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Sh(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Ch(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+function(e,t){return 2*(1-e)*e*t}(e,n)+function(e,t){return e*e*t}(e,r)}function wh(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var Th=class extends fh{constructor(e=new Y,t=new Y,n=new Y,r=new Y){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new Y){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(wh(e,r.x,i.x,a.x,o.x),wh(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Eh=class extends fh{constructor(e=new X,t=new X,n=new X,r=new X){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new X){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(wh(e,r.x,i.x,a.x,o.x),wh(e,r.y,i.y,a.y,o.y),wh(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},eg=class extends fh{constructor(e=new Y,t=new Y){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new Y){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Y){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},tg=class extends fh{constructor(e=new X,t=new X){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new X){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new X){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ng=class extends fh{constructor(e=new Y,t=new Y,n=new Y){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Y){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Ch(e,r.x,i.x,a.x),Ch(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},rg=class extends fh{constructor(e=new X,t=new X,n=new X){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new X){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Ch(e,r.x,i.x,a.x),Ch(e,r.y,i.y,a.y),Ch(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ig=Object.freeze({__proto__:null,ArcCurve:mh,CatmullRomCurve3:xh,CubicBezierCurve:Th,CubicBezierCurve3:Eh,EllipseCurve:ph,LineCurve:eg,LineCurve3:tg,QuadraticBezierCurve:ng,QuadraticBezierCurve3:rg,SplineCurve:class extends fh{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new Y){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Sh(o,s.x,c.x,l.x,u.x),Sh(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new Y().fromArray(n))}return this}}}),ag=class e extends dh{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},og=class e extends Sp{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new up(p,3)),this.setAttribute(`normal`,new up(m,3)),this.setAttribute(`uv`,new up(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},sg=class e extends Sp{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new X,d=new X,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new up(p,3)),this.setAttribute(`normal`,new up(m,3)),this.setAttribute(`uv`,new up(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},cg=class e extends Sp{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new X,f=new X,p=new X;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new up(c,3)),this.setAttribute(`normal`,new up(l,3)),this.setAttribute(`uv`,new up(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},lg=class e extends Sp{constructor(e=new rg(new X(-1,-1,0),new X(-1,1,0),new X(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new X,s=new X,c=new Y,l=new X,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),h()})(),this.setIndex(p),this.setAttribute(`position`,new up(u,3)),this.setAttribute(`normal`,new up(d,3)),this.setAttribute(`uv`,new up(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function h(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new ig[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function ug(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(fg(i))i.isRenderTargetTexture?(q(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(fg(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function dg(e){let t={};for(let n=0;n<e.length;n++){let r=ug(e[n]);for(let e in r)t[e]=r[e]}return t}function fg(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function pg(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function mg(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:tu.workingColorSpace}var hg={clone:ug,merge:dg},gg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,_g=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vg=class extends tm{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=gg,this.fragmentShader=_g,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ug(e.uniforms),this.uniformsGroups=pg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Td().setHex(r.value);break;case`v2`:this.uniforms[n].value=new Y().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new X().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new fu().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Z().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new _u().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},yg=class extends vg{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},bg=class extends tm{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Td(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Td(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Y(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ed,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},xg=class extends tm{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=yc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Sg=class extends tm{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Cg(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function wg(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Tg=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Eg=class extends Tg{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:gc,endingEnd:gc}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case _c:i=e,o=2*t-n;break;case vc:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case _c:a=e,s=2*n-t;break;case vc:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},e_=class extends Tg{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},t_=class extends Tg{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},n_=class extends Tg{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=a_(n,t,g,y,r);i[p]=r_(x,o,_,b,m)}return i}};function r_(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function i_(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function a_(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=r_(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=i_(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var o_=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Cg(t,this.TimeBufferType),this.values=Cg(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Cg(e.times,Array),values:Cg(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),wg(e.settings)&&(n.settings={inTangents:Cg(e.settings.inTangents,Array),outTangents:Cg(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new t_(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new e_(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Eg(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new n_(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case fc:t=this.InterpolantFactoryMethodDiscrete;break;case pc:t=this.InterpolantFactoryMethodLinear;break;case mc:t=this.InterpolantFactoryMethodSmooth;break;case hc:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return q(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return fc;case this.InterpolantFactoryMethodLinear:return pc;case this.InterpolantFactoryMethodSmooth:return mc;case this.InterpolantFactoryMethodBezier:return hc}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;wg(this.settings)&&(s_(this.settings.inTangents,e),s_(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;wg(this.settings)&&(c_(this.settings.inTangents,e),c_(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(J(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(J(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){J(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){J(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&tl(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){J(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===mc,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,wg(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function s_(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function c_(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}o_.prototype.ValueTypeName=``,o_.prototype.TimeBufferType=Float32Array,o_.prototype.ValueBufferType=Float32Array,o_.prototype.DefaultInterpolation=pc;var l_=class extends o_{constructor(e,t,n){super(e,t,n)}};l_.prototype.ValueTypeName=`bool`,l_.prototype.ValueBufferType=Array,l_.prototype.DefaultInterpolation=fc,l_.prototype.InterpolantFactoryMethodLinear=void 0,l_.prototype.InterpolantFactoryMethodSmooth=void 0;var u_=class extends o_{constructor(e,t,n,r){super(e,t,n,r)}};u_.prototype.ValueTypeName=`color`;var d_=class extends o_{constructor(e,t,n,r){super(e,t,n,r)}};d_.prototype.ValueTypeName=`number`;var f_=class extends Tg{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Sl.slerpFlat(i,0,a,c-o,a,c,s);return i}},p_=class extends o_{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new f_(this.times,this.values,this.getValueSize(),e)}};p_.prototype.ValueTypeName=`quaternion`,p_.prototype.InterpolantFactoryMethodSmooth=void 0;var m_=class extends o_{constructor(e,t,n){super(e,t,n)}};m_.prototype.ValueTypeName=`string`,m_.prototype.ValueBufferType=Array,m_.prototype.DefaultInterpolation=fc,m_.prototype.InterpolantFactoryMethodLinear=void 0,m_.prototype.InterpolantFactoryMethodSmooth=void 0;var h_=class extends o_{constructor(e,t,n,r){super(e,t,n,r)}};h_.prototype.ValueTypeName=`vector`;var g_=class extends _d{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Td(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},__=class extends g_{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(_d.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Td(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},v_=new _u,y_=new X,b_=new X,x_=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Y(512,512),this.mapType=oo,this.map=null,this.mapPass=null,this.matrix=new _u,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Em,this._frameExtents=new Y(1,1),this._viewportCount=1,this._viewports=[new fu(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;y_.setFromMatrixPosition(e.matrixWorld),t.position.copy(y_),b_.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(b_),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){v_.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(v_,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(v_)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},S_=new X,C_=new Sl,w_=new X,T_=class extends _d{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new _u,this.projectionMatrix=new _u,this.projectionMatrixInverse=new _u,this.coordinateSystem=Ec,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(S_,C_,w_),w_.x===1&&w_.y===1&&w_.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(S_,C_,w_.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(S_,C_,w_),w_.x===1&&w_.y===1&&w_.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(S_,C_,w_.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},E_=new X,e1=new Y,t1=new Y,n1=class extends T_{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=pl*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(fl*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return pl*2*Math.atan(Math.tan(fl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){E_.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(E_.x,E_.y).multiplyScalar(-e/E_.z),E_.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(E_.x,E_.y).multiplyScalar(-e/E_.z)}getViewSize(e,t){return this.getViewBounds(e,e1,t1),t.subVectors(t1,e1)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(fl*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},r1=class extends T_{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},i1=class extends x_{constructor(){super(new r1(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},a1=class extends g_{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(_d.DEFAULT_UP),this.updateMatrix(),this.target=new _d,this.shadow=new i1}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},o1=-90,s1=1,c1=class extends _d{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new n1(o1,s1,e,t);r.layers=this.layers,this.add(r);let i=new n1(o1,s1,e,t);i.layers=this.layers,this.add(i);let a=new n1(o1,s1,e,t);a.layers=this.layers,this.add(a);let o=new n1(o1,s1,e,t);o.layers=this.layers,this.add(o);let s=new n1(o1,s1,e,t);s.layers=this.layers,this.add(s);let c=new n1(o1,s1,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},l1=class extends n1{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},u1=RegExp(`[\\[\\]\\.:\\/]`,`g`),d1=`[^\\[\\]\\.:\\/]`,f1=`((?:WC+[\\/:])*)`.replace(`WC`,d1),p1=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,d1),m1=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,d1),h1=RegExp(`^`+f1+`([^\\[\\]:\\/]+)?`+p1+m1+`$`),g1=[`material`,`materials`,`bones`,`map`],_1=class{constructor(e,t,n){let r=n||v1.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},v1=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(u1,``)}static parseTrackName(e){let t=h1.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);g1.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){q(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){J(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){J(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){J(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){J(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){J(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){J(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){J(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){J(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){J(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){J(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};v1.Composite=_1,v1.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},v1.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},v1.prototype.GetterByBindingType=[v1.prototype._getValue_direct,v1.prototype._getValue_array,v1.prototype._getValue_arrayElement,v1.prototype._getValue_toArray],v1.prototype.SetterByBindingTypeAndVersioning=[[v1.prototype._setValue_direct,v1.prototype._setValue_direct_setNeedsUpdate,v1.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[v1.prototype._setValue_array,v1.prototype._setValue_array_setNeedsUpdate,v1.prototype._setValue_array_setMatrixWorldNeedsUpdate],[v1.prototype._setValue_arrayElement,v1.prototype._setValue_arrayElement_setNeedsUpdate,v1.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[v1.prototype._setValue_fromArray,v1.prototype._setValue_fromArray_setNeedsUpdate,v1.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var y1=new _u,b1=class{constructor(e,t,n=0,r=1/0){this.ray=new om(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new td,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):J(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return y1.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(y1),this}intersectObject(e,t=!0,n=[]){return S1(e,this,n,t),n.sort(x1),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)S1(e[r],this,n,t);return n.sort(x1),n}};function x1(e,t){return e.distance-t.distance}function S1(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)S1(r[e],t,n,!0)}}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});function C1(e,t,n,r){let i=w1(r);switch(n){case bo:return e*t;case To:case Eo:return e*t/i.components*i.byteLength;case es:case ts:return e*t*2/i.components*i.byteLength;case xo:return e*t*3/i.components*i.byteLength;case So:case ns:return e*t*4/i.components*i.byteLength;case rs:case is:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case as:case os:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case cs:case us:return Math.max(e,16)*Math.max(t,8)/4;case ss:case ls:return Math.max(e,8)*Math.max(t,8)/2;case ds:case fs:case ms:case hs:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ps:case gs:case _s:case vs:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ys:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case bs:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case xs:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Ss:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Cs:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ws:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Ts:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Es:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case ec:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case tc:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case nc:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case rc:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case ic:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case ac:case oc:case sc:return Math.ceil(e/4)*Math.ceil(t/4)*16;case cc:case lc:return Math.ceil(e/4)*Math.ceil(t/4)*8;case uc:case dc:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function w1(e){switch(e){case oo:case so:return{byteLength:1,components:1};case lo:case co:case mo:return{byteLength:2,components:1};case ho:case go:return{byteLength:2,components:4};case fo:case uo:case po:return{byteLength:4,components:1};case vo:case yo:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?q(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);var T1=t({DirectionalLight:()=>a1,Group:()=>vd,HemisphereLight:()=>__,Mesh:()=>ym,MeshStandardMaterial:()=>bg,PerspectiveCamera:()=>n1,Scene:()=>ef,SphereGeometry:()=>sg,TorusGeometry:()=>cg,WebGLRenderer:()=>t6});function E1(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function e0(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var t0={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Q={common:{diffuse:{value:new Td(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Z}},envmap:{envMap:{value:null},envMapRotation:{value:new Z},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Z}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Z}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Z},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Z},normalScale:{value:new Y(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Z},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Z}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Z}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Z}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Td(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Td(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0},uvTransform:{value:new Z}},sprite:{diffuse:{value:new Td(0xffffff)},opacity:{value:1},center:{value:new Y(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Z},alphaMap:{value:null},alphaMapTransform:{value:new Z},alphaTest:{value:0}}},n0={basic:{uniforms:dg([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:t0.meshbasic_vert,fragmentShader:t0.meshbasic_frag},lambert:{uniforms:dg([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new Td(0)},envMapIntensity:{value:1}}]),vertexShader:t0.meshlambert_vert,fragmentShader:t0.meshlambert_frag},phong:{uniforms:dg([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new Td(0)},specular:{value:new Td(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:t0.meshphong_vert,fragmentShader:t0.meshphong_frag},standard:{uniforms:dg([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new Td(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:t0.meshphysical_vert,fragmentShader:t0.meshphysical_frag},toon:{uniforms:dg([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new Td(0)}}]),vertexShader:t0.meshtoon_vert,fragmentShader:t0.meshtoon_frag},matcap:{uniforms:dg([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:t0.meshmatcap_vert,fragmentShader:t0.meshmatcap_frag},points:{uniforms:dg([Q.points,Q.fog]),vertexShader:t0.points_vert,fragmentShader:t0.points_frag},dashed:{uniforms:dg([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:t0.linedashed_vert,fragmentShader:t0.linedashed_frag},depth:{uniforms:dg([Q.common,Q.displacementmap]),vertexShader:t0.depth_vert,fragmentShader:t0.depth_frag},normal:{uniforms:dg([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:t0.meshnormal_vert,fragmentShader:t0.meshnormal_frag},sprite:{uniforms:dg([Q.sprite,Q.fog]),vertexShader:t0.sprite_vert,fragmentShader:t0.sprite_frag},background:{uniforms:{uvTransform:{value:new Z},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:t0.background_vert,fragmentShader:t0.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Z}},vertexShader:t0.backgroundCube_vert,fragmentShader:t0.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:t0.cube_vert,fragmentShader:t0.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:t0.equirect_vert,fragmentShader:t0.equirect_frag},distance:{uniforms:dg([Q.common,Q.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:t0.distance_vert,fragmentShader:t0.distance_frag},shadow:{uniforms:dg([Q.lights,Q.fog,{color:{value:new Td(0)},opacity:{value:1}}]),vertexShader:t0.shadow_vert,fragmentShader:t0.shadow_frag}};n0.physical={uniforms:dg([n0.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Z},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Z},clearcoatNormalScale:{value:new Y(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Z},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Z},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Z},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Z},sheen:{value:0},sheenColor:{value:new Td(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Z},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Z},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Z},transmissionSamplerSize:{value:new Y},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Z},attenuationDistance:{value:0},attenuationColor:{value:new Td(0)},specularColor:{value:new Td(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Z},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Z},anisotropyVector:{value:new Y},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Z}}]),vertexShader:t0.meshphysical_vert,fragmentShader:t0.meshphysical_frag};var r0={r:0,b:0,g:0},i0=new _u,a0=new Z;a0.set(-1,0,0,0,1,0,0,0,1);function o0(e,t,n,r,i,a){let o=new Td(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(r0,mg(e)),n.buffers.color.setClear(r0.r,r0.g,r0.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new ym(new sh(1,1,1),new vg({name:`BackgroundCubeMaterial`,uniforms:ug(n0.backgroundCube.uniforms),vertexShader:n0.backgroundCube.vertexShader,fragmentShader:n0.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(i0.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(a0),l.material.toneMapped=tu.getTransfer(i.colorSpace)!==Cc,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new ym(new og(2,2),new vg({name:`BackgroundMaterial`,uniforms:ug(n0.background.uniforms),vertexShader:n0.background.vertexShader,fragmentShader:n0.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=tu.getTransfer(i.colorSpace)!==Cc,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function s0(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function c0(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function l0(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(q(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&q(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&q(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function u0(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Ep,s=new Z,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var d0=class extends mu{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new nh(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new sh(5,5,5),i=new vg({name:`CubemapFromEquirect`,uniforms:ug(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new ym(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ro),new c1(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},f0=256,p0=3,m0=20,h0=256,g0=16,_0=3,v0=new X,y0=new Td,b0=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new c1(1,10,null),this._boxMesh=new ym(new sh(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=v0}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(y0));let h=new c1(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ev(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=E0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(f0,vl(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?f0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=x0(e,!1,!1),n=Math.log2(e)-p0;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=x0(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=ev()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=E0()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=C0(),this._integrationMaterial=w0());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/g0);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-_0)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(h0*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=T0());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function x0(e,t,n){return new d0(e,{minFilter:ao,generateMipmaps:t,type:mo,colorSpace:xc,depthBuffer:n})}function S0(e,t,n){return new vg({name:e,uniforms:t,vertexShader:t0.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function C0(){return S0(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${h0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function w0(){return S0(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:g0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function T0(){return S0(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${m0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function E0(){return S0(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ev(){return S0(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function tv(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new d0(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new b0(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new b0(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function nv(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&sl(`WebGLRenderer: `+e+` extension not supported.`),t}}}function rv(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?lp:cp)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function iv(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function av(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:J(`WebGLInfo: Unknown draw mode:`,r)}}}}function ov(e,t,n){let r=new WeakMap,i=new fu;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new hu(h,p,m,u);g.type=po,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Y(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function sv(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var cv={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function lv(e,t,n,r,i,a){let o=new mu(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new Sp;u.setAttribute(`position`,new up([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new up([0,2,0,0,2,0],2));let d=new yg({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new ym(u,d),p=new r1(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new mu(t,n,{type:mo,depthBuffer:!1,stencilBuffer:!1}),c=new mu(t,n,{type:mo,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new ih(t,n),a===!0&&(l.format=wo,l.type=_o)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=_,g=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},tu.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=cv[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),d.dispose()}}var uv=new du,dv=new ih(1,1),fv=new ah(1),pv=new hu,mv=new gu,hv=new nh,gv=[],_v=[],vv=new Float32Array(16),yv=new Float32Array(9),bv=new Float32Array(4);function xv(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=gv[i];if(a===void 0&&(a=new Float32Array(i),gv[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Sv(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Cv(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function wv(e,t){let n=_v[t];n===void 0&&(n=new Int32Array(t),_v[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Tv(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Ev(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Sv(n,t))return;e.uniform2fv(this.addr,t),Cv(n,t)}}function ey(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Sv(n,t))return;e.uniform3fv(this.addr,t),Cv(n,t)}}function ty(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Sv(n,t))return;e.uniform4fv(this.addr,t),Cv(n,t)}}function ny(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Sv(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Cv(n,t)}else{if(Sv(n,r))return;bv.set(r),e.uniformMatrix2fv(this.addr,!1,bv),Cv(n,r)}}function ry(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Sv(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Cv(n,t)}else{if(Sv(n,r))return;yv.set(r),e.uniformMatrix3fv(this.addr,!1,yv),Cv(n,r)}}function iy(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Sv(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Cv(n,t)}else{if(Sv(n,r))return;vv.set(r),e.uniformMatrix4fv(this.addr,!1,vv),Cv(n,r)}}function ay(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function oy(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Sv(n,t))return;e.uniform2iv(this.addr,t),Cv(n,t)}}function sy(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Sv(n,t))return;e.uniform3iv(this.addr,t),Cv(n,t)}}function cy(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Sv(n,t))return;e.uniform4iv(this.addr,t),Cv(n,t)}}function ly(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function uy(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Sv(n,t))return;e.uniform2uiv(this.addr,t),Cv(n,t)}}function dy(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Sv(n,t))return;e.uniform3uiv(this.addr,t),Cv(n,t)}}function fy(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Sv(n,t))return;e.uniform4uiv(this.addr,t),Cv(n,t)}}function py(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function my(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?py(dv):uv,n.setTexture2D(t||a,i)}function hy(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||mv,i)}function gy(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?py(fv):hv,n.setTextureCube(t||a,i)}function _y(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||pv,i)}function vy(e){switch(e){case 5126:return Tv;case 35664:return Ev;case 35665:return ey;case 35666:return ty;case 35674:return ny;case 35675:return ry;case 35676:return iy;case 5124:case 35670:return ay;case 35667:case 35671:return oy;case 35668:case 35672:return sy;case 35669:case 35673:return cy;case 5125:return ly;case 36294:return uy;case 36295:return dy;case 36296:return fy;case 35678:case 36198:case 36298:case 36306:case 35682:return my;case 35679:case 36299:case 36307:return hy;case 35680:case 36300:case 36308:case 36293:return gy;case 36289:case 36303:case 36311:case 36292:return _y}}function yy(e,t){e.uniform1fv(this.addr,t)}function by(e,t){let n=xv(t,this.size,2);e.uniform2fv(this.addr,n)}function xy(e,t){let n=xv(t,this.size,3);e.uniform3fv(this.addr,n)}function Sy(e,t){let n=xv(t,this.size,4);e.uniform4fv(this.addr,n)}function Cy(e,t){let n=xv(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function wy(e,t){let n=xv(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ty(e,t){let n=xv(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Ey(e,t){e.uniform1iv(this.addr,t)}function e2(e,t){e.uniform2iv(this.addr,t)}function t2(e,t){e.uniform3iv(this.addr,t)}function n2(e,t){e.uniform4iv(this.addr,t)}function r2(e,t){e.uniform1uiv(this.addr,t)}function i2(e,t){e.uniform2uiv(this.addr,t)}function a2(e,t){e.uniform3uiv(this.addr,t)}function o2(e,t){e.uniform4uiv(this.addr,t)}function s2(e,t,n){let r=this.cache,i=t.length,a=wv(n,i),o;Sv(r,a)||(e.uniform1iv(this.addr,a),Cv(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?py(dv):uv;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function c2(e,t,n){let r=this.cache,i=t.length,a=wv(n,i);Sv(r,a)||(e.uniform1iv(this.addr,a),Cv(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||mv,a[e])}function l2(e,t,n){let r=this.cache,i=t.length,a=wv(n,i),o;Sv(r,a)||(e.uniform1iv(this.addr,a),Cv(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?py(fv):hv;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function u2(e,t,n){let r=this.cache,i=t.length,a=wv(n,i);Sv(r,a)||(e.uniform1iv(this.addr,a),Cv(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||pv,a[e])}function d2(e){switch(e){case 5126:return yy;case 35664:return by;case 35665:return xy;case 35666:return Sy;case 35674:return Cy;case 35675:return wy;case 35676:return Ty;case 5124:case 35670:return Ey;case 35667:case 35671:return e2;case 35668:case 35672:return t2;case 35669:case 35673:return n2;case 5125:return r2;case 36294:return i2;case 36295:return a2;case 36296:return o2;case 35678:case 36198:case 36298:case 36306:case 35682:return s2;case 35679:case 36299:case 36307:return c2;case 35680:case 36300:case 36308:case 36293:return l2;case 36289:case 36303:case 36311:case 36292:return u2}}var f2=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=vy(t.type)}},p2=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=d2(t.type)}},m2=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},h2=/(\w+)(\])?(\[|\.)?/g;function g2(e,t){e.seq.push(t),e.map[t.id]=t}function _2(e,t,n){let r=e.name,i=r.length;for(h2.lastIndex=0;;){let a=h2.exec(r),o=h2.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){g2(n,l===void 0?new f2(s,e,t):new p2(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new m2(s),g2(n,e)),n=e}}}var v2=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);_2(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function y2(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var b2=37297,x2=0;function S2(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var C2=new Z;function w2(e){tu._getMatrix(C2,tu.workingColorSpace,e);let t=`mat3( ${C2.elements.map(e=>e.toFixed(4))} )`;switch(tu.getTransfer(e)){case Sc:return[t,`LinearTransferOETF`];case Cc:return[t,`sRGBTransferOETF`];default:return q(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function T2(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+S2(e.getShaderSource(t),r)}return i}var E2={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},e4=new X;function t4(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function n4(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function r4(e){return e!==``}function i4(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function a4(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var o4=/^[ \t]*#include +<([\w\d./]+)>/gm;function s4(e){return e.replace(o4,c4)}function c4(e,t){let n=t0[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return s4(n)}var l4=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function u4(e){return e.replace(l4,d4)}function d4(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function f4(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var p4={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},m4={302:`ENVMAP_MODE_REFRACTION`},h4={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function g4(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return p4[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:m4[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:h4[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(r4).join(`
`),p=t4(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(r4).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(r4).join(`
`)).length>0&&(g+=`
`)):(h=[f4(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(r4).join(`
`),g=[f4(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:t0.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=E2[t];return n===void 0?(q(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,t0.colorspace_pars_fragment,function(e,t){let n=w2(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(tu.getLuminanceCoefficients(e4),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${e4.x.toFixed(4)}, ${e4.y.toFixed(4)}, ${e4.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(r4).join(`
`)),o=s4(o),o=i4(o,n),o=a4(o,n),s=s4(s),s=i4(s,n),s=a4(s,n),o=u4(o),s=u4(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=y2(i,i.VERTEX_SHADER,v),x=y2(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=T2(i,b,`vertex`),n=T2(i,x,`fragment`);J(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):q(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new v2(i,m),w=n4(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,b2)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=x2++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var _4=0,v4=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new y4(e),t.set(e,n)),n}},y4=class{constructor(e){this.id=_4++,this.code=e,this.usedTimes=0}};function b4(e,t,n,r,i,a){let o=new td,s=new v4,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&q(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=n0[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,te=!!i.matcap,F=!!x,I=F&&x.isPMREMTexture===!0,L=!!i.aoMap,ne=!!i.lightMap,R=!!i.bumpMap&&i.wireframe===!1,z=!!i.normalMap,re=!!i.displacementMap,ie=!!i.emissiveMap,ae=!!i.metalnessMap,oe=!!i.roughnessMap,B=i.anisotropy>0,se=i.clearcoat>0,ce=i.diffuseRoughness>0,le=i.dispersion>0,ue=i.retroreflectivity>0,de=i.iridescence>0,fe=i.sheen>0,pe=i.transmission>0,me=B&&!!i.anisotropyMap,he=se&&!!i.clearcoatMap,ge=se&&!!i.clearcoatNormalMap,_e=se&&!!i.clearcoatRoughnessMap,V=ce&&!!i.diffuseRoughnessMap,ve=de&&!!i.iridescenceMap,ye=de&&!!i.iridescenceThicknessMap,be=fe&&!!i.sheenColorMap,H=fe&&!!i.sheenRoughnessMap,U=!!i.specularMap,W=!!i.specularColorMap,xe=!!i.specularIntensityMap,Se=pe&&!!i.transmissionMap,Ce=pe&&!!i.thicknessMap,we=!!i.gradientMap,Te=!!i.alphaMap,Ee=i.alphaTest>0,et=!!i.alphaHash,tt=!!i.extensions,nt=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(nt=e.toneMapping);let rt=I?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,it={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:tu.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:te,envMap:F,envMapMode:F&&x.mapping,envMapPMREM:I,envMapMaxLod:I?rt.length-1:null,envMapSize:I?rt[0].width:null,aoMap:L,lightMap:ne,bumpMap:R,normalMap:z,displacementMap:re,emissiveMap:ie,normalMapObjectSpace:z&&i.normalMapType===1,normalMapTangentSpace:z&&i.normalMapType===0,packedNormalMap:z&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ae,roughnessMap:oe,anisotropy:B,anisotropyMap:me,clearcoat:se,clearcoatMap:he,clearcoatNormalMap:ge,clearcoatRoughnessMap:_e,diffuseRoughness:ce,diffuseRoughnessMap:V,dispersion:le,retroreflection:ue,iridescence:de,iridescenceMap:ve,iridescenceThicknessMap:ye,sheen:fe,sheenColorMap:be,sheenRoughnessMap:H,specularMap:U,specularColorMap:W,specularIntensityMap:xe,transmission:pe,transmissionMap:Se,thicknessMap:Ce,gradientMap:we,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Te,alphaTest:Ee,alphaHash:et,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:L&&p(i.aoMap.channel),lightMapUv:ne&&p(i.lightMap.channel),bumpMapUv:R&&p(i.bumpMap.channel),normalMapUv:z&&p(i.normalMap.channel),displacementMapUv:re&&p(i.displacementMap.channel),emissiveMapUv:ie&&p(i.emissiveMap.channel),metalnessMapUv:ae&&p(i.metalnessMap.channel),roughnessMapUv:oe&&p(i.roughnessMap.channel),anisotropyMapUv:me&&p(i.anisotropyMap.channel),clearcoatMapUv:he&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:ge&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:_e&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:V&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ve&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ye&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:be&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:H&&p(i.sheenRoughnessMap.channel),specularMapUv:U&&p(i.specularMap.channel),specularColorMapUv:W&&p(i.specularColorMap.channel),specularIntensityMapUv:xe&&p(i.specularIntensityMap.channel),transmissionMapUv:Se&&p(i.transmissionMap.channel),thicknessMapUv:Ce&&p(i.thicknessMap.channel),alphaMapUv:Te&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(z||B),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(P||Te),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&z===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:nt,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&tu.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ie&&i.emissiveMap.isVideoTexture===!0&&tu.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:tt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(tt&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return it.vertexUv1s=c.has(1),it.vertexUv2s=c.has(2),it.vertexUv3s=c.has(3),c.clear(),it},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(m(n,t),h(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=n0[t];n=hg.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new g4(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function x4(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function S4(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function C4(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function w4(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||S4),r.length>1&&r.sort(t||C4),i.length>1&&i.sort(t||C4)}}}function T4(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new w4,e.set(t,[i])):n>=r.length?(i=new w4,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function E4(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new X,color:new Td};break;case`SpotLight`:n={position:new X,direction:new X,color:new Td,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new X,color:new Td,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new X,skyColor:new Td,groundColor:new Td};break;case`RectAreaLight`:n={color:new Td,position:new X,halfWidth:new X,halfHeight:new X}}return e[t.id]=n,n}}}function e3(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Y};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Y,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var t3=0;function n3(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function r3(e){let t=new E4,n=e3(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new X);let i=new X,a=new _u,o=new _u;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(n3);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=t3++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function i3(e){let t=new r3(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function a3(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new i3(e),t.set(n,[a])):r>=i.length?(a=new i3(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var o3=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,s3=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,c3=[new X(1,0,0),new X(-1,0,0),new X(0,1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1)],l3=[new X(0,-1,0),new X(0,-1,0),new X(0,0,1),new X(0,0,-1),new X(0,-1,0),new X(0,-1,0)],u3=new _u,d3=new X,f3=new X;function p3(e,t,n){let r=new Em,i=new Y,a=new Y,o=new fu,s=new xg,c=new Sg,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new vg({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Y},radius:{value:4}},vertexShader:o3,fragmentShader:s3}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Sp;m.setAttribute(`position`,new sp(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new ym(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(q(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){q(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){q(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new mu(i.x,i.y,{format:es,type:mo,minFilter:ro,magFilter:ro,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new ih(i.x,i.y,po),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=Co,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=eo,d.map.depthTexture.magFilter=eo}else l.isPointLight?(d.map=new d0(i.x),d.map.depthTexture=new ah(i.x,fo)):(d.map=new mu(i.x,i.y),d.map.depthTexture=new ih(i.x,i.y,fo)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=Co,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=ro,d.map.depthTexture.magFilter=ro):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=eo,d.map.depthTexture.magFilter=eo);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),d3.setFromMatrixPosition(l.matrixWorld),e.position.copy(d3),f3.copy(e.position),f3.add(c3[t]),e.up.copy(l3[t]),e.lookAt(f3),e.updateMatrixWorld(),n.makeTranslation(-d3.x,-d3.y,-d3.z),u3.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(u3,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new mu(i.x,i.y,{format:es,type:mo}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function m3(e,t){let n=new function(){let t=!1,n=new fu,r=null,i=new fu(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?R(e.DEPTH_TEST):z(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ll[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?R(e.STENCIL_TEST):z(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Td(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let M=null,N={},P=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),F=new fu().fromArray(P),I=new fu().fromArray(te);function L(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ne={};ne[e.TEXTURE_2D]=L(e.TEXTURE_2D,e.TEXTURE_2D,1),ne[e.TEXTURE_CUBE_MAP]=L(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ne[e.TEXTURE_2D_ARRAY]=L(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ne[e.TEXTURE_3D]=L(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),R(e.DEPTH_TEST),r.setFunc(3),oe(!1),B(1),R(e.CULL_FACE),ae(0);function R(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function z(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let re={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};re[103]=e.MIN,re[104]=e.MAX;let ie={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ae(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(z(e.BLEND),p=!1);else if(p===!1&&(R(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:J(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:J(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:J(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:J(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(re[n],re[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ie[r],ie[i],ie[o],ie[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function oe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function B(t){t===0?z(e.CULL_FACE):(R(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function se(t,n,i){t?(R(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):z(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:R,disable:z,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ae,setMaterial:function(t,a){t.side===2?z(e.CULL_FACE):R(e.CULL_FACE);let o=t.side===1;a&&(o=!o),oe(o),t.blending===1&&t.transparent===!1?ae(0):ae(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),se(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?R(e.SAMPLE_ALPHA_TO_COVERAGE):z(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:oe,setCullFace:B,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:se,setScissorTest:function(t){t?R(e.SCISSOR_TEST):z(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=N[r];i===void 0&&(i={type:void 0,texture:void 0},N[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||ne[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=N[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){J(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){J(`WebGLState:`,e)}},scissor:function(t){F.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),F.copy(t))},viewport:function(t){I.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),I.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,N={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new Td(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,F.set(0,0,e.canvas.width,e.canvas.height),I.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function h3(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Y,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):nl(`canvas`)}function v(e,t,n){let r=1,i=me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),q(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&q(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];q(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||q(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Sc:tu.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,q(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),j(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(e){e.removeEventListener(`dispose`,O),E(e),M(e)}function j(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ee(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}function ee(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}function M(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}let N=0;function P(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function te(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)q(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)q(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ae(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function F(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?oe(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let I={[wa]:e.REPEAT,[Ta]:e.CLAMP_TO_EDGE,[Ea]:e.MIRRORED_REPEAT},L={[eo]:e.NEAREST,[to]:e.NEAREST_MIPMAP_NEAREST,[no]:e.NEAREST_MIPMAP_LINEAR,[ro]:e.LINEAR,[io]:e.LINEAR_MIPMAP_NEAREST,[ao]:e.LINEAR_MIPMAP_LINEAR},ne={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function R(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&q(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,I[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,I[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,I[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,L[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,L[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ne[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function z(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=P(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ee(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function re(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ie(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=re(n.start,r.width,4),c=re(t.start,r.width,4);n.start<=i+1&&a===c&&re(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function ae(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=z(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=tu.getPrimaries(tu.workingColorSpace),r=o.colorSpace===``?null:tu.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=v(o.image,!1,i.maxTextureSize);t=pe(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=S(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);R(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,x=f.__version===void 0||l===!0,T=u.dataReady,E=w(o,t);if(o.isDepthTexture)m=C(o.format===wo,o.type),x&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(x&&n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height),T&&ie(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(T){if(o.layerUpdates.size>0){let t=C1(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else q(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?T&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&x&&n.texStorage2D(e.TEXTURE_2D,E,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?q(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?T&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,E,m,t.width,t.height,t.depth),T){if(o.layerUpdates.size>0){let i=C1(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(x&&n.texStorage3D(e.TEXTURE_3D,E,m,t.width,t.height,t.depth),T&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(x){if(_)n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<E;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&x){let t=me(g[0]);n.texStorage2D(e.TEXTURE_2D,E,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?T&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(x){let r=me(t);n.texStorage2D(e.TEXTURE_2D,E,m,r.width,r.height)}T&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function oe(t,o,s){if(o.image.length!==6)return;let c=z(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=tu.getPrimaries(tu.workingColorSpace),r=o.colorSpace===``?null:tu.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=pe(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(R(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===wo,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?q(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function B(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,de(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function se(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,de(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,de(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ce(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?F(i.depthTexture,0):te(i.depthTexture,0);let u=c.__webglTexture,d=de(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function le(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ce(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ce(i.__webglFramebuffer[0],t,0):ce(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),se(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),se(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let ue=[];function de(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(tu.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&q(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):J(`WebGLTextures: Unsupported texture color space:`,n)),t}function me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=N;return e>=i.maxTextures&&q(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),N+=1,e},this.resetTextureUnits=function(){N=0},this.getTextureUnits=function(){return N},this.setTextureUnits=function(e){N=e},this.setTexture2D=te,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ae(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ae(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=F,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&B(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&le(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=de(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),se(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),R(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)B(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else B(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),R(c,a),B(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),R(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)B(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else B(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&le(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(ue.length=0,ue.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&ue.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ue))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=le,this.setupFrameBufferTexture=B,this.useMultisampledRTT=fe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function g3(e,t){return{convert:function(n,r=``){let i,a=tu.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var _3=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,v3=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,y3=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new oh(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new vg({vertexShader:_3,fragmentShader:v3,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ym(new og(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},b3=class extends ul{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new y3,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new Y,C=null,w=null,T=new n1;T.viewport=new fu;let E=new n1;E.viewport=new fu;let D=[T,E],O=new l1,k=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new bd,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new bd,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new bd,b[e]=t),t.getHandSpace()};function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,F.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&q(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&q(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,M),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?wo:Co,a=_.stencil?_o:fo);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new mu(d.textureWidth,d.textureHeight,{format:So,type:oo,depthTexture:new ih(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new mu(f.framebufferWidth,f.framebufferHeight,{format:So,type:oo,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),F.setContext(r),F.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function N(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;N(O,i);for(let e=0;e<a.length;e++)N(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),P(e,O,i)};function P(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=pl*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let te=null,F=new E1;F.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new n1,o.layers.enable(n),o.viewport=new fu,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new oh,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}te&&te(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){te=e},this.dispose=function(){}}},x3=new _u,S3=new Z;S3.set(-1,0,0,0,1,0,0,0,1);function C3(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(x3.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(S3),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,mg(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function w3(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?q(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):q(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var T3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),E3=null;function e6(){return E3===null&&(E3=new Sm(T3,16,16,es,mo),E3.name=`DFG_LUT`,E3.minFilter=ro,E3.magFilter=ro,E3.wrapS=Ta,E3.wrapT=Ta,E3.generateMipmaps=!1,E3.needsUpdate=!0),E3}var t6=class{constructor(e={}){let{canvas:t=rl(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=oo}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([ns,ts,Eo]),g=new Set([oo,fo,lo,_o,ho,go]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=bc;let j=0,ee=0,M=null,N=-1,P=null,te=new fu,F=new fu,I=null,L=new Td(0),ne=0,R=t.width,z=t.height,re=1,ie=null,ae=null,oe=new fu(0,0,R,z),B=new fu(0,0,R,z),se=!1,ce=new Em,le=new th,ue=!1,de=!1,fe=new _u,pe=new X,me=new fu,he={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ge=!1;function _e(){return M===null?re:1}let V=n;function ve(e,n){return t.getContext(e,n)}let ye,be,H,U,W,xe,Se,Ce,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,mt,!1),t.addEventListener(`webglcontextrestored`,ht,!1),t.addEventListener(`webglcontextcreationerror`,gt,!1),V===null){let t=`webgl2`;if((V=ve(t,e))===null)throw ve(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ft()}catch(e){throw t.removeEventListener(`webglcontextlost`,mt,!1),t.removeEventListener(`webglcontextrestored`,ht,!1),t.removeEventListener(`webglcontextcreationerror`,gt,!1),J(`WebGLRenderer: `+e.message),e}function ft(){ye=new nv(V),ye.init(),lt=new g3(V,ye),be=new l0(V,ye,e,lt),H=new m3(V,ye),be.reversedDepthBuffer&&d&&H.buffers.depth.setReversed(!0),O=V.createFramebuffer(),k=V.createFramebuffer(),A=V.createFramebuffer(),U=new av(V),W=new x4,xe=new h3(V,ye,H,W,be,lt,U),Se=new tv(T),Ce=new e0(V),ut=new s0(V,Ce),we=new rv(V,Ce,U,ut),Te=new sv(V,we,Ce,ut,U),ot=new ov(V,be,xe),rt=new u0(W),Ee=new b4(T,Se,ye,be,ut,rt),et=new C3(T,W),tt=new T4,nt=new a3(ye),at=new o0(T,Se,H,Te,p,s),it=new p3(T,Te,be),dt=new w3(V,U,be,H),st=new c0(V,ye,U),ct=new iv(V,ye,U),U.programs=Ee.programs,T.capabilities=be,T.extensions=ye,T.properties=W,T.renderLists=tt,T.shadowMap=it,T.state=H,T.info=U}m!==1009&&(w=new lv(m,t.width,t.height,o,r,i));let pt=new b3(T,V);this.xr=pt,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){let e=ye.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ye.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return re},this.setPixelRatio=function(e){e!==void 0&&(re=e,this.setSize(R,z,!1))},this.getSize=function(e){return e.set(R,z)},this.setSize=function(e,n,r=!0){pt.isPresenting?q(`WebGLRenderer: Can't change size while VR device is presenting.`):(R=e,z=n,t.width=Math.floor(e*re),t.height=Math.floor(n*re),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(R*re,z*re).floor()},this.setDrawingBufferSize=function(e,n,r){R=e,z=n,re=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)J(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){q(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(te)},this.getViewport=function(e){return e.copy(oe)},this.setViewport=function(e,t,n,r){e.isVector4?oe.set(e.x,e.y,e.z,e.w):oe.set(e,t,n,r),H.viewport(te.copy(oe).multiplyScalar(_e()).round())},this.getScissor=function(e){return e.copy(B)},this.setScissor=function(e,t,n,r){e.isVector4?B.set(e.x,e.y,e.z,e.w):B.set(e,t,n,r),H.scissor(F.copy(B).multiplyScalar(_e()).round())},this.getScissorTest=function(){return se},this.setScissorTest=function(e){H.setScissorTest(se=e)},this.setOpaqueSort=function(e){ie=e},this.setTransparentSort=function(e){ae=e},this.getClearColor=function(e){return e.copy(at.getClearColor())},this.setClearColor=function(){at.setClearColor(...arguments)},this.getClearAlpha=function(){return at.getClearAlpha()},this.setClearAlpha=function(){at.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=at.getClearColor(),r=at.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,V.clearBufferuiv(V.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,V.clearBufferiv(V.COLOR,0,v))}else r|=V.COLOR_BUFFER_BIT}t&&(r|=V.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=V.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&V.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,mt,!1),t.removeEventListener(`webglcontextrestored`,ht,!1),t.removeEventListener(`webglcontextcreationerror`,gt,!1),at.dispose(),tt.dispose(),nt.dispose(),xe.dispose(),W.dispose(),Se.dispose(),Te.dispose(),we.dispose(),ut.dispose(),dt.dispose(),Ee.dispose(),pt.dispose(),pt.removeEventListener(`sessionstart`,bt),pt.removeEventListener(`sessionend`,xt),St.stop()};function mt(e){e.preventDefault(),al(`WebGLRenderer: Context Lost.`),E=!0}function ht(){al(`WebGLRenderer: Context Restored.`),E=!1;let e=U.autoReset,t=it.enabled,n=it.autoUpdate,r=it.needsUpdate,i=it.type;ft(),U.autoReset=e,it.enabled=t,it.autoUpdate=n,it.needsUpdate=r,it.type=i}function gt(e){J(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function _t(e){let t=e.target;t.removeEventListener(`dispose`,_t),function(e){(function(e){let t=W.get(e).programs;t!==void 0&&(t.forEach(function(e){Ee.releaseProgram(e)}),e.isShaderMaterial&&Ee.releaseShaderCache(e))})(e),W.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=he);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=sn(e,t,n,r,i);H.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=we.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ut.setup(i,r,s,n,c);let h,g=st;if(c!==null&&(h=Ce.get(c),(g=ct).setIndex(h)),i.isMesh)r.wireframe===!0?(H.setLineWidth(r.wireframeLinewidth*_e()),g.setMode(V.LINES)):g.setMode(V.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),H.setLineWidth(e*_e()),i.isLineSegments?g.setMode(V.LINES):i.isLineLoop?g.setMode(V.LINE_LOOP):g.setMode(V.LINE_STRIP)}else i.isPoints?g.setMode(V.POINTS):i.isSprite&&g.setMode(V.TRIANGLES);if(i.isBatchedMesh){if(ye.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Ce.get(c).bytesPerElement:1,o=W.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(V,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function vt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),ue===!0&&rt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,nn(e,t,r),e.side=0,e.needsUpdate=!0,nn(e,t,r),e.side=2):nn(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=nt.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),de=this.localClippingEnabled,(ue=rt.init(this.clippingPlanes,de))===!0&&rt.setGlobalState(this.clippingPlanes,t),D!==null&&it.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];vt(o,n,t,e),r.add(o)}else vt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=W.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ye.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let yt=null;function bt(){St.stop()}function xt(){St.start()}let St=new E1;St.setAnimationLoop(function(e){yt&&yt(e)}),typeof self<`u`&&St.setContext(self),this.setAnimationLoop=function(e){yt=e,pt.setAnimationLoop(e),e===null?St.stop():St.start()},pt.addEventListener(`sessionstart`,bt),pt.addEventListener(`sessionend`,xt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){J(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=pt.enabled===!0&&pt.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),pt.enabled===!0&&pt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(pt.cameraAutoUpdate===!0&&pt.updateCamera(t),t=pt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=nt.get(e,C.length),x.init(t),x.state.textureUnits=xe.getTextureUnits(),C.push(x),fe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?le.setFromArrayCamera(t):ce.setFromProjectionMatrix(fe,Ec,t.reversedDepth),de=this.localClippingEnabled,ue=rt.init(this.clippingPlanes,de),b=tt.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,pt.enabled===!0&&pt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&Ct(e,t,-1/0,T.sortObjects)}Ct(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ie,ae),(ge=pt.enabled===!1||pt.isPresenting===!1||pt.hasDepthSensing()===!1)&&at.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ue===!0&&rt.beginShadows();let i=x.state.shadowsArray;if(it.render(i,e,t),ue===!0&&rt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)Tt(n,r,e,i[t]);ge&&at.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];wt(b,e,n,n.viewport)}}else r.length>0&&Tt(n,r,e,t),ge&&at.render(e),wt(b,e,t)}M!==null&&ee===0&&(xe.updateMultisampleRenderTarget(M),xe.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),ut.resetDefaultState(),N=-1,P=null,C.pop(),C.length>0?(x=C[C.length-1],xe.setTextureUnits(x.state.textureUnits),ue===!0&&rt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()};function Ct(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?le:ce;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&me.setFromMatrixPosition(e.matrixWorld).applyMatrix4(fe);let i=Te.update(e),a=e.material;a.visible&&b.push(e,i,a,n,me.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?le:ce;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Te.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),me.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),me.copy(e.boundingSphere.center)),me.applyMatrix4(e.matrixWorld).applyMatrix4(fe)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,me.z,s,t)}}else a.visible&&b.push(e,i,a,n,me.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Ct(i[e],t,n,r)}function wt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),ue===!0&&rt.setGlobalState(T.clippingPlanes,n),r&&H.viewport(te.copy(r)),i.length>0&&Et(i,t,n),a.length>0&&Et(a,t,n),o.length>0&&Et(o,t,n),H.buffers.depth.setTest(!0),H.buffers.depth.setMask(!0),H.buffers.color.setMask(!0),H.setPolygonOffset(!1)}function Tt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=ye.has(`EXT_color_buffer_half_float`)||ye.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new mu(1,1,{generateMipmaps:!0,type:e?mo:oo,minFilter:ao,samples:Math.max(4,be.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:tu.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||te;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(L),(ne=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),ge&&at.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),ue===!0&&rt.setGlobalState(T.clippingPlanes,r),Et(e,n,r),xe.updateMultisampleRenderTarget(a),xe.updateRenderTargetMipmap(a),ye.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,en(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(xe.updateMultisampleRenderTarget(a),xe.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(L,ne),d!==void 0&&(r.viewport=d),T.toneMapping=u}function Et(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&en(o,t,n,s,l,c)}}function en(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function tn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function nn(e,t,n){t.isScene!==!0&&(t=he);let r=W.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=Ee.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=Ee.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Se.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,_t),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return on(e,s),d}else s.uniforms=Ee.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=Ee.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=rt.uniform),on(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=tn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function rn(e,t,n,r,i){let a=W.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=nn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function an(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=v2.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function on(e,t){let n=W.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function sn(e,t,n,r,i){t.isScene!==!0&&(t=he),xe.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:tu.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Se.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=W.get(r),b=x.state.lights;if(ue===!0&&(de===!0||e!==P)){let t=e===P&&r.id===N;rt.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==rt.numPlanes||v.numIntersection!==rt.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===tn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?rn(r,t,i,s,h):nn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(H.useProgram(w.program)&&(k=O=E=!0),r.id!==N&&(N=r.id,O=!0),E||P!==e){H.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(V,`projectionMatrix`,e.projectionMatrix),A.setValue(V,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(V,pe.setFromMatrixPosition(e.matrixWorld)),be.logarithmicDepthBuffer&&A.setValue(V,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(V,`isOrthographic`,e.isOrthographicCamera===!0),P!==e&&(P=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(V,`sunShadowMap`,b.state.sunShadowMap,xe),b.state.directionalShadowMap.length>0&&A.setValue(V,`directionalShadowMap`,b.state.directionalShadowMap,xe),b.state.spotShadowMap.length>0&&A.setValue(V,`spotShadowMap`,b.state.spotShadowMap,xe),b.state.pointShadowMap.length>0&&A.setValue(V,`pointShadowMap`,b.state.pointShadowMap,xe)),i.isSkinnedMesh){A.setOptional(V,i,`bindMatrix`),A.setOptional(V,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(V,`boneTexture`,e.boneTexture,xe))}i.isBatchedMesh&&(A.setOptional(V,i,`batchingTexture`),A.setValue(V,`batchingTexture`,i._matricesTexture,xe),A.setOptional(V,i,`batchingIdTexture`),A.setValue(V,`batchingIdTexture`,i._indirectTexture,xe),A.setOptional(V,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(V,`batchingColorTexture`,i._colorsTexture,xe));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&ot.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(V,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=e6()),O){if(A.setValue(V,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&cn(j,k),a&&r.fog===!0&&et.refreshFogUniforms(j,a),et.refreshMaterialUniforms(j,r,re,z,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution}v2.upload(V,an(v),j,xe)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(v2.upload(V,an(v),j,xe),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(V,`center`,i.center),A.setValue(V,`modelViewMatrix`,i.modelViewMatrix),A.setValue(V,`normalMatrix`,i.normalMatrix),A.setValue(V,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];dt.update(n,w),dt.bind(n,w)}}return w}function cn(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=W.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),W.get(e.texture).__webglTexture=t,W.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=W.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,j=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=W.get(e);if(o.__useDefaultFramebuffer!==void 0){H.bindFramebuffer(V.FRAMEBUFFER,o.__webglFramebuffer),te.copy(e.viewport),F.copy(e.scissor),I=e.scissorTest,H.viewport(te),H.scissor(F),H.setScissorTest(I),N=-1;return}if(o.__webglFramebuffer===void 0)xe.setupRenderTarget(e);else if(o.__hasExternalTextures)xe.rebindTextures(e,W.get(e.texture).__webglTexture,W.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&W.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);xe.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=W.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&xe.useMultisampledRTT(e)===!1?W.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,te.copy(e.viewport),F.copy(e.scissor),I=e.scissorTest}else te.copy(oe).multiplyScalar(re).floor(),F.copy(B).multiplyScalar(re).floor(),I=se;if(n!==0&&(r=O),H.bindFramebuffer(V.FRAMEBUFFER,r)&&H.drawBuffers(e,r),H.viewport(te),H.scissor(F),H.setScissorTest(I),i){let r=W.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=W.get(e.textures[t]);V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=W.get(e.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,t.__webglTexture,n)}N=-1};function ln(e){let t=W.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=be.textureFormatReadable(e.format),t.__typeReadable=be.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){J(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=W.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){H.bindFramebuffer(V.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let u=ln(o);if(u.__formatReadable===!1){J(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){J(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&V.readPixels(t,n,r,i,lt.convert(c),lt.convert(l),a)}finally{let e=M===null?null:W.get(M).__webglFramebuffer;H.bindFramebuffer(V.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=W.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){H.bindFramebuffer(V.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&V.readBuffer(V.COLOR_ATTACHMENT0+s);let d=ln(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=V.createBuffer();V.bindBuffer(V.PIXEL_PACK_BUFFER,f),V.bufferData(V.PIXEL_PACK_BUFFER,a.byteLength,V.STREAM_READ),V.readPixels(t,n,r,i,lt.convert(l),lt.convert(u),0),V.bindBuffer(V.PIXEL_PACK_BUFFER,null);let p=M===null?null:W.get(M).__webglFramebuffer;H.bindFramebuffer(V.FRAMEBUFFER,p);let m=V.fenceSync(V.SYNC_GPU_COMMANDS_COMPLETE,0);return V.flush(),await cl(V,m,4),V.bindBuffer(V.PIXEL_PACK_BUFFER,f),V.getBufferSubData(V.PIXEL_PACK_BUFFER,0,a),V.bindBuffer(V.PIXEL_PACK_BUFFER,null),V.deleteBuffer(f),V.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;xe.setTexture2D(e,0),V.copyTexSubImage2D(V.TEXTURE_2D,n,0,0,o,s,i,a),H.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=lt.convert(t.format),_=lt.convert(t.type),v;t.isData3DTexture?(xe.setTexture3D(t,0),v=V.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(xe.setTexture2DArray(t,0),v=V.TEXTURE_2D_ARRAY):(xe.setTexture2D(t,0),v=V.TEXTURE_2D),H.activeTexture(V.TEXTURE0),H.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,t.flipY),H.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),H.pixelStorei(V.UNPACK_ALIGNMENT,t.unpackAlignment);let y=H.getParameter(V.UNPACK_ROW_LENGTH),b=H.getParameter(V.UNPACK_IMAGE_HEIGHT),x=H.getParameter(V.UNPACK_SKIP_PIXELS),S=H.getParameter(V.UNPACK_SKIP_ROWS),C=H.getParameter(V.UNPACK_SKIP_IMAGES);H.pixelStorei(V.UNPACK_ROW_LENGTH,h.width),H.pixelStorei(V.UNPACK_IMAGE_HEIGHT,h.height),H.pixelStorei(V.UNPACK_SKIP_PIXELS,l),H.pixelStorei(V.UNPACK_SKIP_ROWS,u),H.pixelStorei(V.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=W.get(e),r=W.get(t),h=W.get(n.__renderTarget),g=W.get(r.__renderTarget);H.bindFramebuffer(V.READ_FRAMEBUFFER,h.__webglFramebuffer),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,W.get(e).__webglTexture,i,d+n),V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,W.get(t).__webglTexture,a,m+n)),V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.DEPTH_BUFFER_BIT,V.NEAREST);H.bindFramebuffer(V.READ_FRAMEBUFFER,null),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||W.has(e)){let n=W.get(e),r=W.get(t);H.bindFramebuffer(V.READ_FRAMEBUFFER,k),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?V.framebufferTextureLayer(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):V.framebufferTexture2D(V.READ_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,n.__webglTexture,i),T?V.framebufferTextureLayer(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):V.framebufferTexture2D(V.DRAW_FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_2D,r.__webglTexture,a),i===0?T?V.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):V.copyTexSubImage2D(v,a,f,p,l,u,o,s):V.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,V.COLOR_BUFFER_BIT,V.NEAREST);H.bindFramebuffer(V.READ_FRAMEBUFFER,null),H.bindFramebuffer(V.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?V.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):V.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):V.texSubImage2D(V.TEXTURE_2D,a,f,p,o,s,g,_,h);H.pixelStorei(V.UNPACK_ROW_LENGTH,y),H.pixelStorei(V.UNPACK_IMAGE_HEIGHT,b),H.pixelStorei(V.UNPACK_SKIP_PIXELS,x),H.pixelStorei(V.UNPACK_SKIP_ROWS,S),H.pixelStorei(V.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&V.generateMipmap(v),H.unbindTexture()},this.initRenderTarget=function(e){W.get(e).__webglFramebuffer===void 0&&xe.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?xe.setTextureCube(e,0):e.isData3DTexture?xe.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?xe.setTexture2DArray(e,0):xe.setTexture2D(e,0),H.unbindTexture()},this.resetState=function(){j=0,ee=0,M=null,H.reset(),ut.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return Ec}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=tu._getDrawingBufferColorSpace(e),t.unpackColorSpace=tu._getUnpackColorSpace()}};function n6(e,t,n){n.position.set(-5,10,4),n.color.set(`#fff4e8`),n.intensity=2.15;for(let t of e.children)t instanceof __&&(t.color.set(`#fffaff`),t.groundColor.set(`#ffb7cd`),t.intensity=1.94),t instanceof ym&&t.material instanceof bg&&(t.castShadow=t.position.y>.18,t.receiveShadow=!0);let r=new a1(`#b7eaff`,1.25);r.position.set(3,5,-6),e.add(r),t.shadowMap.enabled=!0,t.shadowMap.type=1,t.shadowMap.autoUpdate=!1,t.shadowMap.needsUpdate=!0,n.castShadow=!0,n.shadow.mapSize.set(1024,1024),Object.assign(n.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:25}),n.shadow.camera.updateProjectionMatrix(),n.shadow.normalBias=.018,n.shadow.bias=-25e-5,n.shadow.radius=3,n.shadow.intensity=.58;let i=document.createElement(`canvas`);i.width=i.height=512;let a=i.getContext(`2d`),o=a.createLinearGradient(0,0,0,512);o.addColorStop(0,`#78d8ea`),o.addColorStop(.55,`#ccf4ef`),o.addColorStop(1,`#69c4cd`),a.fillStyle=o,a.fillRect(0,0,512,512),a.fillStyle=`rgba(255,255,255,0.28)`;for(let e=0;e<16;e++)for(let t=0;t<10;t++){let n=t*56+e%2*28,r=e*36;a.beginPath(),a.moveTo(n,r-4),a.quadraticCurveTo(n,r,n+3,r),a.quadraticCurveTo(n,r,n,r+4),a.quadraticCurveTo(n,r,n-3,r),a.quadraticCurveTo(n,r,n,r-4),a.fill()}let s=new rh(i);return s.colorSpace=bc,e.background=s,()=>{s.dispose(),n.shadow.dispose()}}var r6=new X;function i6(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;r6.copy(t),r6[r]=0,r6.normalize();let l=.5*o/(o+s),u=1-r6.angleTo(e)/c;return Math.sign(r6[n])===1?u*l:s/(o+s)+l+l*(1-u)}var a6=class e extends sh{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new X,c=new X,l=new X(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new X,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=i6(m,c,`z`,`y`,i,n),f[a+1]=1-i6(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-i6(m,c,`z`,`y`,i,n),f[a+1]=1-i6(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-i6(m,c,`x`,`z`,i,e),f[a+1]=i6(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-i6(m,c,`x`,`z`,i,e),f[a+1]=1-i6(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-i6(m,c,`x`,`y`,i,e),f[a+1]=1-i6(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=i6(m,c,`x`,`y`,i,e),f[a+1]=1-i6(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function o6(e,t){let n=new ef;n.background=new Td(`#f8caaa`);let r=new r1;r.position.set(0,11,17),r.lookAt(0,1.15,0),r.updateMatrixWorld();let i=new t6({canvas:e,antialias:!0,alpha:!1,powerPreference:`low-power`});i.outputColorSpace=bc,i.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6)),n.add(new __(0xfff6df,0xd7a683,2.2));let a=new a1(0xffeed3,2.4);a.position.set(-5,10,7),n.add(a);let o=(e,t=.85)=>new bg({color:e,roughness:Math.min(t,.48),metalness:.02}),s=o(`#f8e3c3`),c=o(`#fff0d4`),l=o(`#bb764f`),u=o(`#e9b786`),d=o(`#88503e`),f=o(`#62bca2`),p=o(`#ef8976`),m=o(`#6e9a6d`),h=o(`#4d3535`),g=o(`#f9e9cf`),_=o(`#fff9e9`),v=o(`#edc473`),y={mango:o(`#ffb928`),blueberry:o(`#9b69ce`),matcha:o(`#83be67`)},b={mango:new bg({color:`#f8dfb4`,roughness:1}),blueberry:new bg({color:`#d8c8e5`,roughness:1}),matcha:new bg({color:`#d4e4bc`,roughness:1})},x=new bg({color:`#fff8e9`,roughness:1}),S={chestnut:`#573830`,blonde:`#d8a35f`,auburn:`#a84e32`,espresso:`#302323`},C={peach:`#ef927f`,mint:`#8cc6ac`,lilac:`#ba9fd1`,honey:`#efbd69`},w={brown:`#573b31`,blue:`#487c9c`,green:`#5e8053`,hazel:`#9b7952`},T=o(S[t.hairColor]),E=o(C[t.outfit]),D=o(w[t.eyeColor]),O=o(`#f3c7a2`),k=o(`#eea49a`),A=o(`#403333`),j=o(`#442c92`),ee=new Set,M=new Set([j,s,c,l,u,d,f,p,m,h,g,_,v,...Object.values(y),...Object.values(b),x,T,E,D,O,k,A]);function N(e,t,r=0,i=0,a=0,o=n){ee.add(e);let s=new ym(e,t);return s.position.set(r,i,a),o.add(s),s}let P=new Map;function te(e,t){let n=P.get(e);return n||(n=t(),P.set(e,n)),n}function F(e,t,r,i,a,o,s,c=n){return N(te(`b${e},${t},${r}`,()=>new a6(e,t,r,3,Math.min(e,t,r)*.18)),i,a,o,s,c)}function I(e,t,r,i,a,o=n){return N(te(`s${e}`,()=>new sg(e,18,12)),t,r,i,a,o)}function L(e,t,r,i,a,o,s,c=n){return N(te(`c${e},${t},${r}`,()=>new lh(e,t,r,24)),i,a,o,s,c)}function ne(e,t,n,r,i,a=.23,o=!0){let s=new vd;s.position.set(n,r,i),t.add(s);let l=I(a,o?y[e]:b[e],0,0,0,s);if(l.scale.set(1,o?.88:.53,.92),!o){for(let e=0;e<7;e++){let t=e*Math.PI*2/7,n=I(a*.12,x,Math.cos(t)*a*.35,a*.43,Math.sin(t)*a*.35,s);n.scale.set(1.7,.2,.38),n.rotation.y=-t}for(let[e,t]of[[-.5,.2],[.45,.05],[.1,-.5]])I(a*.08,x,e*a,a*.42,t*a,s).scale.y=.2}if(e===`mango`)I(a*.31,c,0,a*.65,0,s).scale.set(1.35,.45,.55);else if(e===`blueberry`)for(let e=-1;e<=1;e++)I(a*.14,c,e*a*.28,a*.65,0,s);else{let e=I(a*.3,m,0,a*.63,0,s);e.scale.set(.5,.25,1.5),e.rotation.y=Math.PI/4;let t=I(a*.26,m,-a*.12,a*.64,0,s);t.scale.set(.5,.25,1.5),t.rotation.y=-Math.PI/4}if(e===`blueberry`)for(let e of[-.16,.12])I(a*.22,j,e*a,a*.72,0,s);if(e===`mango`){let e=I(a*.24,m,a*.15,a*.72,0,s);e.scale.set(1.3,.28,.65),e.rotation.z=.4}if(!o)for(let e of s.children)e!==l&&e.position.y>a*.55&&(e.position.y*=.7);let u=I(a*.094,h,-a*.28,a*.18,a*.85,s),d=I(a*.094,h,a*.28,a*.18,a*.85,s);if(u.scale.y=d.scale.y=o?1.2:.18,o){for(let e of[-1,1])I(a*.035,_,e*a*.28-a*.025,a*.22,a*.93,s);I(a*.16,_,-a*.43,a*.47,a*.62,s).scale.set(1,.5,.18)}s.userData.eyes=[u,d];let f=N(te(`bun-smile`,()=>new cg(.14,.035,5,12,Math.PI)),h,0,a*.04,a*.93,s);f.visible=o,f.scale.setScalar(a),f.rotation.z=Math.PI;for(let e of o?[-1,1]:[])I(a*.09,k,e*a*.49,a*.04,a*.78,s).scale.y=.55;return s.rotation.x=-.24,s}function R(e,t){L(.22,.16,.34,p,e,.39,t);for(let n=0;n<4;n++){let r=n*Math.PI/2,i=L(.024,.024,.5,m,e+Math.cos(r)*.1,.77,t+Math.sin(r)*.1);i.rotation.z=Math.cos(r)*.3,I(.11,n%2?c:p,e+Math.cos(r)*.17,1.04,t+Math.sin(r)*.17)}}F(11.6,.55,9.2,p,0,-.25,0),F(11.75,.15,9.35,v,0,-.47,0),F(11.3,.12,8.9,c,0,.04,0);for(let e=-5;e<=5;e++)for(let t=-4;t<=4;t++)(e+t)%2==0&&F(1.01,.012,.98,s,e,.11,t);F(11.6,3.8,.26,g,0,1.8,-4.48),F(11.7,.3,.4,p,0,3.83,-4.4),F(11.6,.18,.35,l,0,.35,-4.28),F(11.6,.18,.35,u,0,3.63,-4.28),F(2.5,2.05,.12,u,0,2.12,-4.29);let z=o(`#b9dfe0`);M.add(z),F(2.14,1.7,.07,z,0,2.14,-4.19),F(.1,1.7,.1,c,0,2.14,-4.1),F(2.13,.1,.1,c,0,2.14,-4.1);for(let e of[-4.25,4.25]){F(2,.14,.55,l,e,2.15,-4.02),F(2,.14,.55,l,e,3.15,-4.02);for(let t=0;t<4;t++){let n=L(.17,.18,.38+t%2*.1,[c,f,p,v][t],e-.72+t*.48,2.4+t%2*.05,-4);n.rotation.y=.3,L(.18,.18,.06,d,e-.72+t*.48,2.63+t%2*.1,-4)}for(let t=0;t<3;t++)L(.28,.2,.15,[f,c,p][t],e-.6+t*.55,3.28,-4)}for(let e=-5;e<=5;e++){let t=N(new uh(.16,.37,3),[p,f,v][(e+6)%3],e*.52,3.35-.04*Math.abs(e),-4.04);t.rotation.z=Math.PI}let re=[y.mango,y.blueberry,y.matcha],ie=[];for(let[e,t]of[-3.55,0,3.55].entries()){let r=new vd;r.position.set(t,0,-3.48),n.add(r),ie.push(r);for(let t=0;t<7;t++){let n=F(.39,.13,.86,t%2?c:re[e],-1.17+t*.39,3.48,0,r);n.rotation.x=-.18,I(.195,t%2?c:re[e],-1.17+t*.39,3.38,.42,r).scale.set(1,.6,.45)}}let ae=o(`#f16c59`),oe=o(`#f8a399`);M.add(ae),M.add(oe);for(let[e,t]of[-5.15,-1.85,1.85,5.15].entries()){let n=3.24-e%2*.12;L(.025,.025,.44,d,t,n+.44,-3.7),I(.29,e%2?oe:ae,t,n,-3.7).scale.set(.88,1.12,.75),L(.16,.16,.06,v,t,n+.31,-3.7),L(.16,.16,.06,v,t,n-.31,-3.7),L(.025,.025,.22,v,t,n-.45,-3.7)}let B={mango:new X(-3.55,2.45,-2.55),blueberry:new X(0,2.45,-2.55),matcha:new X(3.55,2.45,-2.55),counter:new X(-3.8,.8,2.35),steamer:new X(.9,.8,-.12),packing:new X(3.8,.8,2.35)},se=new sm({color:`#966f55`,transparent:!0,opacity:.14,depthWrite:!1});M.add(se);function ce(e,t,n,r){let i=N(te(`floor-shadow`,()=>new ch(1,32)),se,e,.13,t);i.rotation.x=-Math.PI/2,i.scale.set(n,r,1)}function le(e,t){ce(t,-2.65,1.25,.6);let r=new vd;r.position.set(t,0,-2.65),n.add(r);for(let e of[-.89,.89])for(let t of[-.38,.38])F(.14,.8,.14,d,e,.49,t,r);F(2.16,.25,1.15,u,0,1,0,r),F(2.23,.1,1.21,l,0,1.17,0,r),F(1.95,.47,.12,y[e],0,.82,.58,r),F(1.6,.06,.04,c,0,.82,.65,r);for(let e of[-1,1])I(.055,v,e*.73,.83,.69,r);F(1.95,.15,.95,c,0,1.25,0,r);for(let t=0;t<5;t++)ne(e,r,(t<3?-.52:-.26)+t%3*.52,1.45,-.24+Math.floor(t/3)*.46,.25,!1);F(.08,1.3,.08,d,0,1.89,-.54,r),F(1.03,.76,.1,c,0,2.38,-.53,r),F(.86,.59,.1,y[e],0,2.38,-.45,r),ne(e,r,0,2.38,-.44,.2)}le(`mango`,-3.55),le(`blueberry`,0),le(`matcha`,3.55);function ue(e,t,n,r){ce(e,t,n*.6,r*.58);for(let i of[-1,1])for(let a of[-1,1])F(.16,.7,.16,d,e+i*(n/2-.18),.42,t+a*(r/2-.18));F(n,.2,r,u,e,.86,t),F(n+.07,.08,r+.07,l,e,.99,t)}ue(0,-.2,2.7,2.1);let de=o(`#fff9ee`);de.transparent=!0,de.opacity=.54,M.add(de);let fe=[];for(let e=0;e<4;e++){let t=I(.16+e*.025,de,-.6+e*.4,1.65+e%2*.15,-.4);fe.push(t)}let pe=L(1.13,1.08,.25,l,0,1.14,-.2);pe.scale.z=.72;let me=L(1.05,1.05,.08,v,0,1.3,-.2);me.scale.z=.72;for(let e of[1.02,1.11]){let t=N(new cg(e,.055,8,48),u,0,1.36,-.2);t.rotation.x=Math.PI/2,t.scale.y=.72}for(let e=-4;e<=4;e++){let t=e*.16;F(2*Math.sqrt(Math.max(0,1-(t/.75)**2)),.025,.035,u,0,1.35,-.2+t)}for(let e=0;e<10;e++){let t=L(.18,.18,.025,c,-.82+e%5*.41,1.38,-.56+Math.floor(e/5)*.72);t.scale.z=.92}ue(3.8,2.35,2.35,1.6),F(1.52,.14,1.06,c,3.8,1.1,2.35);for(let e of[3.04,4.56])F(.12,.3,1.12,v,e,1.29,2.35);for(let e of[1.82,2.88])F(1.52,.3,.12,v,3.8,1.29,e);ue(-3.8,2.35,2.4,1.55),F(1,.55,.64,f,-3.8,1.3,2.35),F(.72,.28,.06,d,-3.8,1.45,2.69);for(let e=0;e<3;e++)I(.065,c,-4.05+e*.23,1.42,2.74);F(1.24,.18,.89,p,-3.8,1.14,2.38),F(.86,.43,.22,f,-3.8,1.7,2.15),F(.67,.26,.05,h,-3.8,1.72,2.27);for(let e=0;e<3;e++)F(.09,.13,.025,c,-3.96+e*.16,1.73,2.31);for(let e=0;e<8;e++)F(.15,.065,.115,[v,_,p,c][e%4],-4.1+e%4*.2,1.6,2.39+Math.floor(e/4)*.15);for(let e=0;e<3;e++)L(.13,.13,.055,v,-3,1.075+e*.06,2.55);let he=F(.32,.43,.045,_,-4.27,1.7,2.1);he.rotation.x=-.45;let ge=F(1.66,.89,.12,p,3.8,1.72,1.68);ge.rotation.x=-.21,F(.16,.88,.16,c,3.8,1.72,1.72).rotation.x=-.21;for(let e of[-1,1]){let t=I(.17,p,3.8+e*.135,1.29,3.01);t.scale.set(1,.7,.5),t.rotation.z=e*.36}I(.082,v,3.8,1.29,3.09);for(let[e,t]of[-3.55,0,3.55].entries()){let n=[v,y.blueberry,f][e];for(let e=0;e<3;e++)I(.13,n,t-.3+e*.3,1.49,-3.08).scale.set(1,.9,.9),I(.07,m,t-.26+e*.3,1.62,-3.08).scale.set(1.4,.3,.6)}R(-5.1,-.9),R(5.05,-.9);function _e(e,t){let r=new vd;r.position.set(t,.12,3.7),n.add(r);let i=e===`panda`||e===`rabbit`?_:e===`fox`?p:v;if(e===`kitten`){let e=N(new lg(new xh([new X(.12,.26,-.1),new X(.58,.34,-.1),new X(.67,.68,-.1)]),12,.07,8,!1),v,0,0,0,r);I(.075,c,.67,.68,-.1,e)}I(.43,i,0,.52,0,r).scale.set(1,.9,.8),I(.25,e===`panda`?f:p,0,.55,.3,r).scale.set(1,.8,.18);for(let t of[-1,1]){let n=I(.13,i,t*.4,.57,.1,r);n.scale.set(.8,1.3,.8),t===1&&(r.userData.wavePaw=n),I(.14,e===`panda`?A:i,t*.23,.22,.22,r).scale.set(1,.5,1)}I(.42,i,0,1.15,0,r).scale.set(1.1,.95,.92);for(let t of[-1,1]){let n=I(.18,e===`panda`?A:i,t*.31,1.47,-.01,r);(e===`kitten`||e===`fox`)&&n.scale.set(.85,1.4,.55),e===`rabbit`&&(n.scale.set(.65,2.4,.55),n.position.y+=.18),e===`panda`&&I(.15,A,t*.2,1.17,.34,r).scale.set(.8,1.2,.35),I(.085,e===`panda`?A:h,t*.2,1.17,.42,r),I(.032,_,t*.2-.025,1.2,.49,r),I(.08,k,t*.3,1.03,.36,r).scale.set(1,.5,.2)}if(I(.065,h,0,1.07,.43,r).scale.set(1,.7,.6),e===`kitten`)for(let e of[-1,1])for(let t=0;t<2;t++){let n=F(.24,.018,.018,h,e*.39,1.02+t*.08,.36,r);n.rotation.z=e*(t?.13:-.13)}return N(new lg(new xh([new X(-.105,1.02,.41),new X(0,.98,.44),new X(.105,1.02,.41)]),12,.015,6,!1),h,0,0,0,r),r}let V=_e(`panda`,-2.1),ve=_e(`kitten`,0),ye=_e(`rabbit`,2.1),be=_e(`fox`,2.1),H={panda:V,kitten:ve,rabbit:ye,fox:be},U=new vd;n.add(U);let W=new sm({color:`#865c48`,transparent:!0,opacity:.18,depthWrite:!1});M.add(W);let xe=N(new ch(.52,32),W,0,.03,0,U);xe.rotation.x=-Math.PI/2,xe.scale.y=.7;let Se=I(.16,d,-.18,.26,0,U),Ce=I(.16,d,.18,.26,0,U);I(.44,E,0,.7,0,U).scale.set(1,1.05,.7);let we=I(.34,c,0,.66,.22,U);we.scale.set(.9,.95,.25);for(let e of[-1,1]){let t=I(.12,O,e*.43,.73,.1,U);t.scale.set(1,1.7,1),t.rotation.z=e*.7}let Te=[];I(.41,O,0,1.39,0,U).scale.set(1.04,1,.94),I(.43,T,0,1.52,-.08,U).scale.set(1.05,.85,.92),I(.395,O,0,1.38,.12,U).scale.set(1,.85,.82);for(let e of[-1,1])Te.push(I(.082,D,e*.15,1.4,.44,U)),Te.push(I(.029,_,e*.15-.02,1.43,.51,U)),I(.062,k,e*.25,1.27,.39,U).scale.set(1,.55,.25),t.hair===`buns`&&I(.18,T,e*.38,1.72,-.02,U);if(N(new lg(new xh([new X(-.085,1.26,.42),new X(0,1.23,.44),new X(.085,1.26,.42)]),10,.012,6,!1),h,0,0,0,U),t.hair===`braid`)for(let e=0;e<3;e++)I(.13-e*.015,T,.38,1.22-e*.19,-.06,U);if(t.hair===`waves`)for(let e of[-1,1])for(let t=0;t<3;t++)I(.16,T,e*(.36+t%2*.04),1.35-t*.18,-.12,U);let Ee=t.wearing??[];if(Ee.includes(`hat`)){L(.35,.34,.23,_,0,1.82,0,U);for(let e of[-.23,0,.23])I(.22,_,e,2-Math.abs(e)*.25,0,U)}Ee.includes(`apron`)&&(we.material=f,F(.6,.09,.08,_,0,.59,.32,U)),Ee.includes(`pin`)&&I(.08,v,-.23,.93,.34,U),Ee.includes(`steamer`)&&(L(.24,.22,.21,u,.41,.69,-.21,U),L(.25,.25,.06,l,.41,.81,-.21,U)),I(.16,_,0,.62,.31,U).scale.set(1.1,.7,.25);for(let e of[-1,1])I(.035,v,e*.2,.93,.3,U);let et=new vd;n.add(et),F(.62,.32,.5,c,0,0,0,et),F(.67,.1,.54,p,0,.21,0,et),F(.08,.11,.55,v,0,.27,0,et),et.visible=!1;for(let e of[-1,1]){let t=I(.16,T,e*.21,1.66,.25,U);t.scale.set(1.05,.65,.76),t.rotation.z=e*-.42;let n=I(.1,p,-.31+e*.08,1.75,.28,U);n.scale.set(1.05,.8,.55),n.rotation.z=e*.45}I(.058,v,-.31,1.75,.33,U);let tt=new vd;tt.position.set(0,.78,.51),U.add(tt),F(1.04,.1,.72,f,0,0,0,tt);let nt=new vd;tt.add(nt);let rt=new vd;n.add(rt);let it=new vd;n.add(it);let at=new vd;n.add(at),ne(`mango`,at,0,0,0,.2);let ot=[];function st(e){ot.length=0;let{x:t,z:n}=U.position,r=n<-.2?-1.62:1.22,i=e.z<-.2?-1.62:1.22,a=(e,t)=>ot.push(new X(e,.12,t));if(a(t,r),r!==i){let n=t+e.x<0?-2.05:2.05;a(n,r),a(n,i)}a(e.x,i),ot.push(e),lt.matches&&(U.position.copy(e),ot.length=0)}let ct={mango:new X(-3.55,.12,-1.62),blueberry:new X(-1.88,.12,-1.62),matcha:new X(3.55,.12,-1.62),counter:new X(-2.3,.12,1.22),steamer:new X(0,.12,1.12),packing:new X(3.8,.12,1.22)};U.position.copy(ct.counter);let lt=window.matchMedia(`(prefers-reduced-motion: reduce)`),ut=0,dt=0,ft=-1,pt=0,mt=null,ht=`counter`,gt=!1,_t=0,vt=0,yt=null,bt=0,xt=0,St=new Map,Ct=``,wt=``,Tt=``;function Et(e,t,n,r){(function(e){for(;e.children.length;)e.remove(e.children[0])})(t),e.forEach((e,i)=>{let[a,o,s]=n(i),c=ne(e.flavor,t,a,o,s,r,e.cooked);if(t===rt&&en.has(e.id)&&!lt.matches){c.userData.cookStart=performance.now()+i*55;let e=N(new ag(r*.18),_,-r*.45,r*.55,r*.75,c);e.scale.set(.6,1.5,.25),c.userData.glint=e}})}let en=new Set,tn=-1e3,nn=1,rn=r.position.clone(),an=rn.clone(),on=null,sn=0,cn=0,ln=0,un=0,dn=n6(n,i,a);function fn(){let t=e.getBoundingClientRect();if(!t.width||!t.height||t.width===ln&&t.height===un)return;ln=t.width,un=t.height;let n=t.width/t.height,a=Math.max(9.25,12.3/n);r.left=-a*n/2,r.right=a*n/2,r.top=a/2,r.bottom=-a/2,r.updateProjectionMatrix(),r.updateMatrixWorld(),i.setSize(t.width,t.height,!1),pt=0,on&&dr()}let pn=new ResizeObserver(fn);pn.observe(e),fn();function mn(e){if(ut=requestAnimationFrame(mn),ft>=0&&e-ft>800&&e-pt<400)return;pt=e;let t=dt?Math.min((e-dt)/1e3,.05):0;dt=e;let a=t*12;for(;ot.length&&a>0;){let e=ot[0],t=U.position.distanceTo(e);if(t>a){U.position.lerp(e,a/t);break}a-=t,U.position.copy(e),ot.shift()}r.position.lerp(an,lt.matches?1:Math.min(1,t*7)),r.updateMatrixWorld(),r.zoom!==nn&&(r.zoom+=(nn-r.zoom)*(lt.matches?1:Math.min(1,t*7)),Math.abs(r.zoom-nn)<.001&&(r.zoom=nn),r.updateProjectionMatrix());let o=lt.matches?0:Math.sin(Math.PI*Math.min(1,(e-tn)/340));tt.position.y=.78+o*.16,tt.rotation.x=o*.24;let s=!lt.matches&&e%3800<110;Te.forEach((e,t)=>{e.scale.y=s?.12:1,e.visible=!s||t%2==0});let c=ot[0],l=c?Math.sign(c.x-U.position.x)*.42:0;U.rotation.y+=((lt.matches?0:l)-U.rotation.y)*Math.min(1,t*12);let u=!lt.matches&&ot.length?Math.sin(e*.026)*.13:0;U.rotation.z=lt.matches?0:ot.length?Math.sin(e*.026)*.035:Math.sin(e*.002)*.018,Se.position.z=u,Ce.position.z=-u,U.position.y=.12+Math.abs(u)*.35,gt&&e>_t&&(gt=!1),tt.visible=!(e<vt)&&(mt?.orders.some(e=>e.status===`preparing`)??!1);let d=lt.matches?0:Math.sin(e*.002);for(let t=0;t<fe.length;t++){let n=fe[t];n.visible=gt&&!lt.matches,n.position.y=1.5+(e/750+t*.25)%1*1.2,n.scale.setScalar(.7+(e/750+t*.25)%1)}let f=e<vt&&!lt.matches?Math.abs(Math.sin(e*.012))*.2:0;V.position.y=.12+(yt===`panda`?f:0),ve.position.y=.12+(yt===`kitten`?f:0),ye.position.y=.12+(yt===`rabbit`?f:0),be.position.y=.12+(yt===`fox`?f:0);for(let[t,n]of[[`panda`,V],[`kitten`,ve],[`rabbit`,ye],[`fox`,be]]){let r=n.userData.wavePaw;if(r){let n=!lt.matches&&(e<vt&&yt===t||mt?.orders.some(e=>e.customer===t&&e.status===`register`));r.rotation.z=n?-.9+Math.sin(e*.009)*.48:0,r.position.y=n?.86+Math.sin(e*.009)*.06:.57,r.position.x=n?.48:.4}let i=Math.min(1,(e-(St.get(t)??0))/500);n.scale.setScalar(lt.matches?1:Math.max(.01,1+.12*Math.sin(i*Math.PI)-(1-i)))}let p=mt?.orders.find(e=>e.id===mt?.selectedOrderId)?.customer,m=e<xt&&!lt.matches?Math.sin(e*.015)*.17:0;V.rotation.z=d*.035+(p===`panda`?m:0),ve.rotation.z=-d*.035+(p===`kitten`?m:0),ye.rotation.z=d*.035+(p===`rabbit`?m:0),be.rotation.z=-d*.035+(p===`fox`?m:0);let h=(e-bt-1200)/700;if(at.visible=e<vt&&h>0&&!lt.matches,at.visible){let e=yt?H[yt]:V;at.position.set(e.position.x,e.position.y+.9+Math.min(.22,h*.7),e.position.z+.53),at.scale.setScalar(Math.max(0,1-h*h))}if(et.visible=e<vt&&h<.1,et.visible){let t=yt?H[yt].position:V.position,n=lt.matches?1:Math.max(0,Math.min(1,(e-bt-650)/550));et.position.set(U.position.x,.98,U.position.z+.55).lerp(new X(t.x,1.1+f,t.z+.05),n),et.rotation.y=n*.45}rt.children.forEach(t=>{let n=t.userData.cookStart;if(n===void 0)return;let r=lt.matches?1:Math.max(0,Math.min(1,(e-n)/1500)),i=.72+.28*Math.min(1,r*1.5),a=r<1?Math.sin(r*Math.PI*2)*(1-r)*.16:0;t.scale.set(i*(1-a),i*(.72+.28*Math.min(1,r*1.6)+a),i*(1-a));let o=t.userData.glint;o&&(o.visible=r>.55&&r<1,o.scale.y=Math.sin(Math.max(0,(r-.55)/.45)*Math.PI)*1.5),t.userData.eyes?.forEach(e=>{e.scale.y=.18+Math.max(0,Math.min(1,(r-.35)*2))*1.02})});for(let t=0;t<wn.length;t++){let n=wn[t];if(lt.matches)n.position.set(-.65+t*.31,.42+t%3*.29,.35),n.rotation.z=t*.7;else{let r=(e/4200+t/wn.length)%1;n.position.y=1.35-r*1.05,n.position.x=-.55+t*.27+Math.sin(r*Math.PI*2+t)*.12,n.rotation.z=t*.7+r*Math.PI}}if(on&&hn[on]){let t=hn[on],n=lt.matches?1:Math.min(1,(e-cn)/650);t.scale.setScalar(1+Math.sin(n*Math.PI)*.1)}if(on&&hn[on]){i.autoClear=!1,i.clear(),r.layers.set(0),i.render(n,r);let e=n.background;n.background=null,i.clearDepth(),r.layers.set(2),i.render(n,r),i.clearDepth(),r.layers.set(1),i.render(n,r),r.layers.set(0),n.background=e,i.autoClear=!0}else i.render(n,r)}ut=requestAnimationFrame(mn);let hn={};function gn(e,t,r){let i=new vd;return i.position.set(t,0,r),i.visible=!1,n.add(i),hn[e]=i,i}let _n=gn(`plant`,-5.2,2.8);L(.35,.25,.48,p,0,.28,0,_n),L(.37,.37,.09,c,0,.53,0,_n);for(let e of[-1,1])I(.04,h,e*.12,.32,.31,_n);let vn=N(new cg(.09,.014,6,12,Math.PI),h,0,.25,.33,_n);vn.rotation.z=Math.PI;for(let e=0;e<9;e++){let t=e*Math.PI*2/9,n=I(.22,e%2?f:m,Math.cos(t)*.18,.71,Math.sin(t)*.18,_n);n.scale.set(.55,1.5,.55),n.rotation.z=-Math.cos(t)*.55,n.rotation.x=Math.sin(t)*.55}for(let e=0;e<5;e++)I(.075,c,Math.cos(e*Math.PI*2/5)*.1,1.02,Math.sin(e*Math.PI*2/5)*.1,_n);I(.06,v,0,1.08,0,_n);let yn=gn(`bao-lamp`,-5.3,.55);L(.38,.42,.12,v,0,.16,0,yn),L(.12,.22,.35,v,0,.39,0,yn);let bn=new bg({color:`#fff0c1`,emissive:`#ffce69`,emissiveIntensity:.45,roughness:.28});M.add(bn),I(.4,bn,0,.91,0,yn).scale.set(1,.83,.8);for(let e of[-.13,.13])I(.035,h,e,.96,.3,yn);for(let e of[-.23,.23])I(.055,k,e,.86,.25,yn).scale.set(1,.55,.3);let xn=N(new cg(.09,.014,6,12,Math.PI),h,0,.86,.32,yn);xn.rotation.z=Math.PI;for(let e of[-.14,0,.14])I(.07,bn,e,1.24,0,yn);let Sn=gn(`strawberry-tray`,5.2,3.1);F(.98,.13,.65,c,0,.25,0,Sn);for(let e=-3;e<=3;e++)for(let t of[-.28,.28])I(.09,p,e*.14,.33,t,Sn).scale.y=.5;for(let e of[-.3,0,.3]){I(.15,p,e,.47,0,Sn).scale.set(.85,1.18,.85),I(.08,m,e,.64,0,Sn).scale.set(1.3,.3,1.3);for(let t of[-.05,.05])I(.018,c,e+t,.47,.12,Sn)}let Cn=gn(`flowering-tree`,5.05,-1.05);L(.24,.33,.3,c,0,.2,0,Cn),L(.1,.16,1.15,l,0,.88,0,Cn);for(let[e,t,n,r]of[[-.42,1.55,0,.43],[.35,1.65,0,.47],[0,1.9,-.1,.49],[0,1.58,.25,.43]])I(r,p,e,t,n,Cn);for(let e=0;e<15;e++){let t=e*2.4;I(.09,e%2?c:_,Math.cos(t)*(.25+e%3*.12),1.55+e%4*.14,.32+Math.sin(t)*.17,Cn).scale.z=.45}let wn=[];for(let e=0;e<5;e++){let t=I(.065,p,-.65+e*.31,.42+e%3*.29,.35,Cn);t.scale.set(1,.4,.5),t.rotation.z=e*.7,wn.push(t)}let Tn=gn(`panda-seat`,-3.1,3.8);F(1.15,.4,.85,_,0,.35,0,Tn),F(1.05,.8,.28,_,0,.83,-.3,Tn);for(let e of[-1,1])I(.17,A,e*.43,1.23,-.28,Tn),I(.15,A,e*.31,.86,-.12,Tn).scale.set(.8,1.1,.35),I(.04,_,e*.31,.88,-.05,Tn),I(.17,A,e*.45,.27,.35,Tn).scale.set(1,.6,.7);let En=N(new cg(.13,.015,6,12,Math.PI),h,0,.72,-.1,Tn);En.rotation.z=Math.PI;let er=gn(`rainbow-awning`,0,-3.8);for(let e=0;e<7;e++){let t=[p,v,c,f,y.blueberry,p,v][e];F(.48,.14,.8,t,(e-3)*.48,3.2,0,er),I(.24,t,(e-3)*.48,3.12,.4,er).scale.set(1,.55,.45)}F(3.42,.055,.07,v,0,3.13,.44,er);for(let e of[-1.25,0,1.25])F(.025,.3,.025,v,e,2.94,.44,er),N(new ag(.12),v,e,2.75,.44,er).scale.set(1,1.35,.3);let tr=gn(`opening`,-1.9,-3.8);F(2,.65,.15,u,0,3.05,0,tr),I(.22,c,0,3.06,.12,tr).scale.set(1,.7,.35);for(let e of[-.35,.35])I(.07,v,e,3.05,.11,tr);for(let e of[-.1,0,.1])I(.035,v,e,3.23,.14,tr);for(let e of[-.8,.8])L(.035,.035,.7,v,e,2.65,0,tr),I(.08,p,e,3.07,.13,tr);for(let e=0;e<5;e++)I(.045,_,(e-2)*.13,2.94,.14,tr);let nr=gn(`friends`,2.2,-3.8);for(let e=0;e<5;e++)I(.16,[p,v,f][e%3],(e-2)*.7,2.7,0,nr);for(let e=0;e<5;e++){let t=N(new uh(.14,.28,3),[p,v,f][e%3],(e-2)*.7,2.46,0,nr);t.rotation.z=Math.PI,I(.035,_,(e-2)*.7,2.71,.14,nr)}F(3.1,.04,.04,v,0,2.75,0,nr);let rr=gn(`savings`,3.55,.1);I(.35,p,0,1.9,0,rr),I(.13,p,0,1.9,.35,rr);for(let e of[-.22,.22]){I(.09,p,e,2.18,0,rr),I(.07,h,e*.65,2.02,.29,rr);for(let t of[-.18,.18])I(.09,p,e,1.64,t,rr)}F(.25,.025,.07,h,0,2.25,0,rr);for(let e of[-.05,.05])I(.022,h,e,1.92,.46,rr);for(let e of[-.22,.22])I(.055,k,e,1.88,.29,rr).scale.set(1,.55,.3);L(.11,.11,.035,v,.15,2.31,0,rr).rotation.z=.4;let ir=gn(`mystery`,3.65,-1.1);I(.38,v,0,1.9,0,ir).scale.set(1,.78,1);for(let e of[-.18,0,.18])I(.075,v,e,2.2,0,ir);F(.85,.1,.6,d,0,1.56,0,ir),F(.62,.08,.44,c,0,1.64,0,ir);for(let e of[-.13,.13])I(.035,h,e,1.95,.34,ir);let ar=N(new cg(.08,.012,6,12,Math.PI),h,0,1.85,.37,ir);ar.rotation.z=Math.PI;for(let e of[-.24,.24])I(.06,k,e,1.85,.25,ir).scale.z=.3;let or=new vd;n.add(or),or.visible=!1;let sr=new sm({color:`#ffe3a2`,transparent:!0,opacity:.48,depthTest:!1});M.add(sr);for(let e=0;e<7;e++){let t=new sm({color:`#fff0c8`,transparent:!0,opacity:.003+e*.0015,depthTest:!1,depthWrite:!1});M.add(t);let n=N(te(`halo-disc`,()=>new ch(1,48)),t,0,0,-.02,or);n.scale.setScalar(1.38-e*.09),n.renderOrder=-1}N(new cg(1,.025,8,64),sr,0,0,0,or);for(let e=0;e<8;e++){let t=e*Math.PI/4;N(new ag(e%2?.055:.085),sr,Math.cos(t)*1.15,Math.sin(t)*1.15,0,or).scale.set(.8,1.4,.3)}let cr=new Map,lr=new Map;function ur(e){for(let e of Object.values(hn))e.traverse(e=>e.layers.set(0));or.traverse(e=>e.layers.set(2)),n.traverse(e=>{e instanceof g_&&e.layers.enable(1)}),e?.traverse(e=>e.layers.set(1));for(let[e,t]of cr)e.material=t;cr.clear(),e&&n.traverse(t=>{if(!(t instanceof ym))return;let n=t;for(;n;){if(n===e||n===or)return;n=n.parent}let r=t.material,i=e=>{let t=lr.get(e);return t||(t=e.clone(),`color`in t&&t.color instanceof Td&&t.color.multiplyScalar(.48),`emissiveIntensity`in t&&(t.emissiveIntensity=0),lr.set(e,t),M.add(t)),t};cr.set(t,r),t.material=Array.isArray(r)?r.map(i):i(r)})}function dr(){let e=on?hn[on]:void 0;if(!e||!un){an.copy(rn),nn=1,or.visible=!1;return}e.scale.setScalar(1),e.updateMatrixWorld(!0);let t=new gf().setFromObject(e),n=t.getCenter(new X),i=t.getSize(new X),a=new X(1,0,0).applyQuaternion(r.quaternion),o=new X(0,1,0).applyQuaternion(r.quaternion),s=Math.abs(a.x)*i.x+Math.abs(a.y)*i.y+Math.abs(a.z)*i.z,c=Math.abs(o.x)*i.x+Math.abs(o.y)*i.y+Math.abs(o.z)*i.z,l=Math.max(.2,1-sn/un);nn=Math.max(.55,Math.min(3.2,(r.right-r.left)/Math.max(1,s*1.9),(r.top-r.bottom)*l/Math.max(1,c*1.9)));let u=new X(0,1.15,0),d=n.clone().sub(u),f=d.dot(a),p=d.dot(o)-sn/un*(r.top-r.bottom)/(2*nn);an.copy(rn).addScaledVector(a,f).addScaledVector(o,p),or.position.copy(n),or.quaternion.copy(r.quaternion),or.scale.set(Math.max(s,.7)*.72,Math.max(c,.7)*.72,1),or.visible=!0}return{update:function(e){mt&&mt.tray.length<e.tray.length&&(tn=performance.now());let t=mt?.orders.every(e=>e.status===`served`)&&e.orders.every(e=>e.status===`register`);t&&(vt=0,xt=0,St.clear()),(t||e.station!==ht)&&(ht=e.station,st(ct[e.station]));let n=e.tray.map(e=>e.id+e.flavor+e.cooked).join(`|`),r=e.steamer.map(e=>e.id+e.flavor+e.cooked).join(`|`),i=e.orders.find(t=>t.id===e.selectedOrderId),a=(i?.box??[]).map(e=>e.id+e.flavor).join(`|`);if(n!==Ct&&(Ct=n,Et(e.tray,nt,e=>[-.34+e%3*.34,.18,-.16+Math.floor(e/3)*.32],.15)),r!==wt){en.clear();for(let t of e.steamer)t.cooked&&mt?.steamer.some(e=>e.id===t.id&&!e.cooked)&&en.add(t.id);mt&&e.steamer.some(e=>e.cooked&&mt.steamer.some(t=>t.id===e.id&&!t.cooked))&&(gt=!0,_t=performance.now()+1500),wt=r,Et(e.steamer,rt,e=>[-.82+e%5*.41,1.51,-.56+Math.floor(e/5)*.72],.17)}a!==Tt&&(Tt=a,Et(i?.box??[],it,e=>[3.36+e%3*.43,1.36,2.07+Math.floor(e/3)*.37],.16)),mt&&e.orders.some(e=>e.status===`served`&&mt.orders.some(t=>t.id===e.id&&t.status!==`served`))&&(yt=e.orders.find(e=>e.status===`served`&&mt.orders.some(t=>t.id===e.id&&t.status!==`served`))?.customer??null,bt=performance.now(),vt=bt+1900,st(new X((yt?H[yt].position:V.position).x*.48,.12,2.76))),e.feedback!==mt?.feedback&&(e.feedback===`price-low`||e.feedback===`price-high`)&&(xt=performance.now()+2e3);for(let n of e.orders)(t||!mt?.orders.some(e=>e.id===n.id))&&St.set(n.customer,performance.now());V.visible=e.orders.some(e=>e.customer===`panda`),ve.visible=e.orders.some(e=>e.customer===`kitten`),ye.visible=e.orders.some(e=>e.customer===`rabbit`),be.visible=e.orders.some(e=>e.customer===`fox`),mt=e},decorate(e,t,n=0){let r=t!==on;on&&hn[on]&&hn[on].scale.setScalar(1),on=t&&hn[t]?t:null,sn=Math.max(0,n);for(let[t,n]of Object.entries(hn))n.visible=e.includes(t)||on===t;ie[1].visible=!e.includes(`rainbow-awning`)&&on!==`rainbow-awning`,r&&(cn=performance.now(),ur(on?hn[on]:void 0)),dr()},backdrop(e){e!==ft>=0&&(ft=e?performance.now():-1)},focusPanel(e){on||(nn=e&&!lt.matches?1.07:1,e||(r.zoom=1,r.updateProjectionMatrix()))},stationAt(t,n){let i=e.getBoundingClientRect();for(let[e,a]of[[`panda`,V],[`kitten`,ve],[`rabbit`,ye],[`fox`,be]]){if(!a.visible)continue;let o=a.position.clone().add(new X(0,1.1,0)).project(r),s=i.left+(o.x+1)*i.width/2,c=i.top+(1-o.y)*i.height/2;if(Math.hypot(t-s,n-c)<Math.max(30,i.width*.04))return e}let a=new b1;a.setFromCamera(new Y(2*(t-i.left)/i.width-1,1-2*(n-i.top)/i.height),r);let o=a.ray.intersectPlane(new Ep(new X(0,1,0),-1.2),new X);if(!o)return;let{x:s,z:c}=o;if(Math.abs(c+2.55)<1.02){if(Math.abs(s)<1.24)return`blueberry`;if(Math.abs(s+3.55)<1.24)return`mango`;if(Math.abs(s-3.55)<1.24)return`matcha`}if(Math.abs(c+.2)<1.22&&Math.abs(s)<1.42)return`steamer`;if(Math.abs(c-2.35)<1.05){if(Math.abs(s+3.8)<1.3)return`counter`;if(Math.abs(s-3.8)<1.3)return`packing`}},position(e){fn(),r.updateMatrixWorld();let t=(e in H?H[e].position.clone().add(new X(0,1.2,0)):B[e].clone()).project(r);return{x:(t.x+1)/2,y:(1-t.y)/2}},dispose(){cancelAnimationFrame(ut),pn.disconnect(),ee.forEach(e=>e.dispose()),M.forEach(e=>e.dispose()),dn(),i.dispose()}}}function s6(e,t){let n=function(e,t){let n=[hi(`restaurant-solo-panda`,`panda`,{mango:2,blueberry:1,matcha:0})];return{station:`counter`,orders:n,selectedOrderId:n[0].id,tray:[],steamer:[],nextBaoId:1,balance:Number.isSafeInteger(t)&&t>=0?t:0,feedback:null,mismatch:null,hintLevel:0,history:[]}}(`solo`,t);return e.length?{...n,orders:e,selectedOrderId:e[0].id}:n}function c6(e,t){return{...e,...t,feedback:null,mismatch:null,history:[...e.history,{tray:e.tray,steamer:e.steamer,boxes:Object.fromEntries(e.orders.map(e=>[e.id,e.box]))}]}}function l6(e,t){return e.orders.map(e=>e.id===t.id?t:e)}var u6=(e,t)=>e.filter(e=>e.id!==t);function d6(e){let t=e.orders.find(t=>t.id===e.selectedOrderId&&t.status===`preparing`);if(!t)return e;if(e.station===`steamer`){if(e.steamer.find(e=>!e.cooked))return f6(e,{type:`cook`});let t=e.tray[0];if(t&&e.steamer.length<10)return f6(e,{type:`load-steamer`,baoId:t.id})}if(e.station===`packing`){let n=e.steamer.find(e=>e.cooked&&t.box.filter(t=>t.flavor===e.flavor).length<t.wanted[e.flavor]);if(n)return f6(e,{type:`pack`,baoId:n.id,orderId:t.id})}if(e.station!==`counter`&&e.station!==`steamer`&&e.station!==`packing`){let t=e.station;if([...e.tray,...e.steamer,...e.orders.flatMap(e=>e.box)].filter(e=>e.flavor===t).length<e.orders.filter(e=>e.status===`preparing`).reduce((e,n)=>e+n.wanted[t],0)&&e.tray.length<6)return f6(e,{type:`collect`,flavor:t})}return e}function f6(e,t){let n=m6(e,t);return t.type!==`hint`&&n!==e&&n.hintLevel>0?{...n,hintLevel:0}:n}function p6(e,t=e.wanted){if(!ui.every(e=>Number.isSafeInteger(t[e])&&t[e]>=0))return!1;let n=ui.reduce((e,n)=>e+t[n],0),r=mi({...e,wanted:t});return!(n<(e.minBuns??1)||e.budget!==void 0&&r>e.budget||e.special===`distinct`&&ui.filter(e=>t[e]>0).length<2||e.special===`equal`&&(t.mango===0||t.mango!==t.blueberry))}function m6(e,t){let n=`orderId`in t?e.orders.find(e=>e.id===t.orderId):void 0;switch(t.type){case`set-proposal`:return e.station!==`counter`||!n?.special||n.status!==`register`||!ui.every(e=>Number.isSafeInteger(t.wanted[e])&&t.wanted[e]>=0&&t.wanted[e]<=10)?e:{...e,orders:l6(e,{...n,wanted:{...t.wanted},coins:[],proposalConfirmed:!1}),feedback:null};case`confirm-proposal`:return e.station!==`counter`||!n?.special||n.status!==`register`?e:p6(n)?{...e,orders:l6(e,{...n,proposalConfirmed:!0}),feedback:null}:{...e,feedback:`proposal-wrong`};case`set-change`:return e.station!==`counter`||n?.status!==`change`||!t.coins.every(e=>di.includes(e))?e:{...e,orders:l6(e,{...n,changeCoins:[...t.coins]}),feedback:null};case`check-change`:return e.station!==`counter`||n?.status!==`change`?e:(n.changeCoins??[]).reduce((e,t)=>e+t,0)===n.changeDue?{...e,orders:l6(e,{...n,status:`served`,box:[]}),balance:e.balance+mi(n),history:[],feedback:`served`,mismatch:null}:{...e,feedback:`change-wrong`};case`visit`:return{...e,station:t.station,feedback:null,mismatch:null};case`select-order`:return n?{...e,selectedOrderId:n.id,feedback:null,mismatch:null}:e;case`set-price`:return e.station===`counter`&&n?.status===`register`&&t.coins.every(e=>di.includes(e))?{...e,orders:l6(e,{...n,coins:[...t.coins]}),feedback:null,mismatch:null}:e;case`check-price`:{if(e.station!==`counter`||n?.status!==`register`)return e;if(n.special&&!n.proposalConfirmed)return{...e,feedback:`proposal-wrong`};let t=mi(n);return fi(n)===t?{...e,orders:l6(e,{...n,status:`preparing`}),feedback:`price-ok`,mismatch:null}:{...e,feedback:fi(n)<t?`price-low`:`price-high`,mismatch:null}}case`collect`:return e.station!==t.flavor||!e.orders.some(e=>e.status===`preparing`)?e:e.tray.length>=6?{...e,feedback:`tray-full`}:c6(e,{tray:[...e.tray,{id:`bao-${e.nextBaoId}`,flavor:t.flavor,cooked:!1}],nextBaoId:e.nextBaoId+1});case`return-to-stand`:{let n=e.tray.find(e=>e.id===t.baoId);return n&&e.station===n.flavor?c6(e,{tray:u6(e.tray,n.id)}):e}case`load-steamer`:{let n=e.tray.find(e=>e.id===t.baoId);return e.station!==`steamer`||!n?e:e.steamer.length>=10?{...e,feedback:`steamer-full`}:c6(e,{tray:u6(e.tray,n.id),steamer:[...e.steamer,n]})}case`unload-steamer`:{let n=e.steamer.find(e=>e.id===t.baoId);return e.station!==`steamer`||!n?e:e.tray.length>=6?{...e,feedback:`tray-full`}:c6(e,{steamer:u6(e.steamer,n.id),tray:[...e.tray,n]})}case`cook`:return e.station===`steamer`&&e.steamer.some(e=>!e.cooked)?c6(e,{steamer:e.steamer.map(e=>({...e,cooked:!0}))}):e;case`pack`:{let r=e.steamer.find(e=>e.id===t.baoId&&e.cooked);return e.station===`packing`&&r&&n?.status===`preparing`?c6(e,{steamer:u6(e.steamer,r.id),orders:l6(e,{...n,box:[...n.box,r]})}):e}case`unpack`:{let r=n?.box.find(e=>e.id===t.baoId);if(e.station!==`packing`||!r||n?.status!==`preparing`)return e;let i=l6(e,{...n,box:u6(n.box,r.id)});return e.steamer.length<10?c6(e,{orders:i,steamer:[...e.steamer,r]}):e.tray.length<6?c6(e,{orders:i,tray:[...e.tray,r]}):{...e,feedback:`tray-full`}}case`check-order`:{if(e.station!==`counter`||n?.status!==`preparing`)return e;let t=ui.find(e=>n.box.filter(t=>t.flavor===e).length!==n.wanted[e]);return t?{...e,feedback:`box-mismatch`,mismatch:{flavor:t,direction:n.box.filter(e=>e.flavor===t).length<n.wanted[t]?`too-few`:`too-many`}}:n.special&&!p6(n)?{...e,feedback:`proposal-wrong`}:(n.changeDue??0)>0?{...e,orders:l6(e,{...n,status:`change`,changeCoins:[]}),history:[],feedback:`change-needed`,mismatch:null}:{...e,orders:l6(e,{...n,status:`served`,box:[]}),balance:e.balance+mi(n),history:[],feedback:`served`,mismatch:null}}case`undo`:{let t=e.history.at(-1);return t?{...e,tray:t.tray,steamer:t.steamer,orders:e.orders.map(e=>({...e,box:t.boxes[e.id]??e.box})),history:e.history.slice(0,-1),feedback:null,mismatch:null}:e}case`hint`:return{...e,hintLevel:Math.min(3,e.hintLevel+1)};case`demo`:return d6(e)}}var h6={mango:{label:`mango`},blueberry:{label:`jagodowe`},matcha:{label:`matcha`}},g6=[{id:`mango`,label:`Mango`},{id:`blueberry`,label:`Jagody`},{id:`matcha`,label:`Matcha`},{id:`counter`,label:`Kasa`},{id:`steamer`,label:`Parowar`},{id:`packing`,label:`Pakowanie`}],_6={"too-few":{mango:`missingMango`,blueberry:`missingBlueberry`,matcha:`missingMatcha`},"too-many":{mango:`extraMango`,blueberry:`extraBlueberry`,matcha:`extraMatcha`}},v6={panda:`Panda`,kitten:`Kotek`,rabbit:`Królik`,fox:`Lis`},y6={panda:li(`panda`,34),kitten:li(`kitten`,34),rabbit:`<img src="data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='84'%20rx='29'%20ry='7'%20fill='%23432D51'%20opacity='.12'/%3e%3cpath%20d='M31%2038C23%205%2031%201%2039%205c8%205%209%2023%2010%2032M58%2037C58%2012%2068%203%2075%209c7%207%203%2023-5%2034'%20fill='%23fff8ec'%20stroke='%23432D51'%20stroke-width='4'%20stroke-linecap='round'/%3e%3cpath%20d='M33%2030C28%2010%2033%208%2037%2012q5%207%206%2022m22%200q1-18%208-20%205-1%200%2016'%20fill='%23ff9eb2'/%3e%3ccircle%20cx='48'%20cy='57'%20r='29'%20fill='%23fff8ec'%20stroke='%23432D51'%20stroke-width='4'/%3e%3cellipse%20cx='38'%20cy='57'%20rx='2.5'%20ry='3.5'%20fill='%23432D51'/%3e%3cellipse%20cx='58'%20cy='57'%20rx='2.5'%20ry='3.5'%20fill='%23432D51'/%3e%3cpath%20d='m45%2063%203%203%203-3m-3%203q-3%207-8%203m8-3q3%207%208%203'%20fill='none'%20stroke='%23432D51'%20stroke-width='2.5'%20stroke-linecap='round'/%3e%3ccircle%20cx='31'%20cy='66'%20r='4'%20fill='%23ff647c'%20opacity='.5'/%3e%3ccircle%20cx='65'%20cy='66'%20r='4'%20fill='%23ff647c'%20opacity='.5'/%3e%3cpath%20d='M23%2039q7-8%2015-8'%20stroke='%23fff'%20stroke-width='4'%20stroke-linecap='round'%20opacity='.8'/%3e%3c/svg%3e" width="34" height="34" alt="">`,fox:`<img src="data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2096%2096'%3e%3cellipse%20cx='48'%20cy='84'%20rx='29'%20ry='7'%20fill='%23432D51'%20opacity='.12'/%3e%3cpath%20d='m25%2039-12-27%2030%2012q5-2%2010%200L82%2012%2072%2043'%20fill='%23ff9c45'%20stroke='%23432D51'%20stroke-width='4'%20stroke-linejoin='round'/%3e%3cpath%20d='m23%2029-3-10%2015%207m38%202%205-9-15%207'%20fill='%23fff2d6'/%3e%3cpath%20d='M24%2039c0-12%2011-19%2024-19s24%207%2024%2019v13c0%2018-11%2030-24%2030S24%2070%2024%2052Z'%20fill='%23ff9c45'%20stroke='%23432D51'%20stroke-width='4'/%3e%3cpath%20d='M25%2051q9%202%2013%2013%2010-7%2020%200%204-11%2014-13v5q0%2026-24%2026T24%2056Z'%20fill='%23fff8ec'/%3e%3cellipse%20cx='39'%20cy='49'%20rx='2.5'%20ry='3.5'%20fill='%23432D51'/%3e%3cellipse%20cx='57'%20cy='49'%20rx='2.5'%20ry='3.5'%20fill='%23432D51'/%3e%3cpath%20d='m45%2057%203%202%203-2m-3%202q-3%205-7%202m7-2q3%205%207%202'%20fill='none'%20stroke='%23432D51'%20stroke-width='2.5'%20stroke-linecap='round'/%3e%3cpath%20d='M31%2035q7-8%2015-7'%20stroke='%23fff8ec'%20stroke-width='4'%20stroke-linecap='round'%20opacity='.8'/%3e%3c/svg%3e" width="34" height="34" alt="">`},b6=(e,t,n,r=-1)=>`<button class="r-item ${e.cooked?`cooked`:`raw`}${r>=0?` just-cooked`:``}"${r>=0?` style="--bao-delay:${r*80}ms"`:``} data-action="${t}" data-bao-id="${e.id}" aria-label="${n} ${h6[e.flavor].label}${e.cooked?`, ugotowane`:``}"><span class="r-bun ${e.flavor}" aria-hidden="true">${si(e.flavor,e.cooked,48)}</span></button>`,x6=e=>Array.from({length:Math.max(0,e)},()=>`<span class="r-empty" aria-hidden="true">·</span>`).join(``),S6=e=>ui.filter(t=>e.wanted[t]>0).map(t=>Array.from({length:e.wanted[t]},()=>`<span class="r-bun-mini ${t}" aria-label="${h6[t].label}">${li(t,36)}</span>`).join(``)).join(` `),C6=e=>e.orders.every(e=>e.status===`served`),w6=0;function T6(e,t,n,r){let i={...r.progress,balance:n},a=`opening`,o=1,s=i.difficulty??2,c=!1,l=r.hasServed,u=!1,d=null,f=0,p=null,g=[],x=0;function S(e,t,n){return a=e,o=t,s=n,s6(Ei(e,t,n).orders.map((r,i)=>({...r,...r.special?{wanted:{mango:0,blueberry:0,matcha:0}}:{},...r.special?{budget:r.budget??{1:5,2:10,3:20}[n]}:{},id:`run-${Date.now()}-${++w6}-${i}`,definitionId:`${e}-${t}-${n}-${i}`,status:`register`,coins:[],box:[],proposalConfirmed:!r.special,...e===`savings`?{changeDue:{1:5,2:10,3:20}[n]-mi({...r,id:`price`,status:`register`,coins:[],box:[]}),changeCoins:[]}:{}})),i.balance)}let C=S(a,o,s),w=`solo`,T=r.muted,E=!1,D=!1,O=r.hasServed,k=!1,A=r.hasServed?`play`:`welcome`,j=r.experience,ee=``,M=!1,N=!1;e.innerHTML=`<header class="r-head"><div class="r-balance" aria-label="Monety restauracji"><span class="r-coin-mark">✦</span><span data-balance></span></div><button class="r-round" data-action="menu" aria-label="Księga rozdziałów">📖</button><button class="r-round" data-action="mute" aria-label="Wycisz dźwięk">${li(`sound`,32)}</button><button class="r-round" data-action="exit" aria-label="Wróć na wyspę">${li(`home`,32)}</button></header><div class="r-stage"><canvas aria-hidden="true"></canvas><nav class="r-nav" aria-label="Stanowiska restauracji"></nav></div><button class="r-customer" data-customer="panda" aria-label="Porozmawiaj z pandą"></button><div class="r-ticketline"></div><div class="r-message" aria-live="polite"></div><div class="r-dock"></div><div class="r-preview-panel" hidden></div><section class="r-workbench" aria-label="Zamówienia i przygotowanie"><button class="r-close r-round" data-action="close" aria-label="Zamknij">${li(`close`,32)}</button><div class="r-content"></div></section>`;let P=e.querySelector(`canvas`),te=e.querySelector(`.r-nav`),F=e.querySelector(`.r-ticketline`),I=e.querySelector(`.r-content`),L=e.querySelector(`.r-message`),ne=e.querySelector(`.r-dock`),R=o6(P,t),z=e.querySelector(`.r-preview-panel`),re=e.querySelector(`.r-workbench`),ie=()=>({balance:i.balance,purchases:i.purchases,equipped:i.equipped??[]}),ae=()=>{let e=P.getBoundingClientRect(),t=z.getBoundingClientRect(),n=d?Math.max(0,e.bottom-Math.max(e.top,t.top)):0;R.decorate([...i.equipped??[],...i.chapterRewards??[]],d,n)},oe=()=>{d=null,me(),re.scrollTop=f,p&&e.querySelector(`[data-preview="${p}"]`)?.focus()};te.innerHTML=g6.map(e=>`<button class="r-station" data-station="${e.id}" aria-label="Idź do stanowiska ${e.label}"><span class="r-station-icon" aria-hidden="true">${li(e.id,42)}</span><span>${e.label}</span></button>`).join(``);let B=()=>C.orders.find(e=>e.id===C.selectedOrderId)??C.orders[0],se=(e,t=!0)=>{w=e,t&&!T&&Ca(e)},ce=()=>{for(let e of g6){let t=te.querySelector(`[data-station="${e.id}"]`),n=R.position(e.id);t.style.left=`${Math.max(7,Math.min(93,n.x*100))}%`,t.style.top=`${Math.max(10,Math.min(90,n.y*100))}%`,t.setAttribute(`aria-pressed`,String(C.station===e.id))}let t=e.querySelector(`[data-customer=panda]`),n=R.position(`panda`);t.style.left=`${n.x*100}%`,t.style.top=`${n.y*100}%`},le=(e,t,n)=>`<div class="r-group"><div class="r-label">Tacka ${C.tray.length}/6</div><div class="r-items">${C.tray.map(r=>!n||r.flavor===n?b6(r,e,t):`<span class="r-item" aria-label="Bao ${h6[r.flavor].label}"><span class="r-bun ${r.flavor}">${si(r.flavor,r.cooked,48)}</span></span>`).join(``)}${x6(6-C.tray.length)}</div></div>`,ue=(e,t,n=!1)=>`<div class="r-group"><div class="r-label">Parowar ${C.steamer.length}/10</div><div class="r-items r-steamer-items">${C.steamer.map(r=>!n||r.cooked?b6(r,e,t,g.indexOf(r.id)):`<span class="r-item raw" aria-label="Surowe bao ${h6[r.flavor].label}"><span class="r-bun ${r.flavor}">${si(r.flavor,r.cooked,48)}</span></span>`).join(``)}${x6(10-C.steamer.length)}</div></div>`,de=(e,t)=>`<div class="r-group"><div class="r-label">Pudełko ${v6[e.customer]}</div><div class="r-items">${e.box.length?e.box.map(e=>t?b6(e,`unpack`,`Wyjmij z pudełka`):`<span class="r-item"><span class="r-bun ${e.flavor}">${si(e.flavor,e.cooked,48)}</span></span>`).join(``):`<span class="r-empty" aria-hidden="true">·</span>`}</div></div>`,fe=()=>`<div class="r-row"><button class="r-round" data-action="undo" aria-label="Cofnij ruch" ${C.history.length?``:`disabled`}>${li(`undo`,32)}</button><button class="r-round" data-action="hint" aria-label="Podpowiedź">${li(`hint`,34)}</button>${C.hintLevel>=2?`<button class="r-action mint" data-action="demo" ${f6(C,{type:`demo`})===C?`disabled`:``}>Pokaż jeden ruch</button>`:``}</div>`;function pe(){if(l)return u?_a({balance:i.balance,purchases:i.purchases,equipped:i.equipped??[]},d):ha({balance:i.balance,completedRounds:i.completedRounds??[],chapterRewards:i.chapterRewards??[]},s,c);let e=B();if(C6(C))return`<div class="r-body"><div class="r-panel"><h2>Pięknie! Goście są najedzeni ♡</h2><button class="r-choice" data-action="menu">Wybierz następną rundę</button></div></div>`;if(C.station===`counter`)return e.status===`served`?`<div class="r-panel"><h2>${y6[e.customer]} Dziękuję!</h2><p>Wybierz kolejną karteczkę.</p>${fe()}</div>`:e.status===`change`?function(e){let t=e.changeDue??0,n=mi(e)+t;return`<section class="r-special-card r-change-card" aria-labelledby="change-title"><h2 id="change-title">Wydaj resztę</h2><p>Pudełko kosztuje <strong>${mi(e)}</strong>. Gość dał <strong>${n} monet</strong>. Policz resztę, zanim sprawdzisz.</p><div class="r-change-total" aria-live="polite">${(e.changeCoins??[]).reduce((e,t)=>e+t,0)} monet</div>${ba(e.changeCoins??[],`data-change-coin`,`data-remove-change`)}<button class="r-action primary" data-check-change>Sprawdź resztę</button></section>`}(e)+(C.feedback===`change-wrong`?`<p>Policz resztę jeszcze raz.</p>`:``):e.status===`register`&&e.special&&!e.proposalConfirmed?Sa(e)+(C.feedback===`proposal-wrong`?`<p>Spróbuj innego zestawu.</p>`:``):e.status===`register`?`<div class="r-body"><div class="r-panel"><div class="r-menu-card"><span class="r-label">Nasze menu</span><div class="r-menu" aria-label="Menu i ceny">${ui.map(e=>`<span>${li(e,38)} ${h6[e].label} <b class="r-menu-price">${pi[e]} <span class="r-coin-mark">✦</span></b></span>`).join(``)}</div></div><div class="r-cash"><h2>Kasa</h2>${e.special?`<button class="r-choice" data-edit-proposal>Zmień propozycję</button>`:``}<div class="r-payment"><div><span class="r-label">Monety na ladzie</span><div class="r-coin-tray" aria-label="Wyłożone monety">${e.coins.length?e.coins.map((e,t)=>`<button class="r-small-coin" data-remove-coin="${t}" aria-label="Usuń monetę ${e}">${e}</button>`).join(``):`<span class="r-coin-placeholder">✦</span><span class="r-coin-placeholder">✦</span><span class="r-coin-placeholder">✦</span>`}</div></div><output class="r-total" aria-label="Wybrana kwota">${fi(e)}</output></div><div class="r-row"><div class="r-coins" role="group" aria-label="Wybierz monety">${di.map(e=>`<button class="r-coin" data-coin="${e}" aria-label="Dodaj monetę ${e}">${e}</button>`).join(``)}</div><button class="r-round" data-action="minus" aria-label="Usuń ostatnią monetę" ${e.coins.length?``:`disabled`}>${li(`undo`,32)}</button></div><div class="r-row"><button class="r-action primary r-check-price" data-action="check-price">Sprawdź cenę ✓</button></div></div></div><div class="r-side">${fe()}</div></div>`:`<div class="r-body"><div class="r-panel"><h2>Podaj gościowi</h2><p>Sprawdź pudełko i podaj gościowi.</p><div class="r-row">${de(e,!1)}<button class="r-action primary" data-action="check-order">${li(`check`,36)} Gotowe!</button></div></div><div class="r-side">${fe()}</div></div>`;if(C.station===`mango`||C.station===`blueberry`||C.station===`matcha`){let e=C.station,t=C.orders.some(e=>e.status===`preparing`);return`<div class="r-body"><div class="r-panel"><h2>Stoisko ${h6[e].label}</h2><p>${t?`Dotknij bao, aby włożyć je na tackę. Dotknij bao na tacce, by je oddać.`:`Najpierw sprawdź cenę przy ladzie.`}</p><div class="r-row"><button class="r-action primary" data-action="collect" aria-label="Weź bao ${h6[e].label}" ${t?``:`disabled`}>${li(`plus`,28)} ${si(e,!1,52)}</button>${le(`return`,`Oddaj bao`,e)}</div></div><div class="r-side">${fe()}</div></div>`}return C.station===`steamer`?`<div class="r-body"><div class="r-panel"><h2>Parowar</h2><p>Dotknij bao, aby przełożyć je między tacką i parowarem.</p><div class="r-groups">${le(`load`,`Włóż do parowaru`)}${ue(`unload`,`Przełóż na tackę`)}</div><div class="r-row"><button class="r-action primary" data-action="cook" ${C.steamer.some(e=>!e.cooked)?``:`disabled`}>${li(`steamer`,38)} Ugotuj!</button></div></div><div class="r-side">${fe()}</div></div>`:`<div class="r-body"><div class="r-panel"><h2>Pakowanie · ${y6[e.customer]} ${v6[e.customer]}</h2><p>Dotknij ugotowanego bao, aby włożyć je do pudełka. Dotknij pudełka, aby coś wyjąć.</p><div class="r-groups">${ue(`pack`,`Włóż do pudełka`,!0)}${C.orders.map(t=>`<div data-box="${t.id}" class="r-box-choice ${t.id===e.id?`selected`:``}"><button class="r-box-select" data-select-box="${t.id}">${y6[t.customer]} ${v6[t.customer]}</button>${de(t,t.status===`preparing`)}</div>`).join(``)}</div><p>Gotowe? Zamknij okno i wybierz następne miejsce w restauracji.</p></div><div class="r-side">${fe()}</div></div>`}function me(){if(D)return;e.querySelector(`[data-balance]`).textContent=String(C.balance),e.querySelector(`.r-head [data-action="menu"]`).style.display=C6(C)?`none`:``;let t=e.querySelector(`[data-action="mute"]`);t.innerHTML=li(T?`mute`:`sound`,32),t.setAttribute(`aria-label`,T?`Włącz dźwięk`:`Wycisz dźwięk`),t.setAttribute(`aria-pressed`,String(T)),F.innerHTML=`<span class="r-ticketline-label">Goście</span>${C.orders.map(e=>`<button class="r-order" aria-label="${v6[e.customer]} – ${ui.filter(t=>e.wanted[t]).map(t=>e.wanted[t]+` `+h6[t].label).join(`, `)}" data-order-id="${e.id}" aria-pressed="${e.id===C.selectedOrderId}"><span class="r-order-face" aria-hidden="true">${y6[e.customer]}</span><span class="r-order-text"><span class="r-name">${v6[e.customer]}</span> ${S6(e)}<small>${e.status===`served`?`✓ Podano`:e.status===`register`?`Kasa`:`W przygotowaniu`}</small></span></button>`).join(``)}`,L.innerHTML=`<span class="r-say" aria-hidden="true">✿</span><span>${ia[w]}</span>${E?`<span class="r-note">Nie udało się zapisać. Postęp może zniknąć po zamknięciu gry.</span>`:``}`,I.innerHTML=l||O||C6(C)?pe():``,z.hidden=!d,z.innerHTML=d?va(ie(),d):``,e.querySelector(`.r-workbench`).style.visibility=d?`hidden`:``,e.classList.toggle(`r-previewing`,!!d);let n=O&&[`counter`,`steamer`,`packing`].includes(C.station)||C6(C)||l;if(e.classList.toggle(`r-modal`,n),e.classList.toggle(`r-complete`,C6(C)&&!l),e.classList.toggle(`r-first`,A===`welcome`),e.classList.toggle(`r-duo`,C.orders.length>1),e.classList.toggle(`r-price`,B().status===`register`&&C.station===`counter`),e.classList.toggle(`r-panel-open`,l||O||C6(C)),e.classList.toggle(`r-stand-open`,O&&(C.station===`mango`||C.station===`blueberry`||C.station===`matcha`)),e.classList.toggle(`r-ticket-open`,k),ne.innerHTML=O?``:`${le(C.station===`steamer`?`load`:`return`,C.station===`steamer`?`Włóż do parowaru`:`Oddaj bao`,C.station===`mango`||C.station===`blueberry`||C.station===`matcha`?C.station:void 0)}${fe()}`,e.classList.toggle(`r-grouping`,C.hintLevel>=2),e.dataset.feedback=C.feedback??``,R.focusPanel(n&&!C6(C)),R.backdrop(l&&!d),R.update(C),ae(),g=[],ce(),e.querySelectorAll(`.r-guided`).forEach(e=>e.classList.remove(`r-guided`,`r-hand`)),l||d){e.querySelectorAll(`.r-hand-icon`).forEach(e=>e.remove());return}let r=vi(C,j,A),i=N&&B().status===`preparing`&&C.orders.find(e=>e.status===`register`);i&&(r.target=`[data-order-id="${i.id}"]`,r.cue=`nextTicket`,r.highlight=r.hand=r.narrate=!0);let a=r.target;!O&&A===`play`&&a&&!a.startsWith(`.r-nav`)&&!a.startsWith(`[data-order-id`)&&(a=`.r-nav [data-station="${C.station}"]`),n&&a.startsWith(`.r-nav`)&&(a=`[data-action="close"]`);let o=`${A}:${r.cue}:${C.hintLevel}`,s=r.narrate&&!M&&!E&&![`box-mismatch`,`tray-full`,`steamer-full`,`served`,`change-needed`,`change-wrong`,`proposal-wrong`].includes(C.feedback??``);(o!==ee||C.hintLevel===1)&&(ee=o,s&&C.hintLevel<2&&se(r.cue));let c=a?e.querySelector(a):null;c&&r.highlight&&c.classList.add(`r-guided`),e.querySelectorAll(`.r-hand-icon`).forEach(e=>e.remove()),c&&r.hand&&(c.classList.add(`r-hand`),c.insertAdjacentHTML(`beforeend`,`<span class="r-hand-icon">${li(`hand`,48)}</span>`)),s&&C.hintLevel<2&&(L.innerHTML=`<span class="r-say" aria-hidden="true">✿</span><span>${ia[r.cue]}</span>${E?`<span class="r-note">Nie udało się zapisać. Postęp może zniknąć po zamknięciu gry.</span>`:``}`)}function he(t){let n=++x,u=C;if(C=f6(C,t),(t.type===`visit`||t.type===`select-order`&&t.orderId!==u.selectedOrderId)&&(N=!1),t.type!==`select-order`&&(k=!1),t.type===`visit`&&t.station===`counter`&&B().status===`register`&&(A=`play`),t.type===`check-price`&&C.feedback===`price-ok`&&(O=!1),g=C.steamer.filter(e=>e.cooked&&u.steamer.some(t=>t.id===e.id&&!t.cooked)).map(e=>e.id),t.type===`check-order`&&C.feedback===`served`&&(O=C6(C)),t.type===`select-order`&&C.station===`counter`&&B().status!==`served`&&(u.selectedOrderId!==t.orderId||B().status===`register`)&&(O=A===`play`),(t.type===`check-order`||t.type===`check-change`)&&u.orders.find(e=>e.id===t.orderId)?.status===(t.type===`check-change`?`change`:`preparing`)&&C.orders.find(e=>e.id===t.orderId)?.status===`served`){let e=u.orders.find(e=>e.id===t.orderId),n=u.orders.indexOf(e),l=a===`opening`&&o===1&&s===2?`restaurant-solo-panda`:a===`friends`&&o===1&&s===3?[`restaurant-duo-panda`,`restaurant-duo-kitten`][n]:void 0;l&&!i.progression.includes(l)&&(r.sale(l,C.balance),i={...i,progression:[...i.progression,l]}),i={...i,balance:C.balance,experience:Math.min(3,i.experience+1)},C6(C)&&!c&&(i={...i,...function(e,t,n,r){let i=[...new Set([...e,`${n}-${r}`])],a=[...new Set(t)];return[1,2,3,4].every(e=>i.includes(`${n}-${e}`))&&!a.includes(n)&&a.push(n),{completedRounds:i,chapterRewards:a}}(i.completedRounds??[],i.chapterRewards??[],a,o)}),r.updateProgress(i)?se(t.type===`check-change`?`changeCorrect`:C6(C)?`finish`:`served`):(E=!0,se(`saveError`)),j+=1,b()}else t.type===`hint`?se(C.hintLevel===1?`hint`:`group`):C.feedback===`change-needed`?se(`change`):C.feedback===`change-wrong`?(se(`changeTryAgain`),y()):t.type===`confirm-proposal`&&C!==u&&C.feedback!==`proposal-wrong`?se(`proposalReady`):C.feedback===`price-low`?(se(`low`),y()):C.feedback===`price-high`?(se(`high`),y()):C.feedback===`price-ok`?(se(`collect`,j>=2&&!N),b()):C.feedback===`tray-full`?(se(`full`),y()):C.feedback===`steamer-full`?(se(`steamerFull`),y()):C.feedback===`box-mismatch`?(se(C.mismatch?_6[C.mismatch.direction][C.mismatch.flavor]:`mismatch`),y()):t.type===`visit`?se(vi(C,j,A).cue,!1):t.type===`select-order`?se(B().status===`served`?`served`:B().special?B().special===`budget`?`budgetRequest`:B().special===`distinct`?`distinctRequest`:`equalRequest`:`price`):t.type===`demo`?(se(`demo`),g.length?_():v()):t.type===`undo`?(se(`undo`),v()):t.type===`cook`&&C!==u?(se(`cooked`),_()):t.type===`return-to-stand`?(se(`return`,!1),h(.06),m(659,.18,.09,.01)):[`collect`,`load-steamer`,`unload-steamer`,`pack`,`unpack`].includes(t.type)&&C!==u&&v();let f=g.length>0&&C.station===`steamer`;if(me(),f&&window.setTimeout(()=>{D||x!==n||l||d||C.station!==`steamer`||(O=!1,me())},1100),!T&&(t.type===`select-order`&&B().status!==`served`||t.type===`visit`&&t.station===`counter`&&B().status===`register`)&&ca(B()),C.feedback===`served`&&t.type===`check-order`&&C!==u){let n=R.position(u.orders.find(e=>e.id===t.orderId).customer),r=document.createElement(`span`);r.className=`r-thanks`,r.style.left=n.x*100+`%`,r.style.top=n.y*100+`%`,r.innerHTML=li(`heart`,42)+li(`coin`,42)+`+`+(C.balance-u.balance),e.append(r),window.setTimeout(()=>r.remove(),2200)}if(C!==u&&!window.matchMedia(`(prefers-reduced-motion: reduce)`).matches){if(t.type===`collect`&&C.tray.length>u.tray.length){let n=te.querySelector(`[data-station="${t.flavor}"]`).getBoundingClientRect(),r=e.querySelector(`[data-bao-id="${C.tray.at(-1).id}"]`)?.getBoundingClientRect();if(r){let i=document.createElement(`span`);i.style.cssText=`pointer-events:none;position:absolute;z-index:20;left:${r.left}px;top:${r.top}px`,i.innerHTML=si(t.flavor,!1,56),e.append(i);let a=n.left-r.left,o=n.top-r.top,s=i.animate([{transform:`translate(${a}px,${o}px) scale(.8)`},{transform:`translate(${a*.5}px,${o*.5-48}px) scale(1.45)`},{transform:`translate(0,0)`}],{duration:380,easing:`ease-out`});s.onfinish=()=>i.remove()}}t.type===`set-price`&&B().coins.length>(u.orders.find(e=>e.id===t.orderId)?.coins.length??0)&&e.querySelector(`.r-small-coin:last-child`)?.animate([{transform:`translateY(25px)`,opacity:0},{transform:`translateY(0)`,opacity:1}],{duration:180}),C.feedback===`tray-full`&&e.querySelector(`.r-items`)?.animate([{transform:`translateX(-4px)`},{transform:`translateX(4px)`},{transform:`none`}],{duration:190,iterations:2})}}let ge=t=>{let n=t.target;if(!(n instanceof Element)||d&&!n.closest(`.r-preview-panel`)||n===P&&e.classList.contains(`r-modal`))return;if(n===P&&t instanceof MouseEvent&&!C6(C)){let e=R.stationAt(t.clientX,t.clientY);if(e===`panda`||e===`kitten`||e===`rabbit`||e===`fox`){if(A===`welcome`)A=`register`,O=!1,me();else{let t=C.orders.find(t=>t.customer===e);t&&(C=f6(C,{type:`select-order`,orderId:t.id}),A=`play`,O=!0,he({type:`visit`,station:`counter`}))}}else e&&e===C.station&&O&&ui.some(t=>t===e)?he({type:`collect`,flavor:e}):e&&(O=!0,he({type:`visit`,station:e}));return}let a=n.closest(`button`);if(!a||!e.contains(a)||a.disabled)return;if(a.dataset.customer===`panda`){A=`register`,O=!1,me();return}let o=a.dataset.station,m=a.dataset.orderId??a.dataset.selectBox,h=a.dataset.coin,g=a.dataset.action,_=a.dataset.baoId;if(o&&g6.some(e=>e.id===o)){if(o===C.station&&O&&ui.some(e=>e===o)){he({type:`collect`,flavor:o});return}O=!0,he({type:`visit`,station:o})}else if(m)k=!!a.dataset.orderId&&m===C.selectedOrderId&&!k,M=!0,C.orders.find(e=>e.id===m)?.status===`register`&&A===`play`&&(O=!0),he({type:`select-order`,orderId:m}),M=!1;else if(a.dataset.preview)f=re.scrollTop,p=a.dataset.preview,d=p,me(),z.querySelector(`[data-action="preview-close"]`)?.focus();else if(a.dataset.decoration){let e=a.dataset.decoration,t={balance:i.balance,purchases:i.purchases,equipped:i.equipped??[]},n=t.purchases.includes(e)?function(e,t){return ta(e,t)?{...e,equipped:na(e,t)?e.equipped.filter(e=>e!==t):[...e.equipped,t]}:e}(t,e):function(e,t){let n=ea.find(e=>e.id===t);return!n||!ra(e,n)?e:{...e,balance:e.balance-n.price,purchases:[...e.purchases,t],equipped:[...e.equipped,t]}}(t,e);i={...i,...n,purchases:[...n.purchases],equipped:[...n.equipped]},C={...C,balance:n.balance},r.updateProgress(i)||(E=!0,se(`saveError`)),d?oe():me()}else if(a.dataset.level)s=Number(a.dataset.level),i={...i,difficulty:s},r.updateProgress(i),me();else if(a.dataset.round){let[e,t]=a.dataset.round.split(`:`);C=S(e,Number(t),s),l=!1,O=!0,A=`play`,me(),T||ca(B())}else if(a.dataset.changeCoin)he({type:`set-change`,orderId:B().id,coins:[...B().changeCoins??[],Number(a.dataset.changeCoin)]});else if(a.dataset.removeChange!==void 0)he({type:`set-change`,orderId:B().id,coins:(B().changeCoins??[]).filter((e,t)=>t!==Number(a.dataset.removeChange))});else if(a.hasAttribute(`data-check-change`))he({type:`check-change`,orderId:B().id});else if(a.dataset.proposalFlavor){let e=a.dataset.proposalFlavor;he({type:`set-proposal`,orderId:B().id,wanted:{...B().wanted,[e]:Math.max(0,B().wanted[e]+Number(a.dataset.proposalDelta))}})}else if(a.hasAttribute(`data-edit-proposal`))he({type:`set-proposal`,orderId:B().id,wanted:B().wanted});else if(a.hasAttribute(`data-confirm-proposal`))he({type:`confirm-proposal`,orderId:B().id});else if(a.dataset.removeCoin!==void 0){let e=B(),t=Number(a.dataset.removeCoin);he({type:`set-price`,orderId:e.id,coins:e.coins.filter((e,n)=>n!==t)})}else if(h){let e=B();he({type:`set-price`,orderId:e.id,coins:[...e.coins,Number(h)]}),v()}else switch(g){case`preview-close`:oe();break;case`menu`:l=!0,O=!0,se(`storyWelcome`),me();break;case`free`:c=!c,me();break;case`shop`:u=!u,d=null,u&&se(`shopWelcome`),me(),e.querySelector(`.r-workbench`).scrollTop=0;break;case`close`:l&&(l=!1,u=!1,d=null),O=!1,me();break;case`minus`:{let e=B();he({type:`set-price`,orderId:e.id,coins:e.coins.slice(0,-1)});break}case`check-price`:he({type:`check-price`,orderId:B().id});break;case`check-order`:he({type:`check-order`,orderId:B().id});break;case`collect`:(C.station===`mango`||C.station===`blueberry`||C.station===`matcha`)&&he({type:`collect`,flavor:C.station});break;case`return`:{let e=C.tray.find(e=>e.id===_);e&&C.station!==e.flavor?(O=!0,he({type:`visit`,station:e.flavor})):e&&he({type:`return-to-stand`,baoId:e.id})}break;case`load`:_&&he({type:`load-steamer`,baoId:_});break;case`unload`:_&&he({type:`unload-steamer`,baoId:_});break;case`pack`:_&&he({type:`pack`,baoId:_,orderId:B().id});break;case`unpack`:_&&he({type:`unpack`,baoId:_,orderId:a.closest(`[data-box]`)?.dataset.box??B().id});break;case`cook`:he({type:`cook`});break;case`undo`:he({type:`undo`});break;case`hint`:he({type:`hint`});break;case`demo`:he({type:`demo`});break;case`mute`:(T=r.mute())||Ca(w),me();break;case`exit`:r.exit()}};e.addEventListener(`click`,ge);let _e=new ResizeObserver(()=>{ce(),ae()});return _e.observe(P),_e.observe(z),se(l?`storyWelcome`:A===`welcome`?`welcome`:`price`),me(),{dispose(){D=!0,e.removeEventListener(`click`,ge),_e.disconnect(),R.dispose(),e.replaceChildren()}}}var E6=[`buns`,`braid`,`waves`],eb=[`chestnut`,`blonde`,`auburn`,`espresso`],tb=[`brown`,`blue`,`green`,`hazel`],nb=[`peach`,`mint`,`lilac`,`honey`],rb=[`panda`,`kitten`,`pony`],ib=[`hat`,`pin`,`apron`],ab=[`hat`,`pin`,`apron`,`steamer`],ob=[`85`,`93`,`73`],sb=[`64`,`95`,`96`],cb={94:`93`,76:`96`},lb=[...ob,...sb],ub=[`16`,`12`,`20`],db=[`restaurant-solo-panda`,`restaurant-duo-panda`,`restaurant-duo-kitten`],fb={hair:`buns`,hairColor:`chestnut`,eyeColor:`brown`,outfit:`peach`,companion:`panda`},pb={85:`hat`,93:`pin`,73:`apron`},mb={hat:{name:`Czapka kucharska`,caption:`Kucharz daje Ci czapkę kucharską!`,recording:`gifthat.mp3`},pin:{name:`Przypinka z bao`,caption:`Dostajesz przypinkę z bao!`,recording:`giftpin.mp3`},apron:{name:`Haftowany fartuszek`,caption:`Dostajesz haftowany fartuszek!`,recording:`giftapron.mp3`},steamer:{name:`Bambusowy parowarek`,caption:`Kucharz daje Ci bambusowy parowarek!`,recording:`giftsteamer.mp3`}},hb={progress:`Ułóż trzy parowary: 16, 12 i 20 bao.`,celebration:`Udało Ci się!`,celebrationDetail:`Kucharz daje Ci bambusowy parowarek!`},gb={progress:`Ukończ trzy różne zamówienia, a dostaniesz pamiątki kucharza.`,remaining:e=>e===1?`Zostało jeszcze jedno zamówienie do pamiątek kucharza.`:`Zostały jeszcze ${e} zamówienia do pamiątek kucharza.`,celebration:`Udało Ci się!`,celebrationDetail:`Kucharz daje Ci czapkę kucharską, przypinkę z bao i haftowany fartuszek!`,leaveHint:`Możesz wrócić na wyspę. Pamiątki kucharza dostaniesz po ukończeniu trzech różnych zamówień.`},_b=[...lb,...ub,...db];function vb(e){return e===`94`||e===`76`?cb[e]:e}function yb(e){return E6.includes(e)}function bb(e){return eb.includes(e)}function xb(e){return tb.includes(e)}function Sb(e){return nb.includes(e)}function Cb(e){return rb.includes(e)}function wb(e){return ab.includes(e)}function Tb(){return{lastFinished:null,completed:[],character:null,keepsakes:[],wearing:[],restaurant:{experience:0,balance:0,purchases:[],progression:[],difficulty:2,completedRounds:[],equipped:[],chapterRewards:[]}}}function Eb(e){let t=[...lb,...db].filter(t=>e.completed.includes(t));return{done:t,left:Math.max(0,ob.length-t.length),complete:t.length>=ob.length}}function e8(e,t){let n=Array.isArray(e)?e.filter(wb):[],r=[...lb,...db].filter(e=>t.includes(e)).length>=ob.length||ob.every(e=>t.includes(e)),i=ub.every(e=>t.includes(e));if(r||i)return[...new Set([...n,...r?ib:[],...i?[`steamer`]:[]])];if(Array.isArray(e))return[...new Set(n)];let a=t.map(e=>pb[e]).filter(e=>!!e);return[...new Set(a)]}function t8(e){if(!e)return Tb();try{let t=JSON.parse(e),n=Array.isArray(t.completed)?t.completed.filter(e=>typeof e==`string`).map(vb).filter(e=>_b.includes(e)):[],r=[...new Set(n)],i=e8(t.keepsakes,r),a=Array.isArray(t.wearing)?t.wearing.filter(e=>wb(e)&&i.includes(e)):[],o=t.character,s=o&&yb(o.hair)&&Sb(o.outfit)&&Cb(o.companion)?{hair:o.hair,hairColor:bb(o.hairColor)?o.hairColor:fb.hairColor,eyeColor:xb(o.eyeColor)?o.eyeColor:fb.eyeColor,outfit:o.outfit,companion:o.companion}:null,c=t.restaurant,l=Number.isSafeInteger(c?.balance)&&(c?.balance??-1)>=0?c.balance:0,u=Array.isArray(c?.purchases)?c.purchases.filter(e=>typeof e==`string`):[],d=Array.isArray(c?.progression)?c.progression.filter(e=>typeof e==`string`&&db.includes(e)):[];return{lastFinished:typeof t.lastFinished==`string`?vb(t.lastFinished):null,completed:r,character:s,keepsakes:i,wearing:[...new Set(a)],restaurant:{balance:l,difficulty:c?.difficulty===1||c?.difficulty===3?c.difficulty:2,completedRounds:Array.isArray(c?.completedRounds)?[...new Set(c.completedRounds.filter(e=>typeof e==`string`))]:[...d.includes(`restaurant-solo-panda`)?[`opening-1`]:[],...d.includes(`restaurant-duo-panda`)&&d.includes(`restaurant-duo-kitten`)?[`friends-1`]:[]],equipped:Array.isArray(c?.equipped)?[...new Set(c.equipped.filter(e=>typeof e==`string`&&u.includes(e)))]:[],chapterRewards:Array.isArray(c?.chapterRewards)?[...new Set(c.chapterRewards.filter(e=>typeof e==`string`))]:[],experience:Number.isSafeInteger(c?.experience)&&c.experience>=0?Math.min(3,c.experience):Math.min(3,new Set(d).size),purchases:[...new Set(u)],progression:[...new Set(d)]}}}catch{return Tb()}}function n8(e,t){let n=e.completed.includes(t)?e.completed:[...e.completed,t],r={...e,lastFinished:t,completed:n},i=ib.filter(t=>!e.keepsakes.includes(t)),a=Eb(r).complete?i:[];return{save:{...r,keepsakes:a.length?[...e.keepsakes,...a]:e.keepsakes},gifts:a}}function r8(e,t,n){if(!db.includes(t)||!Number.isSafeInteger(n)||n<0)return{save:e,gifts:[]};let r=n8(e,t);return{save:{...r.save,restaurant:{...e.restaurant,balance:n,experience:Math.min(3,e.restaurant.experience+1),progression:[...new Set([...e.restaurant.progression,t])]}},gifts:r.gifts}}function i8(e,t){if(!e.keepsakes.includes(t))return e;let n=e.wearing.includes(t)?e.wearing.filter(e=>e!==t):[...e.wearing,t];return{...e,wearing:n}}function a8(e,t){return t.reduce((e,t)=>function(e,t){return!e.keepsakes.includes(t)||e.wearing.includes(t)?e:{...e,wearing:[...e.wearing,t]}}(e,t),e)}function o8(e){let t=Eb(e).done.length;return t>=3?3:t===2?2:+(t===1)}var s8=`kuchnia-bao:progress`,c8=`kuchnia-bao:slots`,l8=[0,1,2],u8=new Map,d8={getItem:e=>u8.get(e)??null,setItem:(e,t)=>{u8.set(e,t)}};function f8(e=void 0){if(e)return e;try{return globalThis.localStorage??d8}catch{return d8}}function p8(){return{version:2,activeSlot:null,lastPlayedSlot:null,slots:[null,null,null]}}function m8(e){return e===0||e===1||e===2}function h8(e){return`Zapis ${e+1}`}function g8(e){return e?!!(e.character||e.completed.length||e.keepsakes.length||e.lastFinished||e.restaurant.balance||e.restaurant.purchases.length||e.restaurant.progression.length):!1}function _8(e,t){return e.slots[t]!==null}function v8(e){return function(e){return l8.filter(t=>_8(e,t))}(e).length>0}function y8(e){return l8.find(t=>!_8(e,t))??null}function b8(e){let t=null,n=-1/0;for(let r of l8){let i=e.slots[r];if(!i)continue;let a=Date.parse(i.lastPlayed),o=Number.isFinite(a)?a:0;(t===null||o>n||o===n&&r===e.lastPlayedSlot)&&(t=r,n=o)}return t}function x8(e){return[e[0],e[1],e[2]]}function S8(e=new Date){return e.toISOString()}function C8(e,t=S8()){return{lastFinished:e.lastFinished,completed:[...e.completed],character:e.character,keepsakes:[...e.keepsakes],wearing:[...e.wearing],restaurant:{...e.restaurant,purchases:[...e.restaurant.purchases],progression:[...e.restaurant.progression],completedRounds:[...e.restaurant.completedRounds??[]],equipped:[...e.restaurant.equipped??[]],chapterRewards:[...e.restaurant.chapterRewards??[]]},lastPlayed:t}}function w8(e){return e?{lastFinished:e.lastFinished,completed:[...e.completed],character:e.character,keepsakes:[...e.keepsakes],wearing:[...e.wearing],restaurant:{...e.restaurant,purchases:[...e.restaurant.purchases],progression:[...e.restaurant.progression],completedRounds:[...e.restaurant.completedRounds??[]],equipped:[...e.restaurant.equipped??[]],chapterRewards:[...e.restaurant.chapterRewards??[]]}}:Tb()}function T8(e){if(!e||typeof e!=`object`)return null;let t=C8(t8(JSON.stringify(e)),`lastPlayed`in e&&typeof e.lastPlayed==`string`?e.lastPlayed:S8()),n=`dreambound`in e?U(e.dreambound):null;return n&&(t.dreambound=n),`dreamboundDeck`in e&&I(e.dreamboundDeck)&&(t.dreamboundDeck=[...e.dreamboundDeck]),t.dreamboundCampaign=ot(`dreamboundCampaign`in e?e.dreamboundCampaign:null),t.dreamboundDeck&&!t.dreamboundDeck.every(e=>t.dreamboundCampaign.owned.includes(e))&&delete t.dreamboundDeck,t}function E8(e){if(!e)return null;try{let t=JSON.parse(e);if(!Array.isArray(t.slots)||t.slots.length!==3)return null;let n=l8.map(e=>T8(t.slots?.[e])),r={version:2,activeSlot:m8(t.activeSlot)?t.activeSlot:null,lastPlayedSlot:m8(t.lastPlayedSlot)?t.lastPlayedSlot:null,slots:n};return r.activeSlot!==null&&!_8(r,r.activeSlot)&&(r.activeSlot=b8(r)),r.lastPlayedSlot!==null&&!_8(r,r.lastPlayedSlot)&&(r.lastPlayedSlot=b8(r)),r.lastPlayedSlot===null&&(r.lastPlayedSlot=b8(r)),r}catch{return null}}function ex(e){return JSON.stringify({version:2,activeSlot:e.activeSlot,lastPlayedSlot:e.lastPlayedSlot,slots:e.slots.map(e=>e?{lastFinished:e.lastFinished,completed:e.completed,character:e.character,keepsakes:e.keepsakes,wearing:e.wearing,restaurant:e.restaurant,lastPlayed:e.lastPlayed,...e.dreambound?{dreambound:e.dreambound}:{},...e.dreamboundCampaign?{dreamboundCampaign:e.dreamboundCampaign}:{},...e.dreamboundDeck?{dreamboundDeck:e.dreamboundDeck}:{}}:null)})}function tx(e,t=new Date){let n=p8(),r=t8(e.getItem(s8));return g8(r)&&(n.slots[0]=C8(r,S8(t)),n.activeSlot=0,n.lastPlayedSlot=0),n}function nx(e,t){e.setItem(s8,JSON.stringify({lastFinished:t.lastFinished,completed:t.completed,character:t.character,keepsakes:t.keepsakes,wearing:t.wearing,restaurant:t.restaurant}))}var rx=!0;function ix(){return rx}function ax(e,t=void 0){let n=f8(t);if(!n)rx=!1;else try{n.setItem(c8,ex(e)),rx=n!==d8,nx(n,w8((e.activeSlot===null?null:e.slots[e.activeSlot])??(e.lastPlayedSlot===null?null:e.slots[e.lastPlayedSlot])))}catch{rx=!1}}function ox(e){let t=e.activeSlot??e.lastPlayedSlot??b8(e);return t===null?Tb():w8(e.slots[t])}function sx(e,t,n=void 0,r=new Date){return cx(e,e.activeSlot??y8(e)??e.lastPlayedSlot??0,t,n,r)}function cx(e,t,n,r=void 0,i=new Date){let a=x8(e.slots);a[t]=C8(n,S8(i)),e.slots[t]?.dreambound&&(a[t].dreambound=e.slots[t].dreambound),e.slots[t]?.dreamboundCampaign&&(a[t].dreamboundCampaign=e.slots[t].dreamboundCampaign),e.slots[t]?.dreamboundDeck&&(a[t].dreamboundDeck=[...e.slots[t].dreamboundDeck]);let o={version:2,activeSlot:t,lastPlayedSlot:t,slots:a};return ax(o,r),o}function lx(e,t,n=void 0,r=new Date){let i=e.slots[t],a=x8(e.slots);i&&(a[t]={...i,lastPlayed:S8(r)});let o={version:2,activeSlot:t,lastPlayedSlot:i?t:e.lastPlayedSlot,slots:a};return ax(o,n),o}function ux(e,t,n=void 0,r=new Date){return _8(e,t)?null:cx(e,t,Tb(),n,r)}function dx(e,t,n=void 0){let r=x8(e.slots);r[t]=null;let i=b8({...e,slots:r}),a={version:2,activeSlot:e.activeSlot===t?i:e.activeSlot,lastPlayedSlot:e.lastPlayedSlot===t?i:e.lastPlayedSlot,slots:r};return a.activeSlot!==null&&!_8(a,a.activeSlot)&&(a.activeSlot=i),ax(a,n),a}function fx(e){return e.lastPlayedSlot!==null&&_8(e,e.lastPlayedSlot)?e.lastPlayedSlot:b8(e)}function px(e,t,n,r){if(e===1)return`${e} ${t}`;let i=e%10,a=e%100;return i>=2&&i<=4&&(a<12||a>14)?`${e} ${n}`:`${e} ${r}`}function mx(e){let t=e.completed.length,n=e.keepsakes.length;return!t&&!n?`Przygoda dopiero się zaczyna`:`${px(t,`zamówienie`,`zamówienia`,`zamówień`)} · ${px(n,`pamiątka`,`pamiątki`,`pamiątek`)}`}function hx(e,t=new Date){let n=new Date(e);if(Number.isNaN(n.getTime()))return`Niedawno`;let r=n.toLocaleTimeString(`pl-PL`,{hour:`2-digit`,minute:`2-digit`}),i=new Date(t);i.setHours(0,0,0,0);let a=new Date(n);a.setHours(0,0,0,0);let o=Math.round((i.getTime()-a.getTime())/864e5);return o===0?`Dziś, ${r}`:o===1?`Wczoraj, ${r}`:`${n.toLocaleDateString(`pl-PL`,{day:`numeric`,month:`long`})}, ${r}`}function gx(e,t,n,r){let i=e.activeSlot??e.lastPlayedSlot??b8(e)??y8(e)??0,a=x8(e.slots);a[i]={...C8(t),dreambound:n,dreamboundCampaign:st(e.slots[i]?.dreamboundCampaign??we(),n),...e.slots[i]?.dreamboundDeck?{dreamboundDeck:[...e.slots[i].dreamboundDeck]}:{}};let o={version:2,activeSlot:i,lastPlayedSlot:i,slots:a};return ax(o,r),ix()?o:e}function _x(e,t,n,r){if(!I(n))return e;let i=e.activeSlot??e.lastPlayedSlot??b8(e)??y8(e)??0,a=e.slots[i]?.dreamboundCampaign?.owned??we().owned;if(!n.every(e=>a.includes(e)))return e;let o=e.activeSlot??e.lastPlayedSlot??b8(e)??y8(e)??0,s=x8(e.slots);s[o]={...C8(t),...e.slots[o]?.dreambound?{dreambound:e.slots[o].dreambound}:{},dreamboundDeck:[...n],dreamboundCampaign:e.slots[o]?.dreamboundCampaign??we()};let c={version:2,activeSlot:o,lastPlayedSlot:o,slots:s};return ax(c,r),ix()?c:e}function vx(e,t,n,r){let i=e.activeSlot??e.lastPlayedSlot??b8(e)??y8(e)??0,a=x8(e.slots);a[i]={...C8(t),...e.slots[i]?.dreambound?{dreambound:e.slots[i].dreambound}:{},...e.slots[i]?.dreamboundDeck?{dreamboundDeck:[...e.slots[i].dreamboundDeck]}:{},dreamboundCampaign:n};let o={version:2,activeSlot:i,lastPlayedSlot:i,slots:a};return ax(o,r),ix()?o:e}var yx=e=>`/emi-math/art/${e}.webp`;function bx(e,t,n=``){return`<img class="${t}" src="${yx(e)}" alt="" draggable="false"${n} />`}function xx(e){return bx(`pal-${e}`,`pal-art`)}var Sx=[`apron`,`pin`,`hat`,`steamer`];function Cx(e,t=[]){let n=Sx.filter(e=>t.includes(e)).map(e=>bx(`keep-${e}`,`wear wear-${e}`)).join(``);return`<span class="emi-figure" data-hair="${e.hair}">${bx(`emi-${e.hair}-${e.outfit}`,`emi-art`,` data-look="body" data-hair="${e.hair}" data-outfit="${e.outfit}" data-src="${yx(`emi-${e.hair}-${e.outfit}`)}"`)}${n}</span>`}function wx(e){return bx(`keep-${e}`,`keep-img`)}var Tx={buns:[[149,143],[214,141]],braid:[[146,134],[211,133]],waves:[[148,132],[212,132]]},Ex={buns:[[104,114],[158,114]],braid:[[102,110],[158,110]],waves:[[104,110],[156,110]]},e5={blonde:{h:43,s:.5,lScale:1.42,lAdd:.11},auburn:{h:12,s:.7,lScale:1.02,lAdd:.02},espresso:{h:24,s:.32,lScale:.5,lAdd:0}},t5={blue:{h:206,s:.62},green:{h:132,s:.55},hazel:{h:34,s:.62}},n5=new Map,r5=new Map,i5=0;function a5(e){let t=n5.get(e);if(t)return t;let n=new Promise((t,n)=>{let r=new Image;r.onload=()=>t(r),r.onerror=()=>n(Error(e)),r.src=e});return n5.set(e,n),n}function o5(e,t,n){e/=255,t/=255,n/=255;let r=Math.max(e,t,n),i=Math.min(e,t,n),a=0,o=0,s=(r+i)/2;if(r!==i){let c=r-i;switch(o=s>.5?c/(2-r-i):c/(r+i),r){case e:a=(t-n)/c+(t<n?6:0);break;case t:a=(n-e)/c+2;break;default:a=(e-t)/c+4}a/=6}return[a*360,o,s]}function s5(e,t,n){if(e=(e%360+360)%360/360,t===0){let e=Math.round(n*255);return[e,e,e]}let r=n<.5?n*(1+t):n+t-n*t,i=2*n-r,a=e=>(e<0&&(e+=1),e>1&&--e,e<1/6?i+(r-i)*6*e:e<.5?r:e<2/3?i+(r-i)*(2/3-e)*6:i);return[Math.round(a(e+1/3)*255),Math.round(a(e)*255),Math.round(a(e-1/3)*255)]}function c5(e,t,n){let[r,i,a]=o5(e,t,n);return r>=6&&r<=44&&i>=.2&&a>=.5&&e>160&&t>100}function l5(e,t,n){let[r,i,a]=o5(e,t,n);return r>=8&&r<=38&&i>=.28&&a>=.12&&a<=.48&&e>t&&t>=n-8&&e<190}async function u5(e,t,n,r){if(n.hairColor===`chestnut`&&n.eyeColor===`brown`)return e;let i=`${e}|${n.hairColor}|${n.eyeColor}`,a=r5.get(i);if(a)return a;let o=(async()=>{let[i,a]=await Promise.all([a5(e),a5(t)]),o=document.createElement(`canvas`);o.width=i.naturalWidth,o.height=i.naturalHeight;let s=o.getContext(`2d`,{willReadFrequently:!0});if(!s)return e;s.drawImage(i,0,0);let c=s.getImageData(0,0,o.width,o.height);s.drawImage(a,0,0,o.width,o.height);let l=s.getImageData(0,0,o.width,o.height).data,u=c.data;if(n.hairColor!==`chestnut`){let e=e5[n.hairColor];for(let t=0;t<o.width*o.height;t++){if((l[t*4]??0)<128)continue;let n=t*4,r=u[n]??0,i=u[n+1]??0,a=u[n+2]??0;if((u[n+3]??0)<8||c5(r,i,a))continue;let[,o,s]=o5(r,i,a),c=Math.max(.04,Math.min(.92,s*e.lScale+e.lAdd)),d=Math.max(.12,Math.min(.85,e.s*(.55+o*.7))),[f,p,m]=s5(e.h,d,c);u[n]=f,u[n+1]=p,u[n+2]=m}}if(n.eyeColor!==`brown`){let e=t5[n.eyeColor],t=r===`body`?Tx[n.hair]:Ex[n.hair],i=r===`body`?13:9;for(let[n,r]of t)for(let t=r-i;t<=r+i;t++)for(let a=n-i;a<=n+i;a++){if(a<0||t<0||a>=o.width||t>=o.height||(a-n)**2+(t-r)**2>i*i)continue;let s=(t*o.width+a)*4,c=u[s]??0,l=u[s+1]??0,d=u[s+2]??0;if((u[s+3]??0)<20||!l5(c,l,d))continue;let[,,f]=o5(c,l,d),p=Math.max(.16,Math.min(.58,f*1.05)),[m,h,g]=s5(e.h,e.s,p);u[s]=m,u[s+1]=h,u[s+2]=g}}return s.putImageData(c,0,0),o.toDataURL(`image/webp`,.92)})();return r5.set(i,o),o}async function d5(e,t){let n=String(++i5);e.dataset.tint=n;let r=[...e.querySelectorAll(`img.emi-art[data-src], img.choice-img[data-src]`)];await Promise.all(r.map(async r=>{let i=r.dataset.src,a=r.dataset.hair,o=r.dataset.look===`preview`?`preview`:`body`;if(!i||!a)return;let s=r.dataset.outfit,c=await u5(i,yx(o===`preview`?`mask-hair-${a}`:`mask-emi-${a}-${s??t.outfit}`),{...t,hair:a},o);e.dataset.tint===n&&(r.src=c)}))}var f5={buns:`Koczki`,braid:`Warkocz`,waves:`Fale`},p5={peach:`Brzoskwinia`,mint:`Mięta`,lilac:`Lawenda`,honey:`Miód`},m5={panda:`Panda`,kitten:`Kotek`,pony:`Kucyk`},h5={chestnut:`Kasztan`,blonde:`Blond`,auburn:`Rudy`,espresso:`Czerń`},g5={brown:`Brązowe`,blue:`Niebieskie`,green:`Zielone`,hazel:`Bursztynowe`},_5={chestnut:`#7a4324`,blonde:`#e2c06a`,auburn:`#c45a28`,espresso:`#2c211c`},v5={brown:`#6b3d22`,blue:`#4f93d6`,green:`#3f9a62`,hazel:`#c08a3a`};function y5(e,t,n){e.innerHTML=`${Cx(t,n)}<span class="pal">${xx(t.companion)}</span>`,d5(e,t)}function b5(e,t,n,r,i,a){let o=document.querySelector(`#hair-row`),s=document.querySelector(`#hair-color-row`),c=document.querySelector(`#eye-color-row`),l=document.querySelector(`#outfit-row`),u=document.querySelector(`#friend-row`);o.replaceChildren(...E6.map(n=>{let r=document.createElement(`button`);return r.className=`choice-tile`,r.dataset.hair=n,r.setAttribute(`aria-label`,f5[n]),r.setAttribute(`aria-pressed`,String(e.hair===n)),r.innerHTML=`<span class="choice-art">${bx(`hair-${n}`,`choice-img`,` data-look="preview" data-hair="${n}" data-src="${yx(`hair-${n}`)}"`)}</span>`,r.addEventListener(`click`,()=>t(n)),r})),d5(o,e),s.replaceChildren(...eb.map(t=>{let r=document.createElement(`button`);return r.className=`swatch`,r.dataset.hairColor=t,r.style.setProperty(`--swatch`,_5[t]),r.setAttribute(`aria-label`,h5[t]),r.setAttribute(`aria-pressed`,String(e.hairColor===t)),r.innerHTML=`<span class="swatch-dot"></span>`,r.addEventListener(`click`,()=>n(t)),r})),c.replaceChildren(...tb.map(t=>{let n=document.createElement(`button`);return n.className=`swatch`,n.dataset.eyeColor=t,n.style.setProperty(`--swatch`,v5[t]),n.setAttribute(`aria-label`,g5[t]),n.setAttribute(`aria-pressed`,String(e.eyeColor===t)),n.innerHTML=`<span class="swatch-dot"></span>`,n.addEventListener(`click`,()=>r(t)),n})),l.replaceChildren(...nb.map(t=>{let n=document.createElement(`button`);return n.className=`choice-tile`,n.dataset.outfit=t,n.setAttribute(`aria-label`,p5[t]),n.setAttribute(`aria-pressed`,String(e.outfit===t)),n.innerHTML=`<span class="choice-art">${function(e){return bx(`outfit-${e}`,`choice-img`)}(t)}</span>`,n.addEventListener(`click`,()=>i(t)),n})),u.replaceChildren(...rb.map(t=>{let n=document.createElement(`button`);return n.className=`choice-tile`,n.dataset.companion=t,n.setAttribute(`aria-label`,m5[t]),n.setAttribute(`aria-pressed`,String(e.companion===t)),n.innerHTML=`<span class="choice-art">${xx(t)}</span>`,n.addEventListener(`click`,()=>a(t)),n}))}function x5(e,t){let n=document.querySelector(`#keep-row`);e.keepsakes.length?n.replaceChildren(...ab.filter(t=>e.keepsakes.includes(t)).map(n=>{let r=document.createElement(`button`);return r.className=`keep-tile`,r.dataset.keep=n,r.setAttribute(`aria-label`,mb[n].name),r.setAttribute(`aria-pressed`,String(e.wearing.includes(n))),r.innerHTML=`<span class="keep-art">${wx(n)}</span>`,r.addEventListener(`click`,()=>t(n)),r})):n.innerHTML=`<p>Pamiątki pojawią się, gdy ukończysz trzy różne zamówienia albo trzy parowary piętrowe.</p>`}function S5(e,t,n=fb){y5(e,t?.character??n,t?.wearing??[])}function C5(e,t,n){document.querySelector(`#save-slots`).replaceChildren(...l8.map(r=>{let i=e.slots[r],a=_8(e,r),o=document.createElement(`article`);o.className=`save-card`,o.dataset.slot=String(r),o.dataset.occupied=String(a);let s=document.createElement(`button`);if(s.className=`save-open`,s.dataset.slotOpen=String(r),!a||!i)s.setAttribute(`aria-label`,`${h8(r)}: Nowa przygoda`),s.innerHTML=`
          <span class="save-slot-name">${h8(r)}</span>
          <span class="save-empty-art" aria-hidden="true"><span class="save-empty-plus">+</span></span>
          <span class="save-copy">
            <strong>Nowa przygoda</strong>
            <span class="save-meta">Wolne miejsce na nową historię</span>
          </span>
        `;else{let e=i.character??fb;s.setAttribute(`aria-label`,`${h8(r)}: ${mx(i)}`),s.innerHTML=`
          <span class="save-slot-name">${h8(r)}</span>
          <span class="save-preview" data-preview="${r}"></span>
          <span class="save-copy">
            <strong>${i.character?`Twoja przygoda`:`Dokończ wygląd`}</strong>
            <span class="save-meta">${mx(i)}</span>
            <span class="save-when">${hx(i.lastPlayed)}</span>
          </span>
        `;let t=s.querySelector(`.save-preview`);t&&y5(t,e,i.wearing)}if(s.addEventListener(`click`,()=>t(r)),o.append(s),a){let e=document.createElement(`button`);e.className=`save-erase`,e.dataset.slotErase=String(r),e.setAttribute(`aria-label`,`Usuń ${h8(r)}`),e.textContent=`Usuń`,e.addEventListener(`click`,e=>{e.stopPropagation(),n(r)}),o.append(e)}return o}))}var $=e=>document.querySelector(e),w5=function(e=void 0,t=new Date){let n=f8(e);if(!n)return p8();try{let e=E8(n.getItem(c8));if(e)return e;let r=tx(n,t);return ax(r,n),r}catch{return p8()}}(),T5=ox(w5),E5=T5.character??fb,e7=null,t7=`title`,n7=null,r7=0,i7=2e3;function a7(){w5=sx(w5,T5)}var o7=null;function s7(e){for(let t of[`#atelier-speech`,`#festival-speech`,`#gift-speech`]){let n=document.querySelector(t);n&&(n.textContent=e)}let t=document.querySelector(`#land-note-copy`);t&&!$(`#land-note`).hidden&&(t.textContent=e)}function c7(e,t){s7(e),x({caption:e,recording:t})}function l7(e){c7(e.caption,e.recording)}(function(e){u=e})(e=>{o7=e,t7!==`kitchen`&&s7(e.caption)});function u7(){$(`#title`).hidden=!0,$(`#saves`).hidden=!0,$(`#save-guard`).hidden=!0,$(`#atelier`).hidden=!0,$(`#festival`).hidden=!0,$(`#wardrobe`).hidden=!0,$(`#gift`).hidden=!0,$(`#land-note`).hidden=!0}function d7(){let e=function(e){let t=fx(e);return t!==null&&e.slots[t]?.character?t:l8.find(t=>!!e.slots[t]?.character)??t}(w5),t=e===null?null:w5.slots[e],n=!!t?.character;$(`#title-hero`).dataset.empty=String(!n),n&&t?S5($(`#title-cast`),t):$(`#title-cast`).replaceChildren();let r=v8(w5);$(`#title-continue`).hidden=!r,$(`#title-new`).hidden=!1,$(`#title-new`).classList.toggle(`secondary`,r),$(`#title-saves`).hidden=!1,$(`#title-copy`).textContent=r?`Twoja przygoda czeka. Możesz kontynuować albo wybrać zapis.`:`Wyspy czekają w słońcu. Zacznij nową przygodę.`}function f7(e=!1){t7=`title`,u7(),$(`#title`).hidden=!1,document.body.className=`title`,d7();let t=A(v8(w5));o7=t,e&&l7(t)}function p7(){t7=`saves`,u7(),$(`#saves`).hidden=!1,document.body.className=`saves`,$(`#saves-copy`).textContent=y8(w5)===null?`Wszystkie zapisy są zajęte. Wybierz przygodę albo poproś dorosłego, jeśli trzeba zwolnić miejsce.`:`Wybierz przygodę albo wolne miejsce. Żaden zapis nie zniknie sam.`,C5(w5,m7,v7)}function m7(e){if(w5.slots[e])w5=lx(w5,e),T5=w8(w5.slots[e]),E5=T5.character??fb,e7=null,T5.character?C7(!0):(b7(),l7(w.intro));else{let t=ux(w5,e);if(!t){p7();return}w5=t,T5=Tb(),E5=fb,e7=null,b7(),l7(w.intro)}}function h7(){let e=y8(w5);e===null?p7():m7(e)}function g7(){window.clearTimeout(r7),r7=0,$(`#erase-hold`).classList.remove(`holding`)}function _7(){g7(),n7=null,$(`#save-guard`).hidden=!0}function v7(e){let t=w5.slots[e];t&&(n7=e,g7(),$(`#save-guard`).hidden=!1,$(`#guard-step-ask`).hidden=!1,$(`#guard-step-hold`).hidden=!0,$(`#guard-title`).textContent=`Zostawić ten zapis?`,$(`#guard-copy`).textContent=function(e,t){let n=t.character?`postać, przyjaciel, pamiątki i ukończone zamówienia`:`cały postęp tej przygody`;return`Usunąć ${h8(e)}? ${t.character?`Znikną`:`Zniknie`} ${n}. Tego nie da się cofnąć.`}(e,w8(t)))}function y7(){let e=T5.character??fb;y5($(`#island-emi`),e,T5.wearing),y5($(`#wardrobe-hero`),e,T5.wearing),x5(T5,e=>{T5=i8(T5,e),a7(),y7(),c7(mb[e].caption,`wear.mp3`)});let t=o8(T5);$(`#festival`).dataset.awake=String(t),$(`#island-art`).classList.toggle(`alive`,t>0),$(`#island-art-wardrobe`).classList.toggle(`alive`,t>0)}function b7(){t7=`atelier`,u7(),$(`#atelier`).hidden=!1,document.body.className=`atelier`,b5(E5,e=>{E5={...E5,hair:e},b7(),l7(w.hair)},e=>{E5={...E5,hairColor:e},b7(),l7(w.hairColor)},e=>{E5={...E5,eyeColor:e},b7(),l7(w.eyeColor)},e=>{E5={...E5,outfit:e},b7(),l7(w.outfit)},e=>{E5={...E5,companion:e},b7(),l7(w.friend)}),y5($(`#atelier-hero`),E5,T5.wearing)}function x7(){let e=window.innerWidth/window.innerHeight;return e<.9||window.innerWidth<=760&&window.innerHeight>window.innerWidth?{srcW:720,srcH:1280,x:360,y:1196,tall:!0}:e<=1.25?{srcW:1200,srcH:1200,x:600,y:838,tall:!1}:{srcW:1280,srcH:720,x:640,y:572,tall:!1}}function S7(){let e=$(`#island-emi`),t=window.innerWidth,n=window.innerHeight,r=x7(),i,a,o;r.tall?(i=n/r.srcH,a=(t-r.srcW*i)/2,o=n-r.srcH*i):(i=Math.max(t/r.srcW,n/r.srcH),a=(t-r.srcW*i)/2,o=(n-r.srcH*i)/2);let s=a+r.x*i,c=o+r.y*i;e.style.left=`${s}px`,e.style.top=`${c}px`,e.style.bottom=`auto`}function C7(e=!1){t7=`island`,u7(),$(`#festival`).hidden=!1,document.body.className=`island`,y7(),S7();let t=k(o8(T5)>0);$(`#festival-speech`).textContent=t.caption,o7=t,e&&l7(t)}function w7(){t7=`wardrobe`,u7(),$(`#wardrobe`).hidden=!1,document.body.className=`wardrobe`,y7(),S7()}function T7(e){t7=`gift`,u7(),$(`#gift`).hidden=!1,document.body.className=`gift`,function(e){let t=document.querySelector(`#gift-keep`);t.innerHTML=e.map(e=>`<figure class="gift-keep-card"><span class="keep-art gift-keep-art">${wx(e)}</span><figcaption>${mb[e].name}</figcaption></figure>`).join(``)}(e);let t=e.includes(`steamer`)&&e.length===1;$(`#gift-title`).textContent=t?hb.celebration:gb.celebration,$(`#gift-copy`).textContent=t?hb.celebrationDetail:gb.celebrationDetail,$(`#gift-speech`).textContent=$(`#gift-title`).textContent,c7(t?hb.celebrationDetail:gb.celebration,t?`giftsteamer.mp3`:`end.mp3`)}var E7=!1;function e9(){return E7=(o=!o,i.gain.value=+!o,o&&S(),o),function(e){for(let t of document.querySelectorAll(`[data-mute]`))t.setAttribute(`aria-pressed`,String(e)),t.title=e?`Włącz dźwięk`:`Wycisz`,t.setAttribute(`aria-label`,t.title)}(E7),E7}function t9(){let e=$(`#restaurant`);if(!window.WebGL2RenderingContext){$(`#fallback`).hidden=!1;return}S(),t7=`kitchen`,u7(),document.body.className=`restaurant`,e.hidden=!1;let t=T6(e,{...T5.character??fb,wearing:T5.wearing},T5.restaurant.balance,{progress:T5.restaurant,updateProgress(e){return T5={...T5,restaurant:e},a7(),ix()},hasServed:T5.restaurant.progression.length>0||(T5.restaurant.completedRounds?.length??0)>0,experience:T5.restaurant.experience,hasTriedPair:T5.restaurant.progression.some(e=>e.startsWith(`restaurant-duo-`)),muted:E7,mute:e9,sale(e,t){let n=r8(T5,e,t);return T5=n.save,n.gifts.length&&(e7=n.gifts),a7(),ix()},exit(){S(),t.dispose(),e.replaceChildren(),e.hidden=!0,e7?.length?T7(e7):C7(!0)}})}function n9(){S(),t7=`dreambound`,u7(),document.body.className=`dreambound`;let e=$(`#dreambound`);e.hidden=!1;let t=w5.activeSlot??w5.lastPlayedSlot,n=wr(e,t===null?null:w5.slots[t]?.dreambound??null,t===null?null:w5.slots[t]?.dreamboundDeck??null,t===null?null:w5.slots[t]?.dreamboundCampaign??null,e=>{let t=w5;return(w5=vx(w5,T5,e))!==t},e=>{let t=w5;return(w5=_x(w5,T5,e))!==t},e=>{let t=w5;if((w5=gx(w5,T5,e))===t)return null;let n=w5.activeSlot??w5.lastPlayedSlot;return n===null?null:w5.slots[n]?.dreamboundCampaign??null},()=>{n(),e.hidden=!0,location.hash===`#dreambound`&&history.replaceState(null,``,location.pathname+location.search),T5.character?C7():f7()})}{let e=[`bunny`,`bird`,`hedgehog`];document.querySelectorAll(`.guest`).forEach((t,n)=>{let r=e[n];r&&(t.innerHTML=r===`bunny`?`<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="108" rx="26" ry="8" fill="#6a3a2840"/><ellipse cx="44" cy="34" rx="10" ry="24" fill="#fff6ea" stroke="#c9844a" stroke-width="3"/><ellipse cx="76" cy="34" rx="10" ry="24" fill="#fff6ea" stroke="#c9844a" stroke-width="3"/><circle cx="60" cy="70" r="30" fill="#fffaf2" stroke="#c9844a" stroke-width="3"/><circle cx="50" cy="68" r="4" fill="#3a2420"/><circle cx="70" cy="68" r="4" fill="#3a2420"/><ellipse cx="60" cy="80" rx="6" ry="4" fill="#f2b3c0"/></svg>`:r===`bird`?`<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="108" rx="22" ry="7" fill="#6a3a2840"/><ellipse cx="62" cy="68" rx="28" ry="22" fill="#f0c36a" stroke="#c9844a" stroke-width="3"/><circle cx="78" cy="56" r="14" fill="#ffe7b0" stroke="#c9844a" stroke-width="3"/><circle cx="82" cy="54" r="3" fill="#3a2420"/><path d="M90 58 l12 4 -12 4z" fill="#e38aa0"/><path d="M40 70 q-16 4 -18 16" fill="#f0a15a"/></svg>`:`<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="108" rx="28" ry="8" fill="#6a3a2840"/><ellipse cx="62" cy="72" rx="32" ry="24" fill="#c9844a" stroke="#8a4d32" stroke-width="3"/><path d="M34 70 l-8 -16 14 8 6 -18 10 16 10 -18 8 16 12 -10 -4 18" fill="#8a4d32"/><circle cx="78" cy="70" r="4" fill="#3a2420"/><ellipse cx="86" cy="78" rx="5" ry="4" fill="#f2b3c0"/></svg>`)})}for(let e=0;e<18;e++){let t=document.createElement(`i`);t.style.cssText=`left:${e*17.3%100}%;top:${e*11.7%62}%;animation-delay:${-e*.28}s;`,$(`#title-sparkles`).append(t);let n=document.createElement(`i`);n.style.cssText=`left:${e*13.9%100}%;animation-delay:${-e*.7}s;animation-duration:${9+e%5}s;`,$(`#title-petals`).append(n)}location.hash===`#dreambound`?n9():f7(),window.addEventListener(`resize`,()=>{(t7===`island`||t7===`wardrobe`)&&S7()}),document.addEventListener(`contextmenu`,e=>e.preventDefault()),document.addEventListener(`pointerdown`,e=>{e.isPrimary&&e.button===0&&C()&&(t7===`atelier`?l7(w.intro):t7===`island`?l7(k(o8(T5)>0)):(t7===`title`||t7===`saves`)&&l7(A(v8(w5))))});function r9(e,t){e.addEventListener(`click`,()=>{C(),t()})}for(let e of document.querySelectorAll(`[data-mute]`))r9(e,e9);r9($(`#title-continue`),()=>function(){let e=fx(w5);e===null?h7():m7(e)}()),r9($(`#title-new`),()=>h7()),r9($(`#title-saves`),()=>p7()),r9($(`#saves-back`),()=>f7()),r9($(`#erase-keep`),()=>_7()),r9($(`#erase-keep-hold`),()=>_7()),r9($(`#erase-next`),()=>(n7!==null&&($(`#guard-step-ask`).hidden=!0,$(`#guard-step-hold`).hidden=!1,$(`#guard-title`).textContent=`Na pewno usunąć?`,$(`#guard-copy`).textContent=`Przytrzymaj przycisk przez chwilę, żeby usunąć ten zapis. Jeśli puścisz wcześniej, zapis zostanie.`),void 0)),r9($(`#title-return`),()=>{a7(),f7(!0)}),$(`#erase-hold`).addEventListener(`pointerdown`,e=>{e.isPrimary&&e.button===0&&(e.preventDefault(),C(),n7!==null&&(g7(),$(`#erase-hold`).classList.add(`holding`),r7=window.setTimeout(()=>(n7!==null&&(w5=dx(w5,n7),T5=ox(w5),E5=T5.character??fb,_7(),p7()),void 0),i7)))});for(let e of[`pointerup`,`pointercancel`,`pointerleave`])$(`#erase-hold`).addEventListener(e,g7);r9($(`#atelier-done`),()=>{T5=function(e,t){return{...e,character:t}}(T5,E5),a7(),C7(!0)}),r9($(`#atelier-speech`),()=>l7(o7??w.intro)),r9($(`#festival-speech`),()=>l7(o7??k(o8(T5)>0))),r9($(`#dreambound-open`),n9),r9($(`#land-kitchen`),()=>{t9()});function i9(e,t){$(`#land-note`).hidden=!1,$(`#land-note-copy`).textContent=e,c7(e,t)}r9($(`#land-stage`),()=>i9(`Scena Iskier jeszcze odpoczywa.`,`stageland.mp3`)),r9($(`#land-lab`),()=>i9(`Pracownia Eliksirów jeszcze odpoczywa.`,`lablan.mp3`)),r9($(`#land-meadow`),()=>i9(`Mapa Polany i Lotów jeszcze odpoczywa.`,`meadowland.mp3`)),r9($(`#land-note-close`),()=>{$(`#land-note`).hidden=!0}),r9($(`#island-emi`),()=>{E5=T5.character??fb,b7(),l7(w.intro)}),r9($(`#wardrobe-open`),()=>{w7(),c7(`Tu możesz zmienić wygląd i założyć pamiątki.`,`wardrobe.mp3`)}),r9($(`#wardrobe-close`),()=>C7(!0)),r9($(`#wardrobe-look`),()=>{E5=T5.character??fb,b7()}),r9($(`#gift-speech`),()=>{e7?.length&&c7(gb.celebration,`end.mp3`)});function a9(e){e7=null,e===`wardrobe`?(w7(),c7(`Tu możesz zmienić wygląd i założyć pamiątki.`,`wardrobe.mp3`)):C7(!0)}r9($(`#gift-wear`),()=>{e7?.length&&(T5=a8(T5,e7),a7()),a9(`island`)}),r9($(`#gift-wardrobe`),()=>{e7?.length&&(T5=a8(T5,e7),a7()),a9(`wardrobe`)}),r9($(`#gift-later`),()=>a9(`island`)),`serviceWorker`in navigator&&navigator.serviceWorker.register(`/emi-math/sw.js`).catch(()=>console.warn(`Gra działa tylko online.`));