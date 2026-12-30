// ───────── drum towers, carts and gates in the Wall, the Harbour and the Hall of Pearls (drumOrder, cartOrder: places/orders-things.js).
// The order that only this place has is in places/wall-order.js, places/harbour-order.js and places/palace-order.js.
placeOrders('wall', {
  ...places.wall.orders,
  drum: drumOrder({
    look: wlOrderLook,
    at: [
      [22, 30, 0.4],
      [-44, 16, -0.5],
      [62, 48, 0.2],
      [-4, 66, 0],
      [-2, -26, 0.3],
      [-40, -72, -0.3],
      [50, -56, 0.4],
    ],
  }),
  // on both sides of the wall, between the hills
  cart: cartOrder({
    look: wlOrderLook,
    after: wlPaint,
    ways: [
      [[4, 22], [28, 24], [56, 24], [91, 38]],
      [[-8, 24], [-38, 20], [-46, 48], [-30, 64], [-26, 91]],
      [[4, -22], [36, -24], [54, -36], [62, -56], [62, -91]],
      [[-12, 14], [-44, 25], [-63, 6], [-91, 6]],
      [[34, 48], [36, 64], [46, 76], [46, 91]],
      [[-30, -28], [-30, -60], [-26, -91]],
    ], // prettier-ignore
  }),
});
placeOrders('harbour', {
  ...places.harbour.orders,
  drum: drumOrder({
    look: hbOrderLook,
    at: [
      [-26, 54, 0],
      [20, 59, 0.2],
      [40, 54, -0.2],
      [-58, 55, 0.2],
      [68, 54, 0],
    ],
  }),
  // along the quay, or from the head of a pier into the lanes between the houses: always dry
  cart: cartOrder({
    look: hbOrderLook,
    after: hbPaint,
    ways: [
      [[-4, 41.6], [91, 41.6]],
      [[4, 41.6], [-91, 41.6]],
      [[-20, -30], [-20, 41.6], [-38.5, 50], [-38.5, 76]],
      [[60, -30], [60, 41.6], [54, 54], [54, 78]],
    ], // prettier-ignore
  }),
});
placeOrders('palace', {
  ...places.palace.orders,
  drum: drumOrder({
    look: plOrderLook,
    at: [
      [-43.5, 0.5, 0.2],
      [39.7, 0.5, -0.2],
      [-43.5, 43, 0.2],
      [39.7, 43, -0.2],
      [-43.5, -42, 0.2],
      [39.7, -42, -0.2],
    ],
  }),
  // on the Emperor's way: to the throne, or out
  cart: cartOrder({
    look: plOrderLook,
    after: plPaint,
    ways: [
      [[0, -22], [0, -98]],
      [[0, 52], [0, 122]],
    ], // prettier-ignore
  }),
});
