import { burn } from './frozen';

self.onmessage = (e: MessageEvent<number>) => { burn(e.data); self.postMessage('done'); };
