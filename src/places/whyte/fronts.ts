type RGB = [number, number, number];

export function frontage(
  building: number,
  edge: number,
  from: number,
  to: number,
  trade: string,
  name: string,
  sign: RGB,
  letters: RGB,
  cloth?: RGB,
) {
  return {
    building,
    edge,
    from,
    to,
    trade,
    name,
    awning: cloth !== undefined,
    colours: { frame: sign, sign, letters, awning: cloth },
  };
}

const cream: RGB = [237, 227, 202];

export const fronts = [
  frontage(214879, 2, 0, 5.14, 'cafe', 'Friends and Neighbours', [36, 68, 121], cream, [39, 76, 132]),
  frontage(217182, 0, 2.22, 9.64, 'greek', 'Yiannis Taverna', [42, 47, 58], cream, [53, 69, 106]),
  frontage(227676, 4, 0, 6.23, 'sandwiches', 'Farrow', [71, 69, 49], cream),
  frontage(217247, 1, 0, 8.51, 'books', 'Wee Book Inn', [99, 44, 47], cream),
  frontage(217245, 2, 0.22, 8.51, 'restaurant', 'Bodega', [55, 56, 47], [231, 216, 180]),
  frontage(217237, 0, 4.82, 9.64, 'fashion', 'Mars & Venus', [52, 45, 53], [225, 200, 208]),
  frontage(217235, 1, 0, 5.05, 'events', 'The Quarter', [53, 56, 58], cream),
  frontage(217233, 0, 3.7, 7.41, 'cafe', 'Live Bowl’d', [81, 55, 68], cream),
];
