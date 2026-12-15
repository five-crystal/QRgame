export class ScannerError extends Error {
  /** reason: 'denied' | 'nocamera' | 'other' */
  constructor(reason, message = reason) {
    super(message);
    this.reason = reason;
  }
}

/** 카메라 오류를 이유별로 나눈다. message에는 원래 오류 이름과 내용을 남긴다(화면에 작게 보여줌). */
export function classifyCameraError(err) {
  const name = err?.name ?? '';
  const msg = String(err?.message ?? err ?? '');
  const detail = name ? `${name}: ${msg}` : msg;
  if (name === 'NotAllowedError' || name === 'SecurityError' || /denied|permission/i.test(msg)) return new ScannerError('denied', detail);
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || /camera not found/i.test(msg)) return new ScannerError('nocamera', detail);
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError' || /could not start video/i.test(msg)) return new ScannerError('busy', detail);
  return new ScannerError('other', detail);
}

/** 후면 카메라로 QR을 읽는다. 읽을 때마다 onText(글자)를 부른다. */
export async function startScanner(videoEl, onText) {
  if (!navigator.mediaDevices?.getUserMedia) throw new ScannerError('nocamera');
  const { default: QrScanner } = await import('qr-scanner');
  const scanner = new QrScanner(videoEl, result => onText(result.data), {
    preferredCamera: 'environment',
    returnDetailedScanResult: true,
    maxScansPerSecond: 8,
  });
  try {
    await scanner.start();
  } catch (err) {
    scanner.destroy();
    throw classifyCameraError(err);
  }
  return {
    stop() {
      scanner.stop();
      scanner.destroy();
    },
  };
}

/** 같은 글자가 cooldown 안에 다시 들어오면 무시한다. */
export function createScanGate(handler, { cooldownMs = 2500 } = {}) {
  let last = null;
  let lastAt = -Infinity;
  return text => {
    const now = Date.now();
    if (text === last && now - lastAt < cooldownMs) return;
    last = text;
    lastAt = now;
    handler(text);
  };
}
