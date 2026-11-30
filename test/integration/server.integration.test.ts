import * as http from 'http';
import { AddressInfo } from 'net';
import { createAppServer } from '../../src/app';

function requestJson(
  port: number,
  path: string,
  method = 'GET'
): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: '127.0.0.1', port, path, method },
      (res) => {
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
      }
    );
    req.on('error', reject);
    req.end();
  });
}

describe('Server integration tests', () => {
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

  it('GET /health returns service metadata and status ok', async () => {
    const res = await requestJson(port, '/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('auy1102-pipeline-transversal');
  });

  it('GET /api/validate integrates ValueObject validation with XSS escaping', async () => {
    const res = await requestJson(port, '/api/validate?name=%3Cb%3EIsidro%3C%2Fb%3E');
    expect(res.statusCode).toBe(200);
    expect(res.body.valid).toBe(true);
    expect(res.body.sanitizedName).toBe('&lt;b&gt;Isidro&lt;/b&gt;');
  });

  it('POST /health returns 405 Method Not Allowed', async () => {
    const res = await requestJson(port, '/health', 'POST');
    expect(res.statusCode).toBe(405);
  });
});
