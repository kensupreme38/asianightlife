import { createD1Client, type D1Client } from "@/lib/d1/client";

export async function createClient(): Promise<D1Client> {
  return createD1Client();
}
