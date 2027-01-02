// Browser stub: public user accounts are disabled after migrating off Supabase.
// All public data reads/writes go through Next.js API routes backed by Cloudflare D1.
const DISABLED_MSG = "Public user accounts are currently unavailable.";

export function createClient() {
  return {
    auth: {
      getUser: async () => ({ data: { user: null as any }, error: null }),
      getSession: async () => ({ data: { session: null as any }, error: null }),
      signOut: async () => ({ error: null }),
      signInWithPassword: async (_creds?: any) => ({ data: { user: null, session: null }, error: { message: DISABLED_MSG } }),
      signInWithOAuth: async (_opts?: any) => ({ data: { url: null }, error: { message: DISABLED_MSG } }),
      signUp: async (_creds?: any) => ({ data: { user: null, session: null }, error: { message: DISABLED_MSG } }),
      onAuthStateChange: (_cb?: any) => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    from: (_table: string) => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        neq: () => chain,
        in: () => chain,
        order: () => chain,
        limit: () => chain,
        single: async () => ({ data: null, error: { message: DISABLED_MSG } }),
        maybeSingle: async () => ({ data: null, error: null }),
        insert: () => chain,
        update: () => chain,
        delete: () => chain,
        then: (resolve: any) => Promise.resolve({ data: [], error: null }).then(resolve),
      };
      return chain;
    },
    storage: {
      listBuckets: async () => ({ data: [] as any[], error: null as any }),
      from: (_bucket: string) => ({
        upload: async (..._args: any[]) => ({ data: null as any, error: { message: DISABLED_MSG } }),
        getPublicUrl: (_path: string) => ({ data: { publicUrl: "" } }),
      }),
    },
  };
}
