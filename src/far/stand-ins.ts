// @ts-nocheck
const gone = { gone: true };

export async function standIns() {
  const { allPlacesOf } = await import('../places/all-places.ts');
  const ids = new Set(
    allPlacesOf().flatMap(({ landmarks = [] }) => landmarks.flatMap(({ replaces = [] }) => replaces)),
  );
  return (id) => (ids.has(id) ? gone : undefined);
}
