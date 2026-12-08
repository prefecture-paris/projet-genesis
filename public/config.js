// Connexion à la base Supabase (voir README, « Base de données et administration »).
// L'URL et la clé « anon / publishable » sont publiques par conception : la sécurité
// est assurée par les règles de la base. Ne mettez JAMAIS la clé « service_role / secret ».
// Laisser vide = le site affiche le contenu de src/data/contenu.json.
window.HORIZON_CONFIG = {
  supabaseUrl: 'https://xukqzuelpltgpftdgxqb.supabase.co',
  supabaseAnonKey: 'sb_publishable_D8n6V1U9aJmOk5xpcf6bKw_utoAtlAL',
};
