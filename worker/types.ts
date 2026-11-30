export interface WorkerBindings {
  DB: D1Database;
  ASSETS: Fetcher;
  APP_ENV?: string;
  ALLOWED_ORIGIN?: string;
  VISITOR_COOKIE_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
}

export interface AppEnv {
  Bindings: WorkerBindings;
}
