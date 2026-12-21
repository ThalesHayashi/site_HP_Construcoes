import type { RequestHandler } from "msw";

/** Handlers MSW partilhados. Nos testes, use `server.use(...)` para casos específicos. */
export const handlers: RequestHandler[] = [];
