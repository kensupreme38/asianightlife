import {
  FOLDER_PLACEHOLDER,
  isFolderPlaceholder,
  isStorageFolder,
} from "@/lib/media-paths";
import type { SupabaseClient } from "@supabase/supabase-js";

type StorageClient = Pick<SupabaseClient, "storage">;

/** List all object paths under a storage prefix (includes .keep placeholder). */
export async function listAllObjectPaths(
  supabase: StorageClient,
  folderPath: string
): Promise<string[]> {
  const { data, error } = await supabase.storage.from("admin-media").list(folderPath, { limit: 1000 });
  if (error) throw error;

  const paths: string[] = [];
  for (const entry of data || []) {
    if (!entry.name) continue;
    if (entry.name.startsWith(".") && !isFolderPlaceholder(entry.name)) continue;

    const entryPath = `${folderPath}/${entry.name}`;
    if (isStorageFolder(entry)) {
      const nested = await listAllObjectPaths(supabase, entryPath);
      paths.push(...nested);
    } else {
      paths.push(entryPath);
    }
  }
  return paths;
}

export function folderPlaceholderPath(folderPath: string): string {
  return `${folderPath}/${FOLDER_PLACEHOLDER}`;
}
