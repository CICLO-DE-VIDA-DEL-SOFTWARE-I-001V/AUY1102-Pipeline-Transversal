import * as http from 'http';
import { AddressInfo } from 'net';
import { NumberValueObject, StringValueObject, createAppServer } from '../../src';
import { escapeHtml } from '../../src/quality/insecure-1-object';
import { buildUserLookupQuery, validateCsrfToken } from '../../src/quality/insecure-2-object';

class RegressionString extends StringValueObject {}
class RegressionNumber extends NumberValueObject {}

describe('Regression test suite (fixed defects guard)', () => {
  it('REG-001: StringValueObject.isEmpty handles empty string deterministically', () => {
    expect(new RegressionString('').isEmpty()).toBe(true);
    expect(new RegressionString('AUY1102').isEmpty()).toBe(false);
  });

  it('REG-002: StringValueObject.equalsTo and differentTo remain consistent', () => {
    const vo = new RegressionString('develop');
    expect(vo.equalsTo('develop')).toBe(true);
    expect(vo.differentTo('main')).toBe(true);
  });

  it('REG-003: NumberValueObject comparison preserves sign and equality', () => {
    const a = new RegressionNumber(10);
    const b = new RegressionNumber(20);
    expect(a.isSmallerThan(b)).toBe(true);
    expect(b.isBiggerThan(a)).toBe(true);
  });

  it('REG-004: XSS and SQLi mitigations remain intact', () => {
    expect(escapeHtml('<script>alert(1)</script>')).not.toContain('<script>');
    const query = buildUserLookupQuery("admin' OR '1'='1");
    expect(query.sql).toContain('WHERE username = ?');
    expect(validateCsrfToken('abc', 'xyz')).toBe(false);
  });

  it('REG-005: HTTP responses include nosniff and no-store security headers', async () => {
    const server = createAppServer();
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = (server.address() as AddressInfo).port;
    const headers = await new Promise<http.IncomingHttpHeaders>((resolve, reject) => {
      const req = http.request({ hostname: '127.0.0.1', port, path: '/health', method: 'GET' }, (res) => {
        res.resume();
        res.on('end', () => resolve(res.headers));
      });
      req.on('error', reject);
      req.end();
    });
    await new Promise<void>((resolve) => server.close(() => resolve()));
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['cache-control']).toBe('no-store');
  });
});
