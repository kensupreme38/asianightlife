import { createD1Client, type D1Client } from "@/lib/d1/client";

export async function createVenuesReader(): Promise<D1Client> {
  return createD1Client();
}
