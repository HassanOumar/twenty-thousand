// ───────── hands: keyboard, mouse, gamepad and touch. What was used last decides which signs are shown.
// hands.dir()            where the hero shall run on the ground: [x, z], length 0 to 1       hands.sign('dash')   the sign of a key as HTML
// hands.blow(true / false) the key of the brush goes down or up: it strikes as long as it is held
// hands.rumble(a, b, ms) a small shake of the gamepad (0 to 1: the low motor, the high motor)
const KEYS = {
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  dash: ['Space', 'ShiftLeft'],
  strike: ['KeyJ', 'KeyF'], // and the left mouse button
  choose: ['KeyE'], // opens the choice that waits at the end of the fuse; a click on its bubble does the same
  pause: ['Escape'], // P keeps the moment as a picture (pages/moment.js)
};
const hands = (() => {
  let last = hasScreen && matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys', // a phone has no keys to press: right from the title
    pad = null,
    stick = [0, 0],
    was = [],
    held = null,
    heldT = 0,
    blowOn = false, // the key of the brush is held
    blowT = -1e9; // when it was pressed: a short press counts a moment longer, so that none is lost while the last blow still runs
  // Up is always up in the picture, also when the view has turned (look/turn.js). But as long as the hand does not move, nothing changes: whoever runs
  // straight on goes on straight, and only when he steers does his hand catch up with the view, by as much as it moves.
  let heldYaw = 0, // the view that the hand steers by
    lastWay = null;
  const steer = (x, z) => {
    if (!x && !z) {
      lastWay = null;
      heldYaw = turn.yaw;
      return [0, 0];
    }
    const a = atan2(x, z);
    if (lastWay !== null) {
      const moved = abs(((a - lastWay + PI * 5) % TAU) - PI);
      heldYaw += clamp(turn.yaw - heldYaw, -moved, moved);
    } else heldYaw = turn.yaw;
    lastWay = a;
    turned(x, z, heldYaw);
    return [turned.x, turned.z];
  };
  const thumb = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
  const keysOf = (a) => opt('keys')?.[a] || KEYS[a];
  const down = (a) => keysOf(a).some((c) => keys[c]);
  const nameOf = (c) =>
    ({
      Space: 'Space',
      ShiftLeft: 'Shift',
      ShiftRight: 'Shift',
      ArrowUp: '↑',
      ArrowDown: '↓',
      ArrowLeft: '←',
      ArrowRight: '→',
      Escape: 'Esc',
      Enter: 'Enter',
      ControlLeft: 'Ctrl',
      ControlRight: 'Ctrl',
      AltLeft: 'Alt',
      Tab: 'Tab',
      Backspace: 'Back',
    })[c] || c.replace(/^(Key|Digit|Numpad)/, '');
  const use = (w) => {
    if (last === w) return;
    last = w;
    if (hasScreen) document.body.dataset.hands = w;
    emit('hands', w);
  };
  if (hasScreen) document.body.dataset.hands = last;
  const PAD = { ok: 'A', dash: 'A', strike: 'X', choose: 'LB', back: 'B', pause: '≡', card1: '1', card2: '2', card3: '3', left: '←', right: '→', up: '↑', down: '↓' };
  const me = {
    get last() {
      return last;
    },
    // how far the picture was turned when the hand steered last: what it holds now goes this way
    get yaw() {
      return heldYaw;
    },
    get thumb() {
      return thumb;
    },
    use,
    keysOf,
    nameOf,
    dir() {
      if (thumb.id !== null) return steer(thumb.dx, thumb.dy);
      let x = (down('right') ? 1 : 0) - (down('left') ? 1 : 0),
        z = (down('down') ? 1 : 0) - (down('up') ? 1 : 0);
      if (!x && !z) [x, z] = stick;
      return steer(x, z);
    },
    blow(on) {
      if (on) blowT = performance.now();
      blowOn = on;
    },
    // asked in every step of a night
    strikes() {
      if (typeof strike !== 'function' || (!blowOn && performance.now() - blowT > 180)) return;
      if (strike()) blowT = -1e9;
    },
    isDash: (code) => keysOf('dash').includes(code),
    sign(a) {
      if (/^card/.test(a)) return /pad|touch/.test(last) ? '' : `<kbd>${a.slice(4)}</kbd>`; // only the keyboard has numbers
      if (last === 'pad') return `<kbd class="pad">${PAD[a] || a}</kbd>`;
      if (a === 'strike' && last === 'mouse') return '<kbd>Click</kbd>';
      if (last === 'touch') return a === 'ok' || a === 'back' ? '' : `<kbd class="pad">${a}</kbd>`;
      if (a === 'ok') return '<kbd>Enter</kbd>';
      if (a === 'back') return '<kbd>Esc</kbd>';
      return `<kbd>${nameOf(keysOf(a)[0])}</kbd>`;
    },
    rumble(low, high, ms) {
      if (!opt('rumble') || last !== 'pad' || !pad) return;
      safe(() => pad.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: low, weakMagnitude: high })?.catch?.(() => {}));
    },
    // the gamepad has no events: it is asked before every picture
    poll() {
      const list = safe(() => navigator.getGamepads()) || [];
      pad = null;
      for (const p of list) if (p && p.connected && p.buttons.length > 9 && (!pad || p.timestamp > pad.timestamp)) pad = p;
      if (!pad) {
        stick = [0, 0];
        // it was unplugged or its battery is empty: nothing stays pressed, and the night waits
        if (was.length) {
          if (was[2] || was[3] || was[7]) me.blow(false);
          was = [];
          held = null;
          if (last === 'pad' && state === 'play' && !pages.at && !pending) pause();
        }
        return;
      }
      const b = pad.buttons.map((q) => q.pressed || q.value > 0.5),
        [ax, ay] = pad.axes,
        l = hypot(ax, ay),
        dead = 0.22;
      let x = l > dead ? (ax / l) * min(1, (l - dead) / (0.92 - dead)) : 0,
        y = l > dead ? (ay / l) * min(1, (l - dead) / (0.92 - dead)) : 0;
      if (b[12] || b[13] || b[14] || b[15]) {
        x = (b[15] ? 1 : 0) - (b[14] ? 1 : 0);
        y = (b[13] ? 1 : 0) - (b[12] ? 1 : 0);
      }
      if (l > 0.4 || b.some(Boolean)) use('pad');
      stick = [x, y];
      const hit = (k) => b[k] && !was[k];
      // in the pages the stick works like keys that repeat
      const way = hypot(x, y) < 0.55 ? null : abs(x) > abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up',
        t = performance.now();
      let step = null;
      if (way !== held) {
        held = way;
        heldT = t + 380;
        step = way;
      } else if (way && t > heldT) {
        heldT = t + 130;
        step = way;
      }
      const face = [0, 1, 2, 3, 5, 7, 9].some(hit); // A, B and the shoulder dash; X, Y and the trigger strike
      if (!b[2] && !b[3] && !b[7] && (was[2] || was[3] || was[7])) me.blow(false);
      if (pages.at) {
        if (step) pages.act(step);
        if (hit(0)) pages.act('ok');
        else if (hit(1)) pages.act('back');
        else if (hit(9)) pages.act('start');
        else if (hit(4)) pages.act('prev');
        else if (hit(5)) pages.act('next');
      } else if (pending) {
        if (step === 'left' || step === 'right') pickMove(step === 'left' ? -1 : 1);
        if (hit(0)) choose(optSel < 0 ? opts.findIndex((k) => k) : optSel);
      } else if (stage.on && stage.paged >= 0) {
        if (hit(1) || hit(9)) stage.leave();
        else if (face) stage.press(true);
        else if (last === 'pad' && !b.some(Boolean)) stage.press(false);
      } else if (hit(9) && state === 'play') pause();
      else if (hit(4)) yardOn ? yard.next() : askChoice();
      else if (face && !press()) {
        if (hit(0) || hit(1) || hit(5)) dash();
        else if (hit(2) || hit(3) || hit(7)) me.blow(true);
      }
      if (step) events.moved = 1;
      was = b;
    },
  };
  return me;
})();
on('ringblast', (b) => b.kills > 40 && hands.rumble(min(0.6, b.kills / 2500), min(0.4, b.kills / 900), 90 + min(160, b.kills / 12)));
on('fall', () => hands.rumble(0.6, 0.2, 260));
on('step', () => state === 'play' && !pending && hands.strikes(), -96);
on('struck', (s) => s.hits && hands.rumble(s.heavy ? 0.5 : 0.22, 0.3, s.heavy ? 130 : 60));

