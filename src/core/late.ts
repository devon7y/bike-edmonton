// @ts-nocheck
export const notes = {
  on: false,
  list: [],
};
export function note(e, share) {
  if (notes.on && notes.list.length < 40) {
    notes.list.push(share === undefined ? e : e + ' ' + Math.round(share * 10) / 10);
  }
}
