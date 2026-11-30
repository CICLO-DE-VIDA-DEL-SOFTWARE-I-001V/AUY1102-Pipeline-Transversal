import { NumberValueObject, StringValueObject } from '../../src';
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
});
