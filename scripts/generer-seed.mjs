// Génère supabase/seed.sql à partir de src/data/contenu.json (contenu actuel du site).
// Usage : node scripts/generer-seed.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const c = JSON.parse(readFileSync(new URL('../src/data/contenu.json', import.meta.url), 'utf8'));
const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => `array[${(a || []).map(q).join(', ')}]::text[]`;
const L = ['-- Données initiales générées depuis src/data/contenu.json — à exécuter après schema.sql', 'begin;'];
for (const p of c.phases) L.push(`insert into public.phases (numero, titre, periode, date_debut, date_fin, objectif, contexte, services, evenements_prevus, elements_publics, statut) values (${p.numero}, ${q(p.titre)}, ${q(p.periode)}, ${q(p.date_debut)}, ${q(p.date_fin)}, ${q(p.objectif)}, ${q(p.contexte)}, ${arr(p.services)}, ${q(p.evenements_prevus)}, ${q(p.elements_publics)}, ${q(p.statut)});`);
for (const l of c.lore) L.push(`insert into public.lore (titre, periode, categorie, contenu, ordre) values (${q(l.titre)}, ${q(l.periode)}, ${q(l.categorie)}, ${q(l.contenu)}, ${l.ordre});`);
for (const p of c.personnages) L.push(`insert into public.personnages (nom, titre, affiliation, role_scenario, statut, description, est_personnage_joueur, avertissement, ordre) values (${q(p.nom)}, ${q(p.titre)}, ${q(p.affiliation)}, ${q(p.role_scenario)}, ${q(p.statut)}, ${q(p.description)}, ${p.est_personnage_joueur}, ${q(p.avertissement)}, ${p.ordre});`);
for (const e of c.evenements) L.push(`insert into public.evenements (cle, titre, description, date_prevue, lieu, services, responsables, consignes, phase_numero, statut) values (${q(e.cle)}, ${q(e.titre)}, ${q(e.description)}, ${q(e.date_prevue)}, ${q(e.lieu)}, ${arr(e.services)}, ${q(e.responsables)}, ${q(e.consignes)}, ${e.phase_numero ?? 'null'}, ${q(e.statut)});`);
for (const m of c.communiques) L.push(`insert into public.communiques (reference, titre, chapo, contenu, categorie, emetteur, epingle, publie_le) values (${q(m.reference)}, ${q(m.titre)}, ${q(m.chapo)}, ${q(m.contenu)}, ${q(m.categorie)}, ${q(m.emetteur)}, ${m.epingle}, ${q(m.publie_le)});`);
L.push('commit;');
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), L.join('\n') + '\n');
console.log('supabase/seed.sql généré');

// Fichier unique à coller dans Supabase > SQL Editor : schéma + données initiales
const schema = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
writeFileSync(new URL('../supabase/installation.sql', import.meta.url), schema + '\n' + L.join('\n') + '\n');
console.log('supabase/installation.sql généré');
