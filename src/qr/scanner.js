export class ScannerError extends Error {
  /** reason: 'denied' | 'nocamera' | 'other' */
  constructor(reason, message = reason) {
    super(message);
    this.reason = reason;
  }
}

function classify(err) {
  const name = err?.name ?? '';
  const msg = String(err?.message ?? err ?? '');
  if (name === 'NotAllowedError' || name === 'SecurityError' || /denied|permission/i.test(msg)) return new ScannerError('denied', msg);
  if (name === 'NotFoundError' || name === 'OverconstrainedError' || /camera not found/i.test(msg)) return new ScannerError('nocamera', msg);
  return new ScannerError('other', msg);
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
    throw classify(err);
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
