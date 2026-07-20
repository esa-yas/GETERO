import fp from 'fastify-plugin';
import websocket from '@fastify/websocket';
import type { FastifyPluginAsync } from 'fastify';
import type { AccessTokenPayload } from '../plugins/auth.js';

/**
 * Lightweight websocket gateway for org-scoped realtime events.
 * Clients connect to `/ws` with `?token=<accessToken>&organizationId=<id>`.
 */
const websocketGateway: FastifyPluginAsync = async (app) => {
  await app.register(websocket);

  app.get('/ws', { websocket: true }, (socket, request) => {
    const query = request.query as { token?: string; organizationId?: string };
    let userId: string | null = null;
    let organizationId: string | null = query.organizationId ?? null;

    try {
      if (!query.token) {
        socket.send(JSON.stringify({ type: 'error', message: 'token required' }));
        socket.close();
        return;
      }
      const payload = app.jwt.verify<AccessTokenPayload>(query.token);
      if (payload.type !== 'access') {
        socket.send(JSON.stringify({ type: 'error', message: 'invalid token type' }));
        socket.close();
        return;
      }
      userId = payload.sub;
      organizationId = organizationId || payload.organizationId || null;
    } catch {
      socket.send(JSON.stringify({ type: 'error', message: 'unauthorized' }));
      socket.close();
      return;
    }

    socket.send(
      JSON.stringify({
        type: 'connected',
        userId,
        organizationId,
        message: 'Websocket gateway ready',
      }),
    );

    socket.on('message', (raw) => {
      let parsed: { type?: string; channel?: string } = {};
      try {
        parsed = JSON.parse(String(raw)) as { type?: string; channel?: string };
      } catch {
        socket.send(JSON.stringify({ type: 'error', message: 'invalid json' }));
        return;
      }

      if (parsed.type === 'ping') {
        socket.send(JSON.stringify({ type: 'pong', at: new Date().toISOString() }));
        return;
      }

      if (parsed.type === 'subscribe') {
        socket.send(
          JSON.stringify({
            type: 'subscribed',
            channel: parsed.channel ?? `org:${organizationId}`,
            organizationId,
          }),
        );
        return;
      }

      socket.send(JSON.stringify({ type: 'ack', received: parsed.type ?? 'unknown' }));
    });
  });
};

export default fp(websocketGateway, { name: 'websocket-gateway' });
