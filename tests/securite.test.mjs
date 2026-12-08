// Vérifie les règles de sécurité sur un vrai moteur PostgreSQL (PGlite) en simulant Supabase.
// Usage : npm test
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const ADMIN = '11111111-1111-1111-1111-111111111111', AUTRE = '22222222-2222-2222-2222-222222222222';
const db = new PGlite();
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth; create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
  insert into auth.users values ('${ADMIN}', 'admin@x.fr'), ('${AUTRE}', 'autre@x.fr');`);
await db.exec(readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8'));
await db.exec(readFileSync(new URL('../supabase/seed.sql', import.meta.url), 'utf8'));
await db.exec(`insert into public.admins values ('${ADMIN}', 'Admin Test')`);

let ok = 0;
const test = async (nom, role, uid, fn) => {
  await db.exec('begin'); await db.exec(`set local role ${role}`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid ?? '']);
  try { await fn(); ok++; console.log('  ✓ ' + nom); } finally { await db.exec('rollback'); }
};
const echoue = async (sql) => {
  await db.exec('savepoint s');
  try { await db.query(sql); } catch { await db.exec('rollback to savepoint s'); return; }
  throw new Error('Aurait dû échouer : ' + sql);
};
const n = async (sql) => (await db.query(sql)).rows.length;

await test('visiteur : lit les phases', 'anon', null, async () => assert.equal(await n('select 1 from public.phases'), 6));
await test('visiteur : ne peut rien modifier', 'anon', null, async () => {
  await echoue(`insert into public.phases (numero, titre) values (9, 'x')`);
  assert.equal(await n(`update public.phases set titre = 'x' returning id`), 0);
  assert.equal(await n(`delete from public.communiques returning id`), 0);
});
await test('compte non admin : ne peut rien modifier', 'authenticated', AUTRE, async () => {
  await echoue(`insert into public.communiques (titre) values ('x')`);
  assert.equal(await n(`update public.phases set statut = 'terminee' returning id`), 0);
  await echoue(`insert into public.admins values ('${AUTRE}', 'moi')`);
  assert.equal(await n('select 1 from public.journal_modifs'), 0);
});
await test('admin : crée, modifie, supprime', 'authenticated', ADMIN, async () => {
  await db.query(`insert into public.communiques (titre, contenu) values ('Test', 'x')`);
  assert.equal(await n(`update public.phases set statut = 'terminee' where numero = 1 returning id`), 1);
  assert.equal(await n(`delete from public.communiques where titre = 'Test' returning id`), 1);
  const j = (await db.query(`select pseudo, action from public.journal_modifs order by id`)).rows;
  assert.deepEqual(j.map((x) => x.action), ['INSERT', 'UPDATE', 'DELETE']);
  assert.equal(j[0].pseudo, 'Admin Test');
});
await test('admin : ne peut pas écrire directement dans le journal', 'authenticated', ADMIN, async () => {
  await echoue(`insert into public.journal_modifs (action, table_name) values ('x', 'y')`);
});
console.log(`\n${ok} tests réussis.`);
