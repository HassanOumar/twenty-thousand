// ───────── the Emperor's orders in easy words. The orders themselves run in night/orders.js (`orders`), what the Emperor says stands in `voice` (story/voice.js)
//   pic    the picture on the mark that stands over the thing (SIGN, pages/order.js)     task   one short sentence: what I do, and what happens if I do not
//   late   what one sees now, when it is carried out
const ORDERS = {
  wake: { pic: 'drum', task: 'Break the drum before it wakes them', late: 'The drum has woken them' },
  colours: { pic: 'cart', task: 'Stop the cart before it steals the colour', late: 'The colour is gone' },
  circle: { pic: 'gap', task: 'Run out through the gap', late: 'The circle has closed' },
};
// the same for the orders of the places, by their name
const TASKS = {
  'Pull me up': { pic: 'winch', task: 'Break the rope wheels before the statue wakes', late: 'The statue throws rocks now' },
  'Open the dam': { pic: 'winch', task: 'Break both wheels before the dam opens', late: 'The river floods the land' },
  'Light every lantern': { pic: 'lamp', task: 'Break the great lanterns before they burn', late: 'Soldiers come out of the houses' },
  'Load the black ship': { pic: 'chest', task: 'Break the carriers before the ship sails', late: 'The black ship sails' },
  'Put out the lights': { pic: 'keeper', task: 'Break the lamp keepers before it is dark', late: 'The lamps go out' },
  'Light the beacons': { pic: 'torch', task: 'Stop the torch before it lights the fires', late: 'The towers see further now' },
};
