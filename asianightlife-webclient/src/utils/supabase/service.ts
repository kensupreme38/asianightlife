import { createD1Client, type D1Client } from "@/lib/d1/client";

export async function createServiceRoleClient(): Promise<D1Client> {
  return createD1Client();
}

export async function createPublicAnonClient(): Promise<D1Client> {
  return createD1Client();
}
