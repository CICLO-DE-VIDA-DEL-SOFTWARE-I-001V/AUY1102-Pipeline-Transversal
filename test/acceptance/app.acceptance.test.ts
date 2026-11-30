import * as http from 'http';
import { AddressInfo } from 'net';
import { createAppServer } from '../../src/app';

function getEndpoint(
  port: number,
  path: string
): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path, method: 'GET' }, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode ?? 0,
          body: JSON.parse(data) as Record<string, unknown>,
        });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

describe('Acceptance criteria before production deployment', () => {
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

  it('AC-01: Given a running service, When GET /health is requested, Then it reports status ok and semantic version', async () => {
    const res = await getEndpoint(port, '/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(typeof res.body.version).toBe('string');
  });

  it('AC-02: Given a valid user name, When GET /api/validate is requested, Then it accepts and returns Valid input', async () => {
    const res = await getEndpoint(port, '/api/validate?name=Rafael%20Heneche');
    expect(res.statusCode).toBe(200);
    expect(res.body.valid).toBe(true);
    expect(res.body.message).toBe('Valid input');
  });

  it('AC-03: Given an empty or single-char name, When GET /api/validate is requested, Then it rejects with HTTP 400', async () => {
    const res = await getEndpoint(port, '/api/validate?name=x');
    expect(res.statusCode).toBe(400);
    expect(res.body.valid).toBe(false);
  });

  it('AC-04: Given a potential XSS payload, When GET /api/validate is requested, Then HTML tags are escaped safely', async () => {
    const res = await getEndpoint(port, '/api/validate?name=%3Cscript%3Ealert(1)%3C%2Fscript%3E');
    expect(res.statusCode).toBe(200);
    expect(String(res.body.sanitizedName)).not.toContain('<script>');
  });
});
