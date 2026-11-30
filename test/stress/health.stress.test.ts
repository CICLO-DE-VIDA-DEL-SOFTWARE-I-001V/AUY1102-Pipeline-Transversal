import * as http from 'http';
import { AddressInfo } from 'net';
import { createAppServer } from '../../src/app';

function pingHealth(port: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: '/health', method: 'GET' }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode ?? 0));
    });
    req.on('error', reject);
    req.end();
  });
}

describe('Stress test suite (/health concurrency)', () => {
  let server: http.Server;
  let port: number;

  beforeAll((done) => {
    server = createAppServer();
    server.listen(0, '127.0.0.1', () => {
      port = (server.address() as AddressInfo).port;
      done();
    });
  });

  afterAll((done) => {
    server.close(done);
  });

  it('handles 100 concurrent /health requests with 100% HTTP 200', async () => {
    const start = Date.now();
    const responses = await Promise.all(
      Array.from({ length: 100 }, () => pingHealth(port))
    );
    const elapsedMs = Date.now() - start;

    expect(responses).toHaveLength(100);
    expect(responses.every((code) => code === 200)).toBe(true);
    expect(elapsedMs).toBeLessThan(5000);
  });
});
