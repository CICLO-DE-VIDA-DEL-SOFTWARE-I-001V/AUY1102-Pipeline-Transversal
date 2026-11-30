import { CandidateName, getAppVersion, resolveRoute } from '../../src/app';
import { startServer } from '../../src/server';

describe('App unit tests', () => {
  it('CandidateName validates length boundaries between 2 and 40 chars', () => {
    expect(new CandidateName('').isValidLength()).toBe(false);
    expect(new CandidateName('A').isValidLength()).toBe(false);
    expect(new CandidateName('Isidro').isValidLength()).toBe(true);
    expect(new CandidateName('A'.repeat(41)).isValidLength()).toBe(false);
  });

  it('getAppVersion reads semantic version from package.json', () => {
    expect(getAppVersion()).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('resolveRoute handles /health, /api/validate, 404, and 405', () => {
    const health = resolveRoute('/health', 'GET');
    expect(health.statusCode).toBe(200);
    expect(health.body.status).toBe('ok');

    const valid = resolveRoute('/api/validate?name=Rafael', 'GET');
    expect(valid.statusCode).toBe(200);
    expect(valid.body.valid).toBe(true);

    const invalid = resolveRoute('/api/validate?name=A', 'GET');
    expect(invalid.statusCode).toBe(400);
    expect(invalid.body.valid).toBe(false);

    const notFound = resolveRoute('/missing', 'GET');
    expect(notFound.statusCode).toBe(404);

    const methodNotAllowed = resolveRoute('/health', 'POST');
    expect(methodNotAllowed.statusCode).toBe(405);
  });

  it('startServer binds and closes cleanly on ephemeral port', (done) => {
    const server = startServer(0);
    server.on('listening', () => {
      server.close(done);
    });
  });
});
