// ───────── the title: the battle lives on the open scroll, beside it the name is written
function openTitle() {
  state = 'title';
  if (!hasScreen) return;
  const e = $('#title'),
    c = $('#titleInk'),
    d = paper.dpr(),
    w = innerWidth,
    h = innerHeight;
  e.style.display = '';
  show(e, true);
  show($('#hud'), false);
  c.width = w * d;
  c.height = h * d;
  const g = c.getContext('2d', { willReadFrequently: true }), // by the processor: the graphics chip is still busy with its programs
    r = brush.rng(9);
  g.scale(d, d);
  const s = Math.round(phone.up ? min(h * 0.15, w * 0.187) : min(h * 0.215, w * 0.087));
  // empty paper on the left; the painting begins where the brush has begun
  const edge = min(w * 0.46, h * 1.05);
  if (phone.up) paperAbove(g, w, h, r, $('#name').offsetTop + s * 2.52 + 104);
  else {
    g.fillStyle = brush.PAPER;
    g.beginPath();
    g.moveTo(0, 0);
    for (let y = 0; y <= h; y += 9) g.lineTo(edge * (0.84 + 0.07 * brush.n1(y * 0.012 + 3) + 0.03 * brush.n1(y * 0.09)), y);
    g.lineTo(0, h);
    g.fill();
    for (let y = -10; y < h + 20; y += h / 54) {
      const l = edge * (0.86 + 0.32 * brush.n1(y * 0.011 + 3) + 0.1 * r());
      brush.stroke(g, [[edge * 0.62, y, h / 30], [l * 0.92, y + 3, h / 30], [l * 1.06, y + 1, h / 60]], { col: brush.PAPER, dry: 0.42, seed: y | 0 });
    }
  }
  for (const y of [0, h])
    for (let k = 0; k < 3; k++) brush.stroke(g, [[-20, y, h * 0.08], [w * 0.5, y + (k - 1) * 4, h * (0.075 + 0.02 * k)], [w + 20, y, h * 0.08]], { col: brush.PAPER, dry: 0.25, seed: k + y });
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = g.createPattern(paper.grain(), 'repeat');
  g.fillRect(0, 0, w, h);
  $('#name').innerHTML = `<h1 aria-label="Twenty Thousand">${paper.word('Twenty', s, { seed: 4, time: 650, wait: 150 })}<br>${paper.word('Thousand', s, { seed: 5, time: 800, wait: 780 })}</h1>`;
  e.style.setProperty('--s', s + 'px');
  paper.wordsIn($('#name'));
  const seal = paper.seal(Math.round(s * 0.44), (g) => {
    // a ring, and what goes up in it
    g.lineWidth = 8;
    g.beginPath();
    g.arc(50, 54, 28, -1.1, 4.6);
    g.stroke();
    map.star4(g, 50, 54, 15);
    g.beginPath();
    g.moveTo(63, 29);
    g.quadraticCurveTo(76, 22, 80, 12);
    g.stroke();
  });
  seal.id = 'stamp';
  $('#name').appendChild(seal);
  $('#press').innerHTML = `<em class="claim">One brush against an army</em><span>${hands.last === 'touch' ? 'Tap to begin' : 'Click or press any key'}</span>${phone.up && hands.last === 'touch' ? '<small>Turned sideways you see more</small>' : ''}`;
}
// on a phone held upright the paper lies above, as far as the words need it (`low`), and the battle goes on below it
function paperAbove(g, w, h, r, low) {
  const edge = max(h * 0.52, low / 0.84);
  g.fillStyle = brush.PAPER;
  g.beginPath();
  g.moveTo(0, 0);
  for (let x = 0; x < w + 9; x += 9) g.lineTo(x, edge * (0.84 + 0.05 * brush.n1(x * 0.02 + 3) + 0.02 * brush.n1(x * 0.11)));
  g.lineTo(w, 0);
  g.fill();
  for (let x = -10; x < w + 20; x += w / 34) {
    const l = edge * (0.86 + 0.16 * brush.n1(x * 0.018 + 3) + 0.07 * r());
    brush.stroke(g, [[x, edge * 0.62, w / 19], [x + 3, l * 0.92, w / 19], [x + 1, l * 1.06, w / 38]], { col: brush.PAPER, dry: 0.42, seed: x | 0 });
  }
}
if (hasScreen) addEventListener('resize', () => state === 'title' && !pages.at && openTitle());
