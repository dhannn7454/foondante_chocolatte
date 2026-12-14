import { isSupabaseConfigured, isDemoMode } from "../mode";
import { demoRepository, type DemoRepository } from "./demo-store";
import { supabaseRepository, type SupabaseRepository } from "./supabase-repo";

export type Repository = DemoRepository | SupabaseRepository;

export async function getRepository(): Promise<Repository> {
  return isSupabaseConfigured ? supabaseRepository : demoRepository;
}

export { isDemoMode, isSupabaseConfigured };
