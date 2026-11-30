import { createAppServer } from './app';

export function startServer(port = Number(process.env.PORT ?? 3000)) {
  const server = createAppServer();
  server.listen(port, '0.0.0.0', () => {
    console.log(`AUY1102 service listening on port ${port}`);
  });

  const shutdown = (): void => {
    server.close();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);

  return server;
}

if (require.main === module) {
  startServer();
}
