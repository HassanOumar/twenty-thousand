// ───────── every word that is spoken in the fight: the Emperor's orders, his captains, my master's hat. Only words live here; who shows them asks for them:
//   voice.order(id, how)   id: wake · colours · circle · captain · great; every other id is the place's own order; how: 'given' · 'stopped' · 'done'
//   voice.captain(place)   { name, falls }: a captain of this place who was not there yet tonight, and what he says when he falls
//   voice.HAT              what I say the first time my master's hat is gone, stolen, back (story/night.js shows it, and `falls` as well)
// The orders tell the tale by themselves. Until the third night is won the Emperor is great and cold; after it one hears the boy; in the last hall he is almost asking.
// Nothing in the first list may give away that he is a child. The captains of the first three places only hint at it.
const voice = (() => {
  // three voices: great · the boy · asking. Several lines in one place: one of them is taken
  const ORDERS = {
    wake: {
      given: [
        ['Wake them. All of them.', 'More. Wake more of them.'],
        ['Wake them, please. It is so dark.', 'Is anybody awake?'],
        ['Please wake up. Somebody.', 'You said you would stay awake.'],
      ],
      stopped: ['Who silenced my drum?', 'Now it is quiet again.', 'Let them sleep, then. I am awake.'],
      done: ['Now go. All of you.', 'Good. Now we are many.', 'You came. You all came.'],
    },
    colours: {
      given: [
        ['Bring the colour down to me.', 'Every colour belongs to me.'],
        ['One more lamp. Only one.', 'Bring me the colour. I will be careful.'],
        ['May I keep this one?', 'You have your red. Let me have this.'],
      ],
      stopped: ['That colour was mine.', 'But I was careful with the others.', 'Then it will be dark here.'],
      done: ['One more for my hall.', 'Now it is brighter down here.', 'Thank you.'],
    },
    circle: {
      given: [
        ['Close the circle.', 'Nobody leaves.'],
        ['Stand round the light. It must not leave.', 'Hold hands, all of you.'],
        ['Do not go. Please do not go.', 'Stay a little.'],
      ],
      stopped: ['A hole? In my circle?', 'The light ran away again.', 'Everybody goes.'],
      done: ['Now. All at once.', 'Now it has to stay.', 'I did not want it to hurt.'],
    },
    // a captain steps forward, falls, or brings me down
    captain: {
      given: ['Captain. Bring me that light.', 'You are never afraid, captain. You go.', 'Captain? Will you stay with me?'],
      stopped: ['Stand up. I order it.', 'Get up. Please get up.', 'He was my last friend.'],
      done: ['Well done, captain.', 'You did it! You really did it!', 'Is the light still breathing?'],
    },
    // the last giant of the night rises, falls, or brings me down
    great: {
      given: ['Stand on each other. Be tall.', 'Be bigger than the dark.', 'Is this big enough?'],
      stopped: ['Build me another.', 'You were so tall.', 'I can make no more.'],
      done: ['The last light is out.', 'Now it is dark again.', 'I only wanted to look at it.'],
    },
    // the one of its own that every place has (places.<id>.orders). A place that belongs to one part of the tale needs only one voice
    // pit: the great statue is wound up out of the earth. If that is stopped, its head falls on its chest
    pit: {
      given: ['Pull me up.', 'Pull me up. I want to see it too.'],
      stopped: ['My ropes!', 'Then I stay down here.'],
      done: ['Now I see you.', 'So that is the light.'],
    },
    // river: the sluices are opened
    river: {
      given: ['Open the dam.', 'Let the water run. I want to hear it.'],
      stopped: ['Who holds my river?', 'I cannot hear it.'],
      done: ['Drown the light.', 'Listen. The river.'],
    },
    // town: three great lanterns are lit
    town: {
      given: ['Light every lantern.', 'Light the windows. Then it looks like home.'],
      stopped: ['My town is dark.', 'Now the windows are dark.'],
      done: ['Now you cannot hide.', 'It looks as if people lived there.'],
    },
    // wall: a runner with a torch lights the beacons
    wall: {
      given: ['Light the beacons. All the way to me.'],
      stopped: ['Somebody put the fires out.'],
      done: ['Look how bright it is!'],
    },
    // harbour: black chests are carried aboard a ship
    harbour: {
      given: ['Load the ship. Perhaps it finds the real sea.'],
      stopped: ['I wanted to go with it one day.'],
      done: ['It sails! It really sails!'],
    },
    // palace: a keeper puts out the lights of the hall. He who fears the dark more than anything does that to hide
    palace: {
      given: ['Put the lights out. Then nobody finds me.'],
      stopped: ['Now you can see me.'],
      done: ['I am not afraid. I am not afraid.'],
    },
  };
  // the names somebody gave them, and the last thing they say
  const CAPTAINS = {
    pit: [
      ['First Spear', 'I was the first he made.'],
      ['Never Sleeps', 'Now I may sleep.'],
      ['Red Brick', 'Send a stronger one.'],
      ['Old Drum', 'I never missed a beat.'],
    ],
    river: [
      ['Black Carp', 'I was river mud. Now I am again.'],
      ['Nine Oars', 'Row on without me.'],
      ['Grey Heron', 'I stood on one leg for him.'],
      ['Wet Boots', 'At last, dry feet.'],
    ],
    town: [
      ['Painted Teeth', 'Did I look frightening?'],
      ['Loud Gong', 'Now it will be quiet for him.'],
      ['Tall Door', 'I was told to let nobody in.'],
      ['Two Swords', 'He only ever gave me one.'],
    ],
    wall: [
      ['White Wolf', 'He gave me that name.'],
      ['Counts to Ten', 'I always let him win.'],
      ['Cold Iron', 'He once gave me his scarf.'],
      ['Long Watch', 'Somebody must watch over him.'],
    ],
    harbour: [
      ['Salt Dragon', 'Is the real sea bigger than this?'],
      ['Paper Sail', 'He folds the boats himself.'],
      ['Old Anchor', 'I held on as long as I could.'],
      ['Three Masts', 'Tell him we reached the shore.'],
    ],
    palace: [
      ['Last Lamp', 'Keep it burning. Please.'],
      ['Gold Sparrow', 'I sang him to sleep.'],
      ['Quiet Step', 'Walk softly. He is frightened.'],
      ['Big Brother', 'Be kind to him.'],
    ],
  };
  // by the `at` of the event `hat` (weapons/hat.js). What they say must be true there: a hard hit costs HAT.half with the hat and HAT.bare without it
  const HAT = {
    off: 'My hat!',
    taken: 'He has my hat!',
    back: 'My hat is back. Hard blows hurt less again.',
  };
  // 0 great, 1 the boy, 2 asking. The hall is always the last voice; everywhere else it depends on what one has found out
  const tone = () => (night.id === 'palace' ? 2 : save.get('tale.seen.after-town', false) ? 1 : 0);
  const last = {};
  // one of several, but not the one that was said before
  function pick(key, list) {
    let k = (Math.random() * list.length) | 0;
    if (list.length > 1 && k === last[key]) k = (k + 1) % list.length;
    last[key] = k;
    return list[k];
  }
  let met = [];
  on('reset', () => (met = []));
  return {
    order(id, how = 'given') {
      const o = (ORDERS[id] || ORDERS[night.id])?.[how],
        l = o?.[min(tone(), o.length - 1)];
      return l === undefined ? '' : typeof l === 'string' ? l : pick(id + how, l);
    },
    captain(home = night.id) {
      const all = CAPTAINS[home] || CAPTAINS.pit,
        fresh = all.filter((c) => !met.includes(c));
      if (!fresh.length) met = [];
      const c = pick('captain', fresh.length ? fresh : all);
      met.push(c);
      return { name: c[0], falls: c[1] };
    },
    HAT,
  };
})();