// ── what a press means when nobody fights: start, go on, skip a show
const everPlayed = () => save.get('sum.nights', 0) > 0;
function press() {
  // a scene of the tale is on: any key goes past it
  if (typeof stage !== 'undefined' && stage.on && !stage.soft) return (stage.skip(), true);
  if (state === 'title') everPlayed() ? pages.open('map') : begin();
  else if (endNow) endNow.skip?.();
  else return false;
  return true;
}
let was = 'play';
function pause() {
  if (yardOn) return yard.leave(); // the master's yard has no pause: one goes back to the page
  if ((state === 'play' || state === 'dead') && !pages.at) {
    was = state;
    state = 'pause';
    snd.hold(true);
    for (const k in keys) keys[k] = 0;
    mouse.down = false;
    hands.blow(false);
    pages.open('pause');
  }
}
function unpause() {
  if (state !== 'pause') return;
  state = was;
  pages.close();
  snd.hold(false);
  last = performance.now();
}

// ── keyboard
let keyWish = null; // the settings wait for a new key: keyWish(code)
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target?.tagName === 'TEXTAREA' && e.code !== 'Escape') return;
  const c = e.code;
  if (/^(Arrow|Space|Tab)/.test(c) || (c === 'Enter' && pages.at)) e.preventDefault();
  if (/^F\d/.test(c)) return;
  hands.use('keys');
  if (keyWish) {
    if (!e.repeat) keyWish(c);
    return;
  }
  if (pages.at) {
    const way = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
      KeyA: 'left',
      KeyD: 'right',
      KeyW: 'up',
      KeyS: 'down',
      Tab: e.shiftKey ? 'prev' : 'next',
    }[c];
    if (way) pages.act(way);
    else if (e.repeat) return;
    else if (c === 'Escape' || c === 'Backspace') pages.act('back');
    else if (c === 'Enter' || c === 'Space' || c === 'NumpadEnter') pages.act('ok');
    else if (!pages.act(c) || c === 'KeyM') c === 'KeyM' && snd.mute();
    return;
  }
  if (e.repeat) return;
  keys[c] = 1;
  if (c === 'KeyM') {
    snd.mute();
    return;
  }
  if (pending) {
    const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(c);
    if (i >= 0) choose(i % 4, true);
    else if (/^(ArrowLeft|KeyA)$/.test(c)) pickMove(-1);
    else if (/^(ArrowRight|KeyD)$/.test(c)) pickMove(1);
    else if ((c === 'Enter' || c === 'Space') && optSel >= 0) choose(optSel);
    return;
  }
  if (hands.keysOf('pause').includes(c) && state === 'play') {
    pause();
    return;
  }
  if (yardOn && /^(Digit|Numpad)[1-4]$/.test(c)) return yard.step(+c.slice(-1));
  if (/^(Shift|Control|Alt|Meta|Caps|OS)/.test(c) && state !== 'play') return;
  if (c === 'KeyB' && state === 'title' && everPlayed()) return pages.open('badges', { from: 'title' });
  if (press()) return;
  if (['up', 'down', 'left', 'right'].some((a) => hands.keysOf(a).includes(c))) events.moved = 1;
  if (['up', 'down', 'left', 'right', 'dash', 'strike'].some((a) => hands.keysOf(a).includes(c))) meeting.go();
  if (hands.keysOf('choose').includes(c)) askChoice();
  if (hands.isDash(c)) dash();
  else if (hands.keysOf('strike').includes(c)) hands.blow(true);
});
addEventListener('keyup', (e) => {
  keys[e.code] = 0;
  if (hands.keysOf('strike').includes(e.code)) hands.blow(false);
});

