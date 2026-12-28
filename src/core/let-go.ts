// @ts-nocheck
import { isPhone } from './quality.ts';

export function letGo(...e) {
  if (isPhone()) {
    releaseOwned(...e);
  }
}

export function releaseOwned(...arrays) {
  for (const t of arrays) {
    const buffer = t && (ArrayBuffer.isView(t) ? (t.byteLength === t.buffer.byteLength ? t.buffer : null) : t);
    if (buffer && buffer.byteLength > 4096 && buffer instanceof ArrayBuffer) {
      try {
        buffer.transfer?.(0);
      } catch {}
    }
  }
}
export function letGoAll(t, ...n) {
  if (isPhone()) {
    for (const value of Object.values(t)) {
      for (const value2 of Object.values(value)) {
        if (ArrayBuffer.isView(value2) && !n.includes(value2)) {
          letGo(value2);
        }
      }
    }
  }
}
