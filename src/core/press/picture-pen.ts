// @ts-nocheck
const picturePenTable = {
  colorSpaceConversion: 'none',
  premultiplyAlpha: 'none',
};
const type = 'image/avif';
function picturePenOf(image) {
  const offscreenCanvas = new OffscreenCanvas(image.displayWidth, image.displayHeight);
  offscreenCanvas
    .getContext('2d', {
      willReadFrequently: true,
    })
    .drawImage(image, 0, 0);
  return offscreenCanvas;
}
export async function picturePenOf2(bytes, turned = false) {
  const r = turned
    ? {
        ...picturePenTable,
        imageOrientation: 'flipY',
      }
    : picturePenTable;
  if (typeof ImageDecoder !== 'undefined' && (await ImageDecoder.isTypeSupported(type))) {
    const imageDecoder = new ImageDecoder({
      data: bytes,
      type,
      colorSpaceConversion: 'none',
      preferAnimation: false,
    });
    try {
      const { image } = await imageDecoder.decode();
      try {
        return await createImageBitmap(/^(I4|NV)(?!.*A)/.test(image.format ?? '') ? picturePenOf(image) : image, r);
      } finally {
        image.close();
      }
    } catch {
    } finally {
      imageDecoder.close();
    }
  }
  return createImageBitmap(
    new Blob([bytes], {
      type,
    }),
    r,
  );
}
export async function makePen(bytes) {
  if (typeof ImageDecoder !== 'undefined' && (await ImageDecoder.isTypeSupported(type))) {
    const imageDecoder = new ImageDecoder({
      data: bytes.slice(0),
      type,
      colorSpaceConversion: 'none',
      preferAnimation: false,
    });
    try {
      const { image } = await imageDecoder.decode();
      const displayWidth = image.displayWidth;
      const displayHeight = image.displayHeight;
      const data = new Uint8ClampedArray(displayWidth * displayHeight * 4);
      try {
        await image.copyTo(data, {
          format: 'RGBA',
        });
        return {
          data,
          width: displayWidth,
          height: displayHeight,
        };
      } finally {
        image.close();
      }
    } catch {
    } finally {
      imageDecoder.close();
    }
  }
  const image = await picturePenOf2(bytes);
  const { width, height } = image;
  const context = new OffscreenCanvas(width, height).getContext('2d', {
    willReadFrequently: true,
  });
  context.globalCompositeOperation = 'copy';
  context.drawImage(image, 0, 0);
  image.close();
  const { data } = context.getImageData(0, 0, width, height);
  context.canvas.width = context.canvas.height = 0;
  return {
    data,
    width,
    height,
  };
}
