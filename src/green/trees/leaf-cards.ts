// @ts-nocheck
const leafCardsValue =
  'bare.fine,bare.long,litter,bare.zigzag,bare.spurs,plane.full,plane.half,plane.few,locust.full,locust.few,pear.red,pear.green,pear.half,ginkgo.full,ginkgo.half,oak.full,oak.half,oak.few,yellow.full,yellow.half,russet.full,russet.half,maple.full,pine,laurel,ivy,box,yew,grass,mums.gold,mums.rust,privet'.split(
    ',',
  );
export const leafCardsTable = {
  ginkgo: [0, 1, 2, 3],
  plane: [4, 5, 6],
  maple: [7, 8],
  oak: [9, 10],
  pear: [11, 12],
  oval: [13, 14, 15],
};
export const leafCardsOf = (e) => leafCardsValue.indexOf(e);