let ranT = -1e9; // when one ran with the keys last
on('step', () => ['up', 'down', 'left', 'right'].some((a) => hands.keysOf(a).some((c) => keys[c])) && (ranT = performance.now()), 90);

// ── mouse. A finger also sends mouse events after a tap: those are left out by using pointer events only
const onPage = (e) => !!e.target?.closest?.('#scroll.open, #pick:not(.hide)');
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  if (abs(e.movementX) + abs(e.movementY) > 2) hands.use('mouse');
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') return;
  hands.use('mouse');
  mouse.t = performance.now();
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (pending || pages.at || onPage(e) || e.target.closest?.('#ask')) return;
  if (press()) return;
  if (e.button) return dash();
  // whoever runs with the keys strikes with the mouse. With the mouse alone one runs while the button is held, and a short click strikes
  const [x, z] = hands.dir();
  if (x || z || performance.now() - ranT < 4000) hands.blow(true);
  else {
    mouse.down = true;
    events.moved = 1;
  }
});
addEventListener('pointerup', (e) => {
  if (e.pointerType === 'touch' || e.button) return;
  if (mouse.down && performance.now() - mouse.t < 200) hands.blow(true);
  mouse.down = false;
  hands.blow(false);
});
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => {
  for (const k in keys) keys[k] = 0;
  mouse.down = false;
  hands.blow(false);
});
addEventListener(
  'wheel',
  (e) => {
    if (pages.at) pages.act(e.deltaY > 0 ? 'wheeldown' : 'wheelup');
    else zoom = clamp(zoom * (e.deltaY > 0 ? 1.07 : 0.935), 0.65, 1.25);
  },
  { passive: true },
);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !yardOn) pause();
});

