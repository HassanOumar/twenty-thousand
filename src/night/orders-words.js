// ───────── the Emperor's orders in easy words. The orders themselves run in night/orders.js (`orders`), what the Emperor says stands in `voice` (story/voice.js)
//   task   what I do, in two to four words, written large; how: the rest of it     says   his words, small under it
//   does   what I do against it, and why; one short sentence that cannot be read as his wish     more[n]   the same while n blows are still missing (orders.now.hits)     good   what I get when it is stopped     late   what happens when it is carried out
// The order of a place takes its sentence from orders.now.line when it is not here.
const ORDERS = {
  wake: { task: 'Break his drum!', how: 'Three strikes.', says: 'Wake them. All of them.', does: 'Break his drum: three strikes.', more: ['', 'One more strike.', 'Two more strikes.'], good: 'You get three sparks.', late: 'They all wake up.' },
  colours: { task: 'Stop the cart!', how: 'It must not reach the gate.', says: 'Bring the colour down to me.', does: 'Stop the cart before it reaches the gate.', good: 'You may choose something new.', late: 'The colour is gone.' },
  circle: { task: 'Get out!', how: 'Go where the circle is thin.', says: 'Close the circle.', does: 'Get out where the circle is thin.', good: 'You are free.', late: 'The circle closes.' },
};
// the same for the orders of the places, by their name
const TASKS = {
  'Pull me up': { task: 'Break the rope wheels!', how: 'There are three.' },
  'Open the dam': { task: 'Break the two wheels!', how: 'They stand at the dam.' },
  'Light every lantern': { task: 'Break the lanterns!', how: 'There are three great ones.' },
  'Load the black ship': { task: 'Break the carriers!', how: 'Or sink the ship.' },
  'Put out the lights': { task: 'Break the lamp keepers!', how: 'There are three.' },
  'Light the beacons': { task: 'Stop the runner!', how: 'Break the soldier with the torch.' },
};
