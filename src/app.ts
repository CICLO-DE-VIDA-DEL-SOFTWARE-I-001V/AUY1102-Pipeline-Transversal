import * as fs from 'fs';
import * as http from 'http';
import * as path from 'path';
import { escapeHtml } from './quality/insecure-1-object';
import { StringValueObject } from './value-object';

export class CandidateName extends StringValueObject {
  isValidLength(): boolean {
    return !this.isEmpty() && !this.hasLessCharacterThan(2) && !this.hasMoreCharacterThan(40);
  }
}

export function getAppVersion(): string {
  try {
    const pkgPath = path.resolve(__dirname, '..', 'package.json');
    const raw = fs.readFileSync(pkgPath, 'utf8');
    const parsed = JSON.parse(raw) as { version?: string };
    return typeof parsed.version === 'string' ? parsed.version : '1.0.0';
  } catch {
    return '1.0.0';
  }
}

export interface RouteResponse {
  statusCode: number;
  body: Record<string, unknown>;
}

export function resolveRoute(urlPath: string, method: string): RouteResponse {
  if (method !== 'GET') {
    return { statusCode: 405, body: { error: 'Method Not Allowed' } };
  }

  const [pathname, rawQuery = ''] = urlPath.split('?');

  if (pathname === '/health') {
    return {
      statusCode: 200,
      body: {
        status: 'ok',
        service: 'auy1102-pipeline-transversal',
        version: getAppVersion(),
        environment: process.env.NODE_ENV ?? 'development',
      },
    };
  }

  if (pathname === '/api/validate') {
    const params = new URLSearchParams(rawQuery);
    const rawName = params.get('name') ?? '';
    const safeName = escapeHtml(rawName.trim());
    const candidate = new CandidateName(safeName);
    const valid = candidate.isValidLength();

    return {
      statusCode: valid ? 200 : 400,
      body: {
        valid,
        sanitizedName: candidate.toString(),
        message: valid ? 'Valid input' : 'Name must be between 2 and 40 characters',
      },
    };
  }

  return { statusCode: 404, body: { error: 'Not Found' } };
}

export function createAppServer(): http.Server {
  return http.createServer((req, res) => {
    const result = resolveRoute(req.url ?? '/', req.method ?? 'GET');
    res.writeHead(result.statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(result.body));
  });
}
