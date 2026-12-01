// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Runs public/sw.js in a fake worker scope: Cache Storage, fetch and events are small in-memory stand-ins.
const ORIGIN = 'https://belajar.example';
const source = readFileSync(resolve(__dirname, '../public/sw.js'), 'utf8');

type Handler = (event: any) => void;

function setup() {
  const stores = new Map<string, Map<string, Response>>();
  const keyOf = (req: Request | string) => new URL(typeof req === 'string' ? req : req.url, ORIGIN).href;
  const open = async (name: string) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const m = stores.get(name)!;
    return {
      put: async (req: Request | string, res: Response) => { m.set(keyOf(req), res); },
      match: async (req: Request | string) => m.get(keyOf(req))?.clone(),
      keys: async () => [...m.keys()].map((k) => new Request(k)),
      delete: async (req: Request | string) => m.delete(keyOf(req)),
    };
  };
  const caches = {
    open,
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
    match: async (req: Request | string, opts?: { cacheName?: string }) =>
      opts?.cacheName ? (await open(opts.cacheName)).match(req) : undefined,
  };
  const network = vi.fn<(req: Request) => Promise<Response>>();
  const handlers: Record<string, Handler> = {};
  const self = {
    location: new URL(ORIGIN),
    addEventListener: (type: string, fn: Handler) => { handlers[type] = fn; },
    skipWaiting: () => undefined,
    clients: { claim: async () => undefined },
  };
  // A same-origin response is "basic" in a browser, and so are its clones.
  const basic = (res: Response): Response => {
    const clone = res.clone.bind(res);
    Object.defineProperty(res, 'type', { value: 'basic' });
    Object.defineProperty(res, 'clone', { value: () => basic(clone()) });
    return res;
  };
  const ok = (body: string) => basic(new Response(body, { status: 200 }));
  runInNewContext(source, { self, caches, fetch: (r: Request) => network(r), URL, Response, Request, console });

  async function dispatch(path: string, mode: RequestMode = 'no-cors', method = 'GET') {
    const request = new Request(ORIGIN + path, { method });
    Object.defineProperty(request, 'mode', { value: mode });
    let responded: Promise<Response> | undefined;
    const waits: Promise<unknown>[] = [];
    handlers.fetch({ request, respondWith: (p: Promise<Response>) => { responded = p; }, waitUntil: (p: Promise<unknown>) => waits.push(p) });
    const res = responded ? await responded : undefined;
    await Promise.all(waits);
    return res;
  }
  return { network, dispatch, ok, stores };
}

describe('service worker', () => {
  let sw: ReturnType<typeof setup>;
  beforeEach(() => { sw = setup(); });

  it('tidak pernah menyentuh API, cek versi, audio, atau request non-GET', async () => {
    for (const path of ['/api/tutor', '/version.json', '/sw.js', '/audio/pet/abc.mp3']) {
      expect(await sw.dispatch(path)).toBeUndefined();
    }
    expect(await sw.dispatch('/assets/a.js', 'no-cors', 'POST')).toBeUndefined();
    expect(sw.network).not.toHaveBeenCalled();
  });

  it('halaman: ambil dari jaringan dulu, dan pakai salinan terakhir saat offline', async () => {
    sw.network.mockResolvedValueOnce(sw.ok('<html>v2</html>'));
    expect(await (await sw.dispatch('/beranda', 'navigate'))!.text()).toBe('<html>v2</html>');
    sw.network.mockRejectedValueOnce(new TypeError('offline'));
    expect(await (await sw.dispatch('/peta', 'navigate'))!.text()).toBe('<html>v2</html>');
  });

  it('halaman baru dari deploy berikutnya langsung dipakai, tidak tertahan cache', async () => {
    sw.network.mockResolvedValueOnce(sw.ok('v1')).mockResolvedValueOnce(sw.ok('v2'));
    await sw.dispatch('/', 'navigate');
    expect(await (await sw.dispatch('/', 'navigate'))!.text()).toBe('v2');
  });

  it('aset ber-hash: diambil sekali, lalu dari cache', async () => {
    sw.network.mockResolvedValueOnce(sw.ok('chunk'));
    await sw.dispatch('/assets/world-a01-abc.js');
    expect(await (await sw.dispatch('/assets/world-a01-abc.js'))!.text()).toBe('chunk');
    expect(sw.network).toHaveBeenCalledTimes(1);
  });

  it('respons gagal tidak disimpan', async () => {
    sw.network.mockResolvedValueOnce(new Response('nope', { status: 404 })).mockResolvedValueOnce(sw.ok('ok'));
    await sw.dispatch('/assets/x.js');
    expect(await (await sw.dispatch('/assets/x.js'))!.text()).toBe('ok');
  });
});
