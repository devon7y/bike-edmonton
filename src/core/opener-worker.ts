// @ts-nocheck
import { picturePenOf2 } from './press/picture-pen.ts';
import { videoColourOf2 } from './video-colour.ts';

const postMessage = self.postMessage;
self.onmessage = async ({ data: { id, bytes, turned, bare, grey } }) => {
  try {
    const picture = bare ? await videoColourOf2(bytes.slice(0), turned, grey === true).catch(() => null) : null;
    if (picture) {
      postMessage(
        {
          id,
          picture,
        },
        [...new Set(picture.planes.map((plane) => plane.bytes.buffer))],
      );
      return;
    }
    const picture2 = await picturePenOf2(bytes, turned);
    postMessage(
      {
        id,
        picture: picture2,
      },
      [picture2],
    );
  } catch (error) {
    postMessage({
      id,
      error: String(error),
    });
  }
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
