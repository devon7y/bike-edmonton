// @ts-nocheck
export const namesValue =
  'home.office.loft.shop.lobby.hall.dark.none.clothes.boutique.cafe.restaurant.bar.bakery.grocery.deli.pharmacy.books.gallery.salon.bank.kitchen.electronics.hardware.flowers.laundry.gym.empty.stair'.split(
    '.',
  );
export const homeOf = (room) => namesValue.indexOf(room) / 255;
