// Does every setting do what it says?   node tools/look.mjs dist/twenty-thousand.html tools/settings.mjs 1920x945 --max=80   [ONLY=sound,camera,…]
// Each one is switched by a click on the page of the settings, in the pause of a running night, and then measured in the night itself.
const { ONLY = '' } = process.env;
export default async ({ page, say, nap, ev }) => {
  let bad = 0;
  const check = async (name, f) => {
    if (ONLY && !ONLY.split(',').includes(name)) return;
    const [ok, text] = await f().catch((e) => [false, String(e.message || e).slice(0, 200)]);
    if (!ok) bad++;
    say(ok ? 'ok   ' : 'FAULT', name + ':', text);
  };
  const inSettings = async (f) => {
    await ev(`pause();pages.open('settings',{from:'pause'});0`);
    await nap(300);
    const r = await f();
    await ev(`pages.close();unpause();0`);
    await nap(150);
    return r;
  };
  const flip = (k) => inSettings(() => ev(`pages.leaf.querySelector('[data-do="flip"][data-k="${k}"]').click();0`));
  const level = (k, v) => ev(`pages.list.settings.level(pages.leaf.querySelector('.level[data-k="${k}"]'),${v});0`);
  await nap(2500);
  await page.keyboard.press('KeyW');
  await nap(300);
  await ev(`if(state!=='play')begin();0`);
  await nap(900);
  await ev(`hero.max=hero.hp=1e6;TT.play(20);0`);
  await nap(500);
  await ev(`(()=>{
    const c=snd.ctx,ear=(...n)=>{const a=c.createAnalyser();a.fftSize=2048;for(const x of n)x.connect(a);return a},D=snd.desk;
    const E=window.EARS={effects:ear(D.fx.vol,D.fx.wetVol),music:ear(D.music.vol,D.music.wetVol),all:ear(D.out)},b=new Float32Array(2048);
    // the loudest moment of a second, with a great drum in it
    window.LOUD=()=>new Promise(ok=>{const m={};let n=0;const id=setInterval(()=>{if(n%5===0)snd.boom(6,hero.x);for(const k in E){E[k].getFloatTimeDomainData(b);let q=0;for(const x of b)q+=x*x;m[k]=max(m[k]||0,Math.sqrt(q/2048))}if(++n>=20){clearInterval(id);ok(m)}},40)});
    window.STRIKES=0;on('strike',()=>window.STRIKES++);
    return 0})()`);
  const loud = () => ev('LOUD()'),
    say3 = (m) => Object.entries(m).map(([k, v]) => k + ' ' + v.toFixed(3)).join(', '); // prettier-ignore
  await check('volumes', async () => {
    const a = await loud();
    await inSettings(() => level('sound', 0));
    await nap(300);
    const b = await loud();
    await inSettings(async () => (await level('sound', 80), await level('music', 0)));
    await nap(300);
    const c = await loud();
    const heard = await inSettings(async () => (await level('music', 60), ev('snd.ctx.state')));
    return [a.effects > 0.01 && a.music > 0.01 && b.effects < 1e-4 && b.music > 0.01 && c.music < 1e-4 && c.effects > 0.01 && heard === 'running', `as it is: ${say3(a)}; effects 0: ${say3(b)}; music 0: ${say3(c)}; in the pause: ${heard}`];
  });
  await check('sound', async () => {
    const a = await loud();
    await page.keyboard.press('KeyM');
    await nap(200);
    const b = await loud(),
      kept = await ev(`save.get('set.mute')`);
    await flip('mute');
    await nap(400);
    const c = await loud();
    return [a.all > 0.01 && b.all < 1e-3 && kept === true && c.all > 0.01, `${a.all.toFixed(3)}, off ${b.all.toFixed(4)}, on again ${c.all.toFixed(3)}, kept ${kept}`];
  });
  // a great ring lifts the camera, a giant's fall shakes and flashes
  const camera = () =>
    ev(`new Promise(ok=>{const D=[],w=[],Y=[];let n=0;shake=1.4;whiteFx=1;const f=()=>{lift=n<30?1:lift;D.push(cam.D);w.push(whiteFx);if(++n<70)requestAnimationFrame(f);else ok([Math.max(...D)-Math.min(...D),Math.max(...w.slice(6))])};f()})`);
  await check('camera', async () => {
    const a = await camera();
    await nap(1200);
    await flip('calm');
    await nap(1200);
    const b = await camera();
    await flip('calm');
    return [a[0] > 5 && b[0] < 0.5 && b[1] < 0.25 && a[1] > 0.5, `moves away by ${a[0].toFixed(1)} m, calm ${b[0].toFixed(1)} m; flash ${a[1].toFixed(2)}, calm ${b[1].toFixed(2)}`];
  });
  const sparks = () =>
    ev(`new Promise(ok=>{let n=0,k=0;const a=iPart.slot,b=iChip.slot;iPart.slot=function(){n++;return a.call(this)};iChip.slot=function(){n++;return b.call(this)};const id=setInterval(()=>{explode(hero.x+6,hero.z+k,7,60,8,'gold');if(++k>=16){clearInterval(id);delete iPart.slot;delete iChip.slot;ok(n)}},50)})`);
  await check('effects', async () => {
    const a = await sparks();
    await flip('few');
    await nap(500);
    const b = await sparks();
    await flip('few');
    return [b < a * 0.6, `${a} sparks and splinters, fewer: ${b}`];
  });
  await check('mark', async () => {
    const at = `(()=>{const r=el.mark.getBoundingClientRect(),q=onScreen(hero.x,0,hero.z);return [!el.mark.classList.contains('hide'),abs(r.left+r.width/2-q[0])]})()`,
      a = await ev(at);
    await flip('bright');
    await nap(400);
    const b = await ev(at);
    await flip('bright');
    return [!a[0] && b[0] && b[1] < 12, `shown: ${a[0]}, with it: ${b[0]}, ${b[1].toFixed(0)} px beside him`];
  });
  await check('text', async () => {
    const size = `[parseFloat(getComputedStyle(el.clock).fontSize),el.count.offsetHeight]`,
      a = await ev(size);
    await flip('large');
    await nap(500);
    const b = await ev(size);
    await flip('large');
    return [b[0] > a[0] * 1.1 && b[1] > a[1] * 1.1, `${a} px, larger ${b} px`];
  });
  await check('gamepad', async () => {
    const n = await ev(`(async()=>{let n=0;const pad={connected:true,timestamp:1e9,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:()=>(n++,Promise.resolve())}};navigator.getGamepads=()=>[pad];
      await new Promise(r=>setTimeout(r,150));hands.use('pad');hands.rumble(.5,.5,99);const a=n;setOpt('rumble',false);hands.rumble(.5,.5,99);const b=n-a;setOpt('rumble',true);navigator.getGamepads=()=>[];hands.use('keys');return [a,b]})()`);
    await ev(`if(state==='pause'){pages.close();unpause()};0`);
    return [n[0] === 1 && n[1] === 0, `shakes ${n[0]} time, switched off ${n[1]}`];
  });
  await check('colour', async () => {
    const c = await ev(`new Promise(ok=>{setOpt('pigment','rose');let c='none';on('ring',(b)=>b.soft||(c=b.pig),999);const x=hero.x,z=hero.z,p=[];for(let i=0;i<=40;i++)p.push([x+sin(i/6.5)*6,z+cos(i/6.5)*6,1,i*.94]);line.pts=p;closeRing(0,x,z+6);setTimeout(()=>{setOpt('pigment','');ok(c)},300)})`);
    return [c === 'rose', 'rose is chosen, the ring is ' + c];
  });
  await check('keys', async () => {
    const press = async (k) => {
      await ev('window.STRIKES=0');
      await page.keyboard.down(k);
      await nap(700);
      await page.keyboard.up(k);
      await nap(400);
      return ev('window.STRIKES');
    };
    const a = await press('KeyF');
    await inSettings(async () => {
      await ev(`pages.leaf.querySelector('.key[data-k="strike"]').click();0`);
      await page.keyboard.press('KeyG');
      await nap(250);
    });
    const b = [await press('KeyG'), await press('KeyF'), await ev(`hands.sign('strike')`)];
    await ev(`setOpt('keys',{});0`);
    return [a > 0 && b[0] > 0 && !b[1] && /G/.test(b[2]), `F strikes ${a} times; changed to G: G ${b[0]}, F ${b[1]}, the sign says ${b[2].replace(/<[^>]*>/g, '')}`];
  });
  await check('hints', async () => {
    const seen = (off) =>
      ev(`new Promise(ok=>{setOpt('nomeet',${off});save.set('seen',{});const got=new Set();begin();hero.max=hero.hp=1e6;const id=setInterval(()=>{for(const q of ['#shout','#help']){const e=document.querySelector(q);if(!e.classList.contains('hide')&&e.textContent.trim())got.add(e.textContent.trim())}},100);setTimeout(()=>say('They are all round you'),3500);setTimeout(()=>{clearInterval(id);ok([...got])},6500)})`);
    const a = await seen(false),
      b = await seen(true);
    await ev(`setOpt('nomeet',false);0`);
    return [a.length > 0 && !b.length, `with: ${a.join(' | ')}; without: ${b.join(' | ') || 'nothing'}`];
  });
  await check('kept', async () => {
    await ev(`setOpt('mute',true);setOpt('calm',true);save.now();0`);
    await page.reload();
    await nap(2500);
    const r = await ev(`[opt('mute'),muted,opt('calm')]`);
    return [r.every(Boolean), 'after loading the page again sound off and calm camera are still set: ' + r];
  });
  say(bad ? bad + ' FAULTS' : 'every setting does what it says');
};