// ── touch: the left thumb steers wherever it touches, a finger on the right strikes as long as it lies there, the small seal at the corner dashes
if (hasScreen) {
  const t = hands.thumb,
    pad = $('#touch'),
    onDash = (q) => hypot(q.clientX - (innerWidth - 62), q.clientY - (innerHeight - 74)) < 52;
  let blow = null; // the finger that strikes
  const c = $('#tdash'),
    d = paper.dpr();
  c.width = c.height = 84 * d;
  const g = c.getContext('2d');
  g.scale(d, d);
  g.fillStyle = '#efe3c8d0';
  g.beginPath();
  g.arc(42, 42, 36, 0, 7);
  g.fill();
  brush.stroke(g, Array.from({ length: 20 }, (_, k) => [42 + cos(k / 3) * 36, 42 + sin(k / 3) * 36, 5 - k * 0.12]), { col: '#d9992b', dry: 0.3, seed: 3 });
  for (const [y, l] of [[30, 20], [42, 32], [54, 20]]) brush.stroke(g, [[42 + l / 2 + 4, y, 7], [42, y, 5], [42 - l / 2 - 4, y, 1.5]], { seed: y, dry: 0.3 }); // prettier-ignore
  const end = (e) => {
    for (const q of e.changedTouches)
      if (q.identifier === t.id) {
        t.id = null;
        t.dx = t.dy = 0;
        pad.innerHTML = '';
      } else if (q.identifier === blow) {
        blow = null;
        hands.blow(false);
      }
  };
  addEventListener(
    'touchstart',
    (e) => {
      hands.use('touch');
      if (pages.at || pending) return;
      if (e.target.closest('#ask')) return;
      if (e.cancelable && !e.target.closest('button')) e.preventDefault();
      for (const q of e.changedTouches) {
        if (press()) return;
        if (q.clientX > innerWidth - 60 && q.clientY < 60) return pause();
        if (q.clientX < innerWidth * 0.55 && t.id === null) {
          Object.assign(t, { id: q.identifier, x: q.clientX, y: q.clientY, dx: 0, dy: 0 });
          pad.innerHTML = `<i style="left:${t.x}px;top:${t.y}px"></i><b style="left:${t.x}px;top:${t.y}px"></b>`;
        } else if (onDash(q)) dash();
        else {
          blow = q.identifier;
          hands.blow(true);
        }
      }
    },
    { passive: false },
  );
  addEventListener(
    'touchmove',
    (e) => {
      if (pages.at || pending) return;
      if (e.cancelable) e.preventDefault();
      for (const q of e.changedTouches)
        if (q.identifier === t.id) {
          const x = q.clientX - t.x,
            y = q.clientY - t.y,
            l = hypot(x, y),
            m = 46;
          // the thumb wanders: the middle follows it
          if (l > m) {
            t.x += (x / l) * (l - m);
            t.y += (y / l) * (l - m);
          }
          const k = l < 7 ? 0 : min(1, l / 34);
          t.dx = l ? (x / l) * k : 0;
          t.dy = l ? (y / l) * k : 0;
          if (k) events.moved = 1;
          const [i, b] = pad.children;
          if (i) {
            i.style.cssText = `left:${t.x}px;top:${t.y}px`;
            b.style.cssText = `left:${q.clientX}px;top:${q.clientY}px`;
          }
        }
    },
    { passive: false },
  );
  addEventListener('touchend', end);
  addEventListener('touchcancel', end);
}
