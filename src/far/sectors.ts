// @ts-nocheck
const SIDE = 2048;
const NEAR = 3300;
const GONE = 3900;

export function makeSectors({ sectors, bytes, terrain, worker, add, remove, failed }) {
  const held = new Map();
  const waiting = new Map();
  let eye = null;
  let settled = false;
  const distanceTo = (key, x, y, z) => {
    const [i, j] = key.split(',');
    const dx = Math.max(i * SIDE - x, 0, x - i * SIDE - SIDE);
    const dz = Math.max(j * SIDE - z, 0, z - j * SIDE - SIDE);
    return Math.hypot(dx, dz, y * 0.7);
  };
  worker.onmessage = ({ data }) => {
    const { sector, squares, error } = data;
    waiting.delete(sector);
    if (error) {
      failed(error);
    } else if (eye && distanceTo(sector, ...eye) < GONE) {
      held.set(sector, add(sector, squares));
    }
    settled ||= !waiting.size;
  };
  worker.onerror = (error) => {
    settled = true;
    failed(error.message);
  };
  worker.postMessage({ job: 'sectors', terrain });
  return {
    settled: () => settled,
    look(x, y, z) {
      if (eye && Math.hypot(x - eye[0], (y - eye[1]) * 0.7, z - eye[2]) < 150) {
        return;
      }
      eye = [x, y, z];
      for (const [key, squares] of held) {
        if (distanceTo(key, x, y, z) > GONE) {
          held.delete(key);
          remove(key, squares);
        }
      }
      const wanted = Object.keys(sectors)
        .filter((key) => !held.has(key) && !waiting.has(key) && distanceTo(key, x, y, z) < NEAR)
        .sort((a, b) => distanceTo(a, x, y, z) - distanceTo(b, x, y, z));
      for (const key of wanted) {
        waiting.set(key, true);
        bytes('world/' + sectors[key].file).then(
          (file) => worker.postMessage({ job: 'sector', sector: key, file }, [file]),
          (error) => {
            waiting.delete(key);
            settled ||= !waiting.size;
            failed(error);
          },
        );
      }
      settled ||= !waiting.size;
    },
  };
}
