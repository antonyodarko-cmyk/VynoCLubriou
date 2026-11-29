// URL e chave PÚBLICA (publishable/anon) do Supabase. São feitas para ficar visíveis no site;
// quem protege os dados são as regras do supabase.sql. NUNCA coloque aqui a chave secret/service_role.
// Se as variáveis do Netlify existirem, elas têm prioridade sobre os valores abaixo.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://jfsgxsnybyzwfuwszwri.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_fzfyEPQivlrmJyHbNYdnyA_J0a-PUC4";
