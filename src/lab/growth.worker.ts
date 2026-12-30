import { GIVE_UP_MS, makeCodes, race, type Method } from './growth';

let codes: number[] = [];
self.onmessage = (e: MessageEvent<{ method: Method; n: number } | 'go'>) => {
  if (e.data !== 'go') {
    method = e.data.method;
    codes = makeCodes(e.data.n);
    self.postMessage({ ready: true });
    return;
  }
  self.postMessage({ outcome: race(method, codes, GIVE_UP_MS, (done) => self.postMessage({ done })) });
};
let method: Method = 'pairs';
