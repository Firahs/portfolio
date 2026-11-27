import { createClient, type Client } from '@libsql/client';
import { cacheTag } from 'next/cache';
import path from 'node:path';
import fs from 'node:fs';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import * as OTPAuth from 'otpauth';

import { profile as initialProfile } from '../data/profile';
import { projects as initialProjects } from '../data/projects';
import { research as initialResearch } from '../data/research';
import { education as initialEducation } from '../data/education';
import { certifications as initialCertifications } from '../data/certifications';
import { skillCategories as initialSkillCategories, defaultSkillMatrixProfiles, defaultSkillsetSettings } from '../data/skills';
import { achievements as initialAchievements } from '../data/achievements';
import { activities as initialActivities } from '../data/activities';
import { galleryItems as initialGalleryItems } from '../data/gallery';
import { blogPosts as initialBlogPosts } from '../data/blog';

export interface AsyncPreparedStatement {
  get: (...args: any[]) => Promise<any>;
  all: (...args: any[]) => Promise<any[]>;
  run: (...args: any[]) => Promise<{ changes: number; lastInsertRowid: number | bigint | undefined }>;
}

export interface AsyncDb {
  exec: (sql: string) => Promise<void>;
  prepare: (sql: string) => AsyncPreparedStatement;
}

function createLibsqlClient(): Client {
  const remoteUrl =
    process.env.TURSO_DATABASE_URL ||
    process.env.TURSO_URL ||
    process.env.STORAGE_DATABASE_URL ||
    process.env.STORAGE_URL;
  const authToken =
    process.env.TURSO_AUTH_TOKEN ||
    process.env.STORAGE_AUTH_TOKEN;

  if (remoteUrl) {
    return createClient({
      url: remoteUrl,
      authToken: authToken || undefined,
    });
  }

  if (process.env.VERCEL) {
    throw new Error('Database URL is not configured (missing TURSO_DATABASE_URL / STORAGE_URL)');
  }

  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const localDbPath = path.join(dataDir, 'portfolio.db');
  return createClient({
    url: `file:${localDbPath}`,
  });
}

function wrapClient(client: Client): AsyncDb {
  return {
    exec: async (sql: string) => {
      await client.executeMultiple(sql);
    },
    prepare: (sql: string) => ({
      get: async (...args: any[]) => {
        const res = await client.execute({ sql, args });
        const row = res.rows[0];
        return row ? { ...row } : undefined;
      },
      all: async (...args: any[]) => {
        const res = await client.execute({ sql, args });
        return res.rows.map((r) => ({ ...r }));
      },
      run: async (...args: any[]) => {
        const res = await client.execute({ sql, args });
        return {
          changes: res.rowsAffected ?? 0,
          lastInsertRowid: res.lastInsertRowid,
        };
      },
    }),
  };
}

let dbInstance: AsyncDb | null = null;
let initPromise: Promise<AsyncDb> | null = null;

export async function getDb(): Promise<AsyncDb> {
  if (dbInstance) return dbInstance;
  if (!initPromise) {
    initPromise = (async () => {
      const client = createLibsqlClient();
      const db = wrapClient(client);
      if (!process.env.TURSO_DATABASE_URL && !process.env.TURSO_URL && !process.env.STORAGE_DATABASE_URL && !process.env.STORAGE_URL) {
        try {
          await db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;');
        } catch {}
      }
      const existing = await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='admin_users'").get();
      if (!existing) {
        await initSchema(db);
        await seedInitialData(db);
      } else {
        // Ensure admin user exists even if schema was created empty
        const adminCount = await db.prepare('SELECT count(*) as c FROM admin_users').get() as { c: number } | undefined;
        if (!adminCount || Number(adminCount.c) === 0) {
          await initSchema(db);
          await seedInitialData(db);
        } else if (process.env.ADMIN_PASSWORD) {
          const pwdChanged = await db.prepare("SELECT 1 FROM audit_logs WHERE action = 'PASSWORD_CHANGED' LIMIT 1").get();
          if (!pwdChanged) {
            const adminRow = await db.prepare('SELECT password_hash FROM admin_users WHERE id = ?').get('admin-1') as { password_hash?: string } | undefined;
            if (adminRow?.password_hash && !bcrypt.compareSync(process.env.ADMIN_PASSWORD, adminRow.password_hash)) {
              const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, bcrypt.genSaltSync(12));
              await db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?')
                .run(hash, new Date().toISOString(), 'admin-1');
            }
          }
        }
      }
      dbInstance = db;
      return db;
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function initSchema(db: AsyncDb) {
  // Admin users table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      mfa_enabled INTEGER NOT NULL DEFAULT 0,
      mfa_secret TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Sessions table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES admin_users(id) ON DELETE CASCADE
    );
  `);

  // Login rate limiting table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS login_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ip_address TEXT NOT NULL,
      attempted_at INTEGER NOT NULL,
      success INTEGER NOT NULL
    );
  `);

  // Profile table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS profile (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      first_name TEXT,
      middle_name TEXT,
      last_name TEXT,
      title TEXT NOT NULL,
      eyebrow TEXT NOT NULL,
      tagline TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      location TEXT,
      university TEXT,
      department TEXT,
      github TEXT,
      linkedin TEXT,
      tryhackme TEXT,
      website TEXT,
      cv_url TEXT,
      portrait TEXT,
      about_heading TEXT,
      about_subheading TEXT,
      about_description TEXT,
      about_philosophy TEXT,
      about_highlights TEXT,
      terminal_lines TEXT,
      focus_areas TEXT,
      updated_at TEXT NOT NULL
    );
  `);

  // Safe migration for terminal_lines and focus_areas on existing databases
  const profileCols = await db.prepare('PRAGMA table_info(profile)').all() as any[];
  const colNames = new Set(profileCols.map((c) => c.name));
  if (!colNames.has('terminal_lines')) {
    await db.exec('ALTER TABLE profile ADD COLUMN terminal_lines TEXT;');
  }
  if (!colNames.has('focus_areas')) {
    await db.exec('ALTER TABLE profile ADD COLUMN focus_areas TEXT;');
  }

  // Stats table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS stats (
      id TEXT PRIMARY KEY,
      icon TEXT NOT NULL,
      value TEXT NOT NULL,
      label TEXT NOT NULL,
      sublabel TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Tech Stack table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tech_stack (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      tag TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Currently Exploring table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS currently_exploring (
      id TEXT PRIMARY KEY,
      item TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Projects table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT,
      description TEXT NOT NULL,
      long_description TEXT,
      tech_stack TEXT NOT NULL,
      category TEXT NOT NULL,
      github TEXT,
      live_demo TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      highlights TEXT NOT NULL,
      image_url TEXT,
      created_at TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Research table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS research (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      abstract TEXT NOT NULL,
      domain TEXT NOT NULL,
      status TEXT NOT NULL,
      affiliation TEXT NOT NULL,
      date TEXT NOT NULL,
      keywords TEXT NOT NULL,
      venue TEXT,
      paper_url TEXT,
      pdf_url TEXT,
      github_url TEXT,
      thumbnail_url TEXT,
      featured INTEGER NOT NULL DEFAULT 1,
      description TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);
  try { await db.exec('ALTER TABLE research ADD COLUMN pdf_url TEXT;'); } catch {}
  try { await db.exec('ALTER TABLE research ADD COLUMN github_url TEXT;'); } catch {}
  try { await db.exec('ALTER TABLE research ADD COLUMN thumbnail_url TEXT;'); } catch {}
  try { await db.exec('ALTER TABLE research ADD COLUMN featured INTEGER NOT NULL DEFAULT 1;'); } catch {}
  try { await db.exec('ALTER TABLE research ADD COLUMN description TEXT;'); } catch {}

  // Publications table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS publications (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      authors TEXT NOT NULL,
      journal_conference TEXT NOT NULL,
      publisher TEXT,
      year TEXT NOT NULL,
      publication_date TEXT,
      doi TEXT,
      abstract TEXT,
      paper_url TEXT,
      pdf_url TEXT,
      type TEXT NOT NULL DEFAULT 'Conference',
      status TEXT NOT NULL DEFAULT 'Published',
      featured INTEGER NOT NULL DEFAULT 1,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT
    );
  `);

  // Research Settings table (Google Scholar & Featured limits)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS research_settings (
      id TEXT PRIMARY KEY,
      scholar_url TEXT,
      scholar_enabled INTEGER NOT NULL DEFAULT 1,
      scholar_button_text TEXT DEFAULT 'Google Scholar Profile',
      featured_research_limit INTEGER NOT NULL DEFAULT 4,
      featured_publications_limit INTEGER NOT NULL DEFAULT 2,
      updated_at TEXT
    );
  `);
  await db.exec(`
    INSERT OR IGNORE INTO research_settings (id, scholar_url, scholar_enabled, scholar_button_text, featured_research_limit, featured_publications_limit, updated_at)
    VALUES ('main', '', 1, 'Google Scholar Profile', 4, 2, datetime('now'));
  `);

  // Education table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS education (
      id TEXT PRIMARY KEY,
      degree TEXT NOT NULL,
      institution TEXT NOT NULL,
      department TEXT,
      duration TEXT NOT NULL,
      cgpa TEXT,
      status TEXT NOT NULL,
      description TEXT,
      coursework TEXT NOT NULL,
      logo TEXT,
      website TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Safe migration for education logo and website on existing databases
  try { await db.exec('ALTER TABLE education ADD COLUMN logo TEXT;'); } catch {}
  try { await db.exec('ALTER TABLE education ADD COLUMN website TEXT;'); } catch {}

  // Certifications table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS certifications (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      organization TEXT NOT NULL,
      issue_date TEXT NOT NULL,
      credential_id TEXT,
      credential_url TEXT,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT,
      org_logo TEXT,
      featured INTEGER NOT NULL DEFAULT 1,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);
  try { await db.exec('ALTER TABLE certifications ADD COLUMN org_logo TEXT;'); } catch {}
  try { await db.exec('ALTER TABLE certifications ADD COLUMN featured INTEGER NOT NULL DEFAULT 1;'); } catch {}

  // Skills table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      skills_list TEXT NOT NULL,
      proficiency INTEGER NOT NULL DEFAULT 85,
      icon TEXT DEFAULT 'shield',
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);
  try { await db.exec('ALTER TABLE skills ADD COLUMN proficiency INTEGER NOT NULL DEFAULT 85;'); } catch {}
  try { await db.exec('ALTER TABLE skills ADD COLUMN icon TEXT DEFAULT "shield";'); } catch {}

  // Skill Matrix Profiles table (for Radar Chart profiles)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS skill_matrix_profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role_title TEXT,
      description TEXT,
      metrics TEXT NOT NULL,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Skillset Settings table (for section toggles)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS skillset_settings (
      id TEXT PRIMARY KEY,
      matrix_enabled INTEGER NOT NULL DEFAULT 1,
      domains_enabled INTEGER NOT NULL DEFAULT 1,
      tech_stack_enabled INTEGER NOT NULL DEFAULT 1,
      exploring_enabled INTEGER NOT NULL DEFAULT 1,
      default_profile_id TEXT NOT NULL DEFAULT 'foundational'
    );
  `);

  // Achievements table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      organization TEXT NOT NULL,
      role TEXT NOT NULL,
      date TEXT NOT NULL,
      category TEXT NOT NULL,
      badge TEXT,
      description TEXT NOT NULL,
      org_logo TEXT,
      image_url TEXT,
      certificate_url TEXT,
      order_index INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1
    );
  `);

  // Migrate achievements table if existing columns are missing
  try {
    const tableInfo = await db.prepare("PRAGMA table_info(achievements)").all() as any[];
    const colNames = tableInfo.map((c) => c.name);
    if (!colNames.includes('org_logo')) {
      await db.exec('ALTER TABLE achievements ADD COLUMN org_logo TEXT;');
    }
    if (!colNames.includes('certificate_url')) {
      await db.exec('ALTER TABLE achievements ADD COLUMN certificate_url TEXT;');
    }
    if (!colNames.includes('is_visible')) {
      await db.exec('ALTER TABLE achievements ADD COLUMN is_visible INTEGER NOT NULL DEFAULT 1;');
    }
  } catch (e) {
    console.error('Migration error on achievements:', e);
  }

  // Activities & Leadership table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      organization TEXT NOT NULL,
      role TEXT NOT NULL,
      duration TEXT NOT NULL,
      description TEXT NOT NULL,
      org_logo TEXT,
      image_url TEXT,
      website_url TEXT,
      badge TEXT,
      order_index INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1
    );
  `);

  // Gallery table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      src TEXT NOT NULL,
      caption TEXT NOT NULL,
      date TEXT NOT NULL,
      location TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      order_index INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1
    );
  `);

  // Migrate gallery table columns if missing
  try {
    const tableInfo = await db.prepare("PRAGMA table_info(gallery)").all() as any[];
    const colNames = tableInfo.map((c) => c.name);
    if (!colNames.includes('featured')) {
      await db.exec('ALTER TABLE gallery ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;');
    }
    if (!colNames.includes('is_published')) {
      await db.exec('ALTER TABLE gallery ADD COLUMN is_published INTEGER NOT NULL DEFAULT 1;');
    }
  } catch (e) {
    console.error('Migration error on gallery:', e);
  }

  // Gallery categories table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS gallery_categories (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      icon TEXT,
      order_index INTEGER NOT NULL DEFAULT 0
    );
  `);

  // Blog table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS blog (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      read_time TEXT NOT NULL,
      tags TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      featured_image TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      external_url TEXT,
      order_index INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Migrate blog table columns if missing
  try {
    const tableInfo = await db.prepare("PRAGMA table_info(blog)").all() as any[];
    const colNames = tableInfo.map((c) => c.name);
    if (!colNames.includes('featured')) {
      await db.exec('ALTER TABLE blog ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;');
    }
    if (!colNames.includes('external_url')) {
      await db.exec('ALTER TABLE blog ADD COLUMN external_url TEXT;');
    }
    if (!colNames.includes('order_index')) {
      await db.exec('ALTER TABLE blog ADD COLUMN order_index INTEGER NOT NULL DEFAULT 0;');
    }
  } catch (e) {
    console.error('Migration error on blog:', e);
  }

  // Contact Messages table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      ip_address TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Audit Logs table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      actor TEXT NOT NULL,
      ip_address TEXT,
      details TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

async function seedInitialData(db: AsyncDb) {
  // 1. Seed Admin User
  const userCheck = await db.prepare('SELECT count(*) as cnt FROM admin_users').get() as { cnt: number };
  if (userCheck.cnt === 0) {
    const adminUser = process.env.ADMIN_USERNAME || 'mr_m33k';
    const isProd = process.env.NODE_ENV === 'production';
    const adminPass =
      process.env.ADMIN_PASSWORD ||
      (isProd ? crypto.randomBytes(24).toString('base64url') : 'Admin@Sec2026!');
    if (isProd && !process.env.ADMIN_PASSWORD) {
      console.warn('[SECURITY] ADMIN_PASSWORD is not set in production; generated a random one-time bootstrap password.');
    }
    const salt = bcrypt.genSaltSync(12);
    const hash = bcrypt.hashSync(adminPass, salt);
    const now = new Date().toISOString();

    await db.prepare(`
      INSERT INTO admin_users (id, username, password_hash, role, mfa_enabled, created_at, updated_at)
      VALUES (?, ?, ?, 'admin', 0, ?, ?)
    `).run('admin-1', adminUser, hash, now, now);

    await logAuditDirect(db, 'SYSTEM_INIT', 'system', '127.0.0.1', 'Initialized default admin user.');
  }

  // 2. Seed Profile
  const profileCheck = await db.prepare('SELECT count(*) as cnt FROM profile').get() as { cnt: number };
  if (profileCheck.cnt === 0) {
    const now = new Date().toISOString();
    await db.prepare(`
      INSERT INTO profile (
        id, name, first_name, middle_name, last_name, title, eyebrow, tagline,
        email, phone, location, university, department,
        github, linkedin, tryhackme, website, cv_url, portrait,
        about_heading, about_subheading, about_description, about_philosophy, about_highlights,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'main',
      initialProfile.name,
      initialProfile.firstName,
      initialProfile.middleName,
      initialProfile.lastName,
      initialProfile.title,
      initialProfile.eyebrow,
      initialProfile.tagline,
      initialProfile.email,
      initialProfile.phone,
      initialProfile.location,
      initialProfile.university,
      initialProfile.department,
      initialProfile.social.github,
      initialProfile.social.linkedin,
      initialProfile.social.tryhackme,
      initialProfile.social.website,
      initialProfile.cvUrl,
      initialProfile.portrait,
      initialProfile.about.heading,
      initialProfile.about.subheading,
      JSON.stringify(initialProfile.about.description),
      initialProfile.about.philosophy,
      JSON.stringify(initialProfile.about.highlights),
      now
    );
  }

  // 3. Seed Stats
  const statsCheck = await db.prepare('SELECT count(*) as cnt FROM stats').get() as { cnt: number };
  if (statsCheck.cnt === 0) {
    const insertStat = db.prepare('INSERT INTO stats (id, icon, value, label, sublabel, order_index) VALUES (?, ?, ?, ?, ?, ?)');
    for (let idx = 0; idx < initialProfile.stats.length; idx++) {
      const s = initialProfile.stats[idx];
      await insertStat.run(`stat-${idx + 1}`, s.icon, s.value, s.label, s.sublabel, idx);
    }
  }

  // 4. Seed Tech Stack
  const techCheck = await db.prepare('SELECT count(*) as cnt FROM tech_stack').get() as { cnt: number };
  if (techCheck.cnt === 0) {
    const insertTech = db.prepare('INSERT INTO tech_stack (id, name, color, tag, order_index) VALUES (?, ?, ?, ?, ?)');
    for (let idx = 0; idx < initialProfile.techStack.length; idx++) {
      const t = initialProfile.techStack[idx];
      await insertTech.run(`tech-${idx + 1}`, t.name, t.color, t.tag, idx);
    }
  }

  // 5. Seed Currently Exploring
  const expCheck = await db.prepare('SELECT count(*) as cnt FROM currently_exploring').get() as { cnt: number };
  if (expCheck.cnt === 0) {
    const insertExp = db.prepare('INSERT INTO currently_exploring (id, item, order_index) VALUES (?, ?, ?)');
    for (let idx = 0; idx < initialProfile.currentlyExploring.length; idx++) {
      const item = initialProfile.currentlyExploring[idx];
      await insertExp.run(`exp-${idx + 1}`, item, idx);
    }
  }

  // 6. Seed Projects
  const projCheck = await db.prepare('SELECT count(*) as cnt FROM projects').get() as { cnt: number };
  if (projCheck.cnt === 0) {
    const insertProj = db.prepare(`
      INSERT INTO projects (
        id, title, subtitle, description, long_description,
        tech_stack, category, github, live_demo, featured, highlights, created_at, order_index
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialProjects.length; idx++) {
      const p = initialProjects[idx];
      await insertProj.run(
        p.id,
        p.title,
        p.subtitle,
        p.description,
        p.longDescription || null,
        JSON.stringify(p.techStack),
        p.category,
        p.github || null,
        p.liveDemo || null,
        p.featured ? 1 : 0,
        JSON.stringify(p.highlights),
        new Date().toISOString(),
        idx
      );
    }
  }

  // 7. Seed Research
  const resCheck = await db.prepare('SELECT count(*) as cnt FROM research').get() as { cnt: number };
  if (resCheck.cnt === 0) {
    const insertRes = db.prepare(`
      INSERT INTO research (
        id, title, abstract, domain, status, affiliation, date, keywords, venue, paper_url, order_index
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialResearch.length; idx++) {
      const r = initialResearch[idx];
      await insertRes.run(
        r.id,
        r.title,
        r.abstract,
        r.domain,
        r.status,
        r.affiliation,
        r.date,
        JSON.stringify(r.keywords),
        r.venue || null,
        r.paperUrl || null,
        idx
      );
    }
  }

  // 8. Seed Education
  const eduCheck = await db.prepare('SELECT count(*) as cnt FROM education').get() as { cnt: number };
  if (eduCheck.cnt === 0) {
    const insertEdu = db.prepare(`
      INSERT INTO education (
        id, degree, institution, department, duration, cgpa, status, description, coursework, order_index
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialEducation.length; idx++) {
      const e = initialEducation[idx];
      await insertEdu.run(
        e.id,
        e.degree,
        e.institution,
        e.department,
        e.duration,
        e.cgpa || null,
        e.status,
        e.description || null,
        JSON.stringify(e.coursework),
        idx
      );
    }
  }

  // 9. Seed Certifications
  const certCheck = await db.prepare('SELECT count(*) as cnt FROM certifications').get() as { cnt: number };
  if (certCheck.cnt === 0) {
    const insertCert = db.prepare(`
      INSERT INTO certifications (
        id, name, organization, issue_date, credential_id, credential_url, category, description, order_index
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialCertifications.length; idx++) {
      const c = initialCertifications[idx];
      await insertCert.run(
        c.id,
        c.name,
        c.organization,
        c.issueDate,
        c.credentialId || null,
        c.credentialUrl || null,
        c.category,
        c.description,
        idx
      );
    }
  }

  // 10. Seed Skills & Update Defaults
  const skillsCheck = await db.prepare('SELECT count(*) as cnt FROM skills').get() as { cnt: number };
  if (skillsCheck.cnt === 0) {
    const insertSkill = db.prepare(`
      INSERT INTO skills (id, name, description, skills_list, proficiency, icon, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialSkillCategories.length; idx++) {
      const s = initialSkillCategories[idx];
      await insertSkill.run(s.id, s.name, s.description, JSON.stringify(s.skills), s.proficiency ?? 85, s.icon || 'shield', idx);
    }
  } else {
    // Update existing categories with proficiency, icon, and refined domain names if default
    const updateDefaultSkill = db.prepare(`
      UPDATE skills SET name = ?, proficiency = ?, icon = ? WHERE id = ?
    `);
    try {
      await updateDefaultSkill.run('Web Security & VAPT', 92, 'shield', 'security-testing');
      await updateDefaultSkill.run('Security Tools & Scanners', 90, 'wrench', 'security-tools');
      await updateDefaultSkill.run('Programming & Scripting', 88, 'code', 'programming');
      await updateDefaultSkill.run('Infrastructure & Systems', 85, 'server', 'infrastructure');
      await updateDefaultSkill.run('Digital Forensics & Incident Response', 82, 'search', 'forensics');
    } catch {}
  }

  // 10b. Seed Skill Matrix Profiles
  const matrixCheck = await db.prepare('SELECT count(*) as cnt FROM skill_matrix_profiles').get() as { cnt: number };
  if (matrixCheck.cnt === 0) {
    const insertProfile = db.prepare(`
      INSERT INTO skill_matrix_profiles (id, name, role_title, description, metrics, order_index)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < defaultSkillMatrixProfiles.length; idx++) {
      const p = defaultSkillMatrixProfiles[idx];
      await insertProfile.run(p.id, p.name, p.roleTitle || '', p.description || '', JSON.stringify(p.metrics), p.orderIndex ?? idx);
    }
  }

  // 10c. Seed Skillset Settings
  const settingsCheck = await db.prepare('SELECT count(*) as cnt FROM skillset_settings').get() as { cnt: number };
  if (settingsCheck.cnt === 0) {
    await db.prepare(`
      INSERT INTO skillset_settings (id, matrix_enabled, domains_enabled, tech_stack_enabled, exploring_enabled, default_profile_id)
      VALUES ('main', 1, 1, 1, 1, 'foundational')
    `).run();
  }

  // 11. Seed Achievements
  const achCheck = await db.prepare('SELECT count(*) as cnt FROM achievements').get() as { cnt: number };
  if (achCheck.cnt === 0) {
    const insertAch = db.prepare(`
      INSERT INTO achievements (
        id, title, organization, role, date, category, badge, description, org_logo, image_url, certificate_url, order_index, is_visible
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialAchievements.length; idx++) {
      const a = initialAchievements[idx];
      await insertAch.run(
        a.id,
        a.title,
        a.organization,
        a.role || '',
        a.date,
        a.category || 'CTF Competition',
        a.badge || null,
        a.description,
        a.org_logo || null,
        a.image_url || null,
        a.certificate_url || null,
        a.order_index ?? idx,
        a.is_visible ?? 1
      );
    }
  } else {
    // Migrate existing DB achievements if needed: update logo / URLs for competitive items
    try {
      await db.prepare(`UPDATE achievements SET org_logo = '/images/tryhackme_icon.png', image_url = '/certificates/certificate_tryhackme.png', certificate_url = 'https://tryhackme.com/p/Mr.M33k' WHERE id = 'tryhackme-top3' AND (org_logo IS NULL OR org_logo = '')`).run();
      await db.prepare(`UPDATE achievements SET org_logo = '/images/cyberbangla_icon.png', image_url = '/certificates/certificate_cyberwarfare.png', certificate_url = '/certificates/certificate_cyberwarfare.png' WHERE id = 'cyberbangla-vapt-top' AND (org_logo IS NULL OR org_logo = '')`).run();
      await db.prepare(`UPDATE achievements SET is_visible = 1 WHERE is_visible IS NULL`).run();
    } catch {}
  }

  // 11b. Seed Activities & Leadership
  const actCheck = await db.prepare('SELECT count(*) as cnt FROM activities').get() as { cnt: number };
  if (actCheck.cnt === 0) {
    const insertAct = db.prepare(`
      INSERT INTO activities (
        id, title, organization, role, duration, description, org_logo, image_url, website_url, badge, order_index, is_visible
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialActivities.length; idx++) {
      const act = initialActivities[idx];
      await insertAct.run(
        act.id,
        act.title,
        act.organization,
        act.role,
        act.duration,
        act.description,
        act.org_logo || null,
        act.image_url || null,
        act.website_url || null,
        act.badge || null,
        act.order_index ?? idx,
        act.is_visible ?? 1
      );
    }

    // Remove leadership items from achievements table since they now live exclusively in activities
    try {
      await db.prepare(`DELETE FROM achievements WHERE id IN ('iucsc-press-secretary', 'hacktolive-ambassador')`).run();
    } catch {}
  }

  // 12a. Seed Gallery Categories
  const catCheck = await db.prepare('SELECT count(*) as cnt FROM gallery_categories').get() as { cnt: number };
  if (catCheck.cnt === 0) {
    const defaultCats = [
      { id: 'cat-personal', name: 'Personal', slug: 'personal', icon: 'User', order_index: 0 },
      { id: 'cat-university', name: 'University Life', slug: 'university-life', icon: 'GraduationCap', order_index: 1 },
      { id: 'cat-events', name: 'Events', slug: 'events', icon: 'Calendar', order_index: 2 },
      { id: 'cat-cyber', name: 'Cybersecurity Events', slug: 'cybersecurity-events', icon: 'Shield', order_index: 3 },
      { id: 'cat-team', name: 'Team & Community', slug: 'team-community', icon: 'Users', order_index: 4 },
      { id: 'cat-travel', name: 'Travel', slug: 'travel', icon: 'MapPin', order_index: 5 },
    ];
    const insertCat = db.prepare(`
      INSERT INTO gallery_categories (id, name, slug, icon, order_index)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const c of defaultCats) {
      await insertCat.run(c.id, c.name, c.slug, c.icon, c.order_index);
    }
  }

  // 12b. Seed / Update Gallery Items
  const galCheck = await db.prepare('SELECT count(*) as cnt FROM gallery').get() as { cnt: number };
  if (galCheck.cnt === 0) {
    const insertGal = db.prepare(`
      INSERT INTO gallery (id, title, category, src, caption, date, location, featured, order_index, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (let idx = 0; idx < initialGalleryItems.length; idx++) {
      const g = initialGalleryItems[idx];
      await insertGal.run(g.id, g.title, g.category, g.src, g.caption, g.date, g.location || null, idx === 0 ? 1 : 0, idx, 1);
    }
  } else {
    try {
      await db.prepare(`UPDATE gallery SET is_published = 1 WHERE is_published IS NULL`).run();
      await db.prepare(`UPDATE gallery SET featured = 0 WHERE featured IS NULL`).run();
    } catch {}
  }

  // 13. Seed Blog Posts
  const insertBlog = db.prepare(`
    INSERT OR IGNORE INTO blog (
      id, slug, title, summary, content, category, date, read_time, tags, status, featured_image, featured, external_url, order_index, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const now = new Date().toISOString();
  for (let idx = 0; idx < initialBlogPosts.length; idx++) {
    const b = initialBlogPosts[idx];
    await insertBlog.run(
      b.id,
      b.slug,
      b.title,
      b.summary,
      JSON.stringify(b.content),
      b.category,
      b.date,
      b.readTime,
      JSON.stringify(b.tags),
      b.status || 'published',
      b.featuredImage || null,
      b.featured ? 1 : 0,
      b.externalUrl || null,
      b.orderIndex ?? idx,
      now,
      now
    );
  }
  // If mcp article exists, make sure it is marked featured
  try {
    await db.prepare(`UPDATE blog SET featured = 1 WHERE id = 'mcp-security-threat-model'`).run();
  } catch {}
}

async function logAuditDirect(db: AsyncDb, action: string, actor: string, ip: string, details: string) {
  try {
    await db.prepare(`
      INSERT INTO audit_logs (action, actor, ip_address, details, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(action, actor, ip, details, new Date().toISOString());
  } catch (err) {
    console.error('Failed to log audit:', err);
  }
}

export async function logAudit(action: string, actor: string, ip: string, details: string) {
  const db = await getDb();
  await logAuditDirect(db, action, actor, ip, details);
}

// ======================== AUTH & SECURITY HELPERS ========================

export async function recordLoginAttempt(ip: string, success: boolean) {
  const db = await getDb();
  await db.prepare(`
    INSERT INTO login_attempts (ip_address, attempted_at, success)
    VALUES (?, ?, ?)
  `).run(ip, Date.now(), success ? 1 : 0);
}

export async function isIpRateLimited(ip: string): Promise<boolean> {
  const db = await getDb();
  const fifteenMinutesAgo = Date.now() - 15 * 60 * 1000;
  const row = await db.prepare(`
    SELECT count(*) as cnt FROM login_attempts
    WHERE ip_address = ? AND success = 0 AND attempted_at > ?
  `).get(ip, fifteenMinutesAgo) as { cnt: number };

  return row ? row.cnt >= 5 : false;
}

export async function createSession(userId: string, ip: string, userAgent: string): Promise<string> {
  const db = await getDb();
  const sessionId = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  const now = new Date().toISOString();

  // Clean expired sessions
  await db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());

  await db.prepare(`
    INSERT INTO sessions (id, user_id, expires_at, ip_address, user_agent, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(sessionId, userId, expiresAt, ip, userAgent, now);

  return sessionId;
}

export async function verifySession(sessionId: string): Promise<{ user: { id: string; username: string; role: string; mfa_enabled: number } } | null> {
  if (!sessionId) return null;
  const db = await getDb();

  const row = await db.prepare(`
    SELECT s.id as session_id, s.expires_at, u.id as user_id, u.username, u.role, u.mfa_enabled
    FROM sessions s
    JOIN admin_users u ON s.user_id = u.id
    WHERE s.id = ? AND s.expires_at > ?
  `).get(sessionId, Date.now()) as any;

  if (!row) return null;

  return {
    user: {
      id: row.user_id,
      username: row.username,
      role: row.role,
      mfa_enabled: row.mfa_enabled,
    },
  };
}

export async function deleteSession(sessionId: string) {
  if (!sessionId) return;
  const db = await getDb();
  await db.prepare('DELETE FROM sessions WHERE id = ?').run(sessionId);
}

// ======================== PUBLIC DATA FETCHING ========================

export async function getPublicData() {
  'use cache';
  cacheTag('public-data');
  const db = await getDb();

  // Profile
  const profileRow = await db.prepare('SELECT * FROM profile WHERE id = ?').get('main') as any;
  const profile = profileRow
    ? {
        name: profileRow.name,
        firstName: profileRow.first_name,
        middleName: profileRow.middle_name,
        lastName: profileRow.last_name,
        title: profileRow.title,
        eyebrow: profileRow.eyebrow,
        tagline: profileRow.tagline,
        email: profileRow.email,
        phone: profileRow.phone,
        location: profileRow.location,
        university: profileRow.university,
        department: profileRow.department,
        social: {
          github: profileRow.github,
          linkedin: profileRow.linkedin,
          tryhackme: profileRow.tryhackme,
          website: profileRow.website,
          email: `mailto:${profileRow.email}`,
        },
        cvUrl: profileRow.cv_url,
        portrait: profileRow.portrait,
        terminalLines: profileRow.terminal_lines ? JSON.parse(profileRow.terminal_lines) : undefined,
        focusAreas: profileRow.focus_areas ? JSON.parse(profileRow.focus_areas) : undefined,
        about: {
          heading: profileRow.about_heading,
          subheading: profileRow.about_subheading,
          description: profileRow.about_description ? JSON.parse(profileRow.about_description) : [],
          philosophy: profileRow.about_philosophy,
          highlights: profileRow.about_highlights ? JSON.parse(profileRow.about_highlights) : [],
        },
      }
    : initialProfile;

  // Stats
  const statsRows = await db.prepare('SELECT * FROM stats ORDER BY order_index ASC').all() as any[];
  const stats = statsRows.map((s) => ({
    icon: s.icon,
    value: s.value,
    label: s.label,
    sublabel: s.sublabel,
  }));

  // Tech Stack
  const techRows = await db.prepare('SELECT * FROM tech_stack ORDER BY order_index ASC').all() as any[];
  const techStack = techRows.map((t) => ({
    name: t.name,
    color: t.color,
    tag: t.tag,
  }));

  // Currently Exploring
  const expRows = await db.prepare('SELECT * FROM currently_exploring ORDER BY order_index ASC').all() as any[];
  const currentlyExploring = expRows.map((e) => e.item);

  // Projects
  const projectRows = await db.prepare('SELECT * FROM projects ORDER BY order_index ASC').all() as any[];
  const projects = projectRows.map((p) => ({
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    description: p.description,
    longDescription: p.long_description,
    techStack: p.tech_stack ? JSON.parse(p.tech_stack) : [],
    category: p.category,
    github: p.github,
    liveDemo: p.live_demo,
    featured: Boolean(p.featured),
    highlights: p.highlights ? JSON.parse(p.highlights) : [],
    imageUrl: p.image_url,
  }));

  // Research
  const researchRows = await db.prepare('SELECT * FROM research ORDER BY order_index ASC').all() as any[];
  const research = researchRows.map((r) => ({
    id: r.id,
    title: r.title,
    abstract: r.abstract,
    description: r.description || r.abstract,
    domain: r.domain,
    status: r.status,
    affiliation: r.affiliation,
    date: r.date,
    keywords: r.keywords ? (typeof r.keywords === 'string' ? JSON.parse(r.keywords) : r.keywords) : [],
    venue: r.venue,
    paperUrl: r.paper_url,
    pdfUrl: r.pdf_url,
    githubUrl: r.github_url,
    thumbnailUrl: r.thumbnail_url,
    featured: Boolean(r.featured ?? 1),
  }));

  // Publications
  let publications: any[] = [];
  try {
    const pubRows = await db.prepare('SELECT * FROM publications ORDER BY order_index ASC, year DESC').all() as any[];
    publications = pubRows.map((p) => ({
      id: p.id,
      title: p.title,
      authors: p.authors,
      journalConference: p.journal_conference,
      publisher: p.publisher,
      year: p.year,
      publicationDate: p.publication_date,
      doi: p.doi,
      abstract: p.abstract,
      paperUrl: p.paper_url,
      pdfUrl: p.pdf_url,
      type: p.type,
      status: p.status,
      featured: Boolean(p.featured ?? 1),
    }));
  } catch {}

  // Research Settings & Dynamic Statistics
  const researchSettings = await getResearchSettings();

  const totalResearch = research.length;
  const publishedPapers =
    publications.filter((p) => p.status === 'Published').length +
    research.filter((r) => r.status === 'Published').length;
  const ongoingResearch = research.filter((r) => r.status === 'Ongoing').length;
  const uniqueDomains = new Set(research.map((r) => r.domain).filter(Boolean));
  const researchAreas = uniqueDomains.size;

  const researchStats = {
    totalResearch,
    publishedPapers,
    ongoingResearch,
    researchAreas,
  };

  // Education
  const eduRows = await db.prepare('SELECT * FROM education ORDER BY order_index ASC').all() as any[];
  const education = eduRows.map((e) => ({
    id: e.id,
    degree: e.degree,
    institution: e.institution,
    department: e.department,
    duration: e.duration,
    cgpa: e.cgpa,
    status: e.status,
    description: e.description,
    coursework: e.coursework ? JSON.parse(e.coursework) : [],
    logo: e.logo || undefined,
    website: e.website || undefined,
  }));

  // Certifications
  const certRows = await db.prepare('SELECT * FROM certifications ORDER BY order_index ASC').all() as any[];
  const certifications = certRows.map((c) => ({
    id: c.id,
    name: c.name,
    organization: c.organization,
    issueDate: c.issue_date,
    credentialId: c.credential_id,
    credentialUrl: c.credential_url,
    category: c.category,
    description: c.description,
    imageUrl: c.image_url,
    orgLogo: c.org_logo,
    featured: Boolean(c.featured ?? 1),
  }));

  // Skills
  const skillRows = await db.prepare('SELECT * FROM skills ORDER BY order_index ASC').all() as any[];
  const skills = skillRows.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    proficiency: s.proficiency ?? 85,
    icon: s.icon || 'shield',
    skills: s.skills_list ? (typeof s.skills_list === 'string' ? JSON.parse(s.skills_list) : s.skills_list) : [],
  }));

  // Skill Matrix Profiles (Radar Chart)
  let skillMatrixProfiles: any[] = [];
  try {
    const profileRows = await db.prepare('SELECT * FROM skill_matrix_profiles ORDER BY order_index ASC').all() as any[];
    skillMatrixProfiles = profileRows.map((p) => ({
      id: p.id,
      name: p.name,
      roleTitle: p.role_title,
      description: p.description,
      metrics: typeof p.metrics === 'string' ? JSON.parse(p.metrics) : p.metrics,
      orderIndex: p.order_index,
    }));
  } catch {}
  if (skillMatrixProfiles.length === 0) {
    skillMatrixProfiles = defaultSkillMatrixProfiles;
  }

  // Skillset Settings
  let skillsetSettings = defaultSkillsetSettings;
  try {
    const sRow = await db.prepare('SELECT * FROM skillset_settings WHERE id = ?').get('main') as any;
    if (sRow) {
      skillsetSettings = {
        matrixEnabled: Boolean(sRow.matrix_enabled),
        domainsEnabled: Boolean(sRow.domains_enabled),
        techStackEnabled: Boolean(sRow.tech_stack_enabled),
        exploringEnabled: Boolean(sRow.exploring_enabled),
        defaultProfileId: sRow.default_profile_id || 'foundational',
      };
    }
  } catch {}

  // Achievements (Only visible ones)
  const achRows = await db.prepare('SELECT * FROM achievements WHERE (is_visible IS NULL OR is_visible = 1) ORDER BY order_index ASC').all() as any[];
  const achievements = achRows.map((a) => ({
    id: a.id,
    title: a.title,
    organization: a.organization,
    role: a.role,
    date: a.date,
    category: a.category,
    badge: a.badge,
    description: a.description,
    imageUrl: a.image_url,
    image_url: a.image_url,
    orgLogo: a.org_logo,
    org_logo: a.org_logo,
    certificateUrl: a.certificate_url,
    certificate_url: a.certificate_url,
    orderIndex: a.order_index,
    order_index: a.order_index,
    isVisible: a.is_visible,
    is_visible: a.is_visible,
  }));

  // Activities & Leadership (Only visible ones)
  let activities: any[] = [];
  try {
    const actRows = await db.prepare('SELECT * FROM activities WHERE (is_visible IS NULL OR is_visible = 1) ORDER BY order_index ASC').all() as any[];
    activities = actRows.map((act) => ({
      id: act.id,
      title: act.title,
      organization: act.organization,
      role: act.role,
      duration: act.duration,
      description: act.description,
      orgLogo: act.org_logo,
      org_logo: act.org_logo,
      imageUrl: act.image_url,
      image_url: act.image_url,
      websiteUrl: act.website_url,
      website_url: act.website_url,
      badge: act.badge,
      orderIndex: act.order_index,
      order_index: act.order_index,
      isVisible: act.is_visible,
      is_visible: act.is_visible,
    }));
  } catch {}

  // Gallery (Only Published Photos for Public!)
  let gallery: any[] = [];
  try {
    const galRows = await db.prepare('SELECT * FROM gallery WHERE (is_published IS NULL OR is_published = 1) ORDER BY order_index ASC').all() as any[];
    gallery = galRows.map((g) => ({
      id: g.id,
      title: g.title,
      category: g.category,
      src: g.src,
      caption: g.caption,
      description: g.caption,
      date: g.date,
      location: g.location,
      featured: Boolean(g.featured),
      orderIndex: g.order_index,
      isPublished: g.is_published,
    }));
  } catch {}

  // Gallery Categories
  let galleryCategories: string[] = [
    'All',
    'Personal',
    'University Life',
    'Events',
    'Cybersecurity Events',
    'Team & Community',
    'Travel',
  ];
  try {
    const catRows = await db.prepare('SELECT name FROM gallery_categories ORDER BY order_index ASC').all() as any[];
    if (catRows.length > 0) {
      galleryCategories = ['All', ...catRows.map((c) => c.name)];
    }
  } catch {}

  // Dynamic Gallery Statistics
  const totalPhotos = gallery.length;
  const uniqueCats = new Set(gallery.map((g) => g.category));
  const totalCategories = uniqueCats.size > 0 ? uniqueCats.size : Math.max(1, galleryCategories.length - 1);
  
  // Calculate Year Range / Timeline
  let timeline = '2024 — 2026';
  try {
    const allYears: number[] = [];
    gallery.forEach((g) => {
      if (g.date) {
        const matches = g.date.match(/\b(19\d\d|20\d\d)\b/g);
        if (matches) {
          matches.forEach((m: string) => allYears.push(parseInt(m, 10)));
        }
      }
    });
    if (allYears.length > 0) {
      const minYear = Math.min(...allYears);
      const maxYear = Math.max(...allYears);
      timeline = minYear === maxYear ? `${minYear}` : `${minYear} — ${maxYear}`;
    }
  } catch {}

  const galleryStats = {
    totalPhotos,
    totalCategories,
    timeline,
  };

  // Blog (Published Only for Public!)
  const blogRows = await db.prepare(`
    SELECT * FROM blog WHERE status = 'published' ORDER BY order_index ASC, created_at DESC
  `).all() as any[];
  const blog = blogRows.map((b) => ({
    id: b.id,
    slug: b.slug,
    title: b.title,
    summary: b.summary,
    content: b.content ? JSON.parse(b.content) : [],
    category: b.category,
    date: b.date,
    readTime: b.read_time,
    tags: b.tags ? (typeof b.tags === 'string' ? JSON.parse(b.tags) : b.tags) : [],
    featuredImage: b.featured_image || null,
    featured: Boolean(b.featured),
    externalUrl: b.external_url || null,
    orderIndex: b.order_index ?? 0,
    status: b.status,
  }));

  return {
    profile,
    stats,
    techStack,
    currentlyExploring,
    projects,
    research,
    publications,
    researchSettings,
    researchStats,
    education,
    certifications,
    skills,
    skillMatrixProfiles,
    skillsetSettings,
    achievements,
    activities,
    gallery,
    galleryCategories,
    galleryStats,
    blog,
  };
}

// ======================== ADMIN DASHBOARD CRUD HELPERS ========================

export async function getAdminOverview() {
  const db = await getDb();
  const projCount = (await db.prepare('SELECT count(*) as c FROM projects').get() as any).c;
  const resCount = (await db.prepare('SELECT count(*) as c FROM research').get() as any).c;
  let pubCount = 0;
  try {
    pubCount = (await db.prepare('SELECT count(*) as c FROM publications').get() as any).c;
  } catch {}
  const certCount = (await db.prepare('SELECT count(*) as c FROM certifications').get() as any).c;
  const blogCount = (await db.prepare('SELECT count(*) as c FROM blog').get() as any).c;
  const achCount = (await db.prepare('SELECT count(*) as c FROM achievements').get() as any).c;
  let actCount = 0;
  try {
    actCount = (await db.prepare('SELECT count(*) as c FROM activities').get() as any).c;
  } catch {}
  const unreadMessages = (await db.prepare('SELECT count(*) as c FROM messages WHERE read = 0').get() as any).c;

  const recentUpdates = await db.prepare(`
    SELECT action, actor, details, created_at FROM audit_logs
    ORDER BY id DESC LIMIT 8
  `).all();

  return {
    counts: {
      projects: projCount,
      research: resCount,
      publications: pubCount,
      certifications: certCount,
      blog: blogCount,
      achievements: achCount,
      activities: actCount,
      unreadMessages,
    },
    recentUpdates,
  };
}

export async function getFullAdminProfile() {
  const db = await getDb();
  const row = await db.prepare('SELECT * FROM profile WHERE id = ?').get('main') as any;
  if (!row) return null;
  return {
    ...row,
    about_description: row.about_description ? JSON.parse(row.about_description) : [],
    about_highlights: row.about_highlights ? JSON.parse(row.about_highlights) : [],
    terminal_lines: row.terminal_lines ? JSON.parse(row.terminal_lines) : [],
    focus_areas: row.focus_areas ? JSON.parse(row.focus_areas) : [],
  };
}

export async function updateAdminProfile(data: any) {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.prepare(`
    UPDATE profile SET
      name = ?, first_name = ?, middle_name = ?, last_name = ?,
      title = ?, eyebrow = ?, tagline = ?, email = ?, phone = ?,
      location = ?, university = ?, department = ?,
      github = ?, linkedin = ?, tryhackme = ?, website = ?,
      cv_url = ?, portrait = ?, about_heading = ?, about_subheading = ?,
      about_description = ?, about_philosophy = ?, about_highlights = ?,
      terminal_lines = ?, focus_areas = ?,
      updated_at = ?
    WHERE id = 'main'
  `).run(
    data.name,
    data.first_name || '',
    data.middle_name || '',
    data.last_name || '',
    data.title,
    data.eyebrow,
    data.tagline,
    data.email,
    data.phone || '',
    data.location || '',
    data.university || '',
    data.department || '',
    data.github || '',
    data.linkedin || '',
    data.tryhackme || '',
    data.website || '',
    data.cv_url || '/cv/Shorif_Mia_CV.pdf',
    data.portrait || '/images/portrait.png',
    data.about_heading || 'ABOUT ME',
    data.about_subheading || '',
    JSON.stringify(Array.isArray(data.about_description) ? data.about_description : [data.about_description]),
    data.about_philosophy || '',
    JSON.stringify(Array.isArray(data.about_highlights) ? data.about_highlights : []),
    JSON.stringify(Array.isArray(data.terminal_lines) ? data.terminal_lines : []),
    JSON.stringify(Array.isArray(data.focus_areas) ? data.focus_areas : []),
    now
  );
}

// Projects CRUD
export async function getAdminProjects() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM projects ORDER BY order_index ASC').all() as any[];
  return rows.map((p) => ({
    ...p,
    tech_stack: p.tech_stack ? JSON.parse(p.tech_stack) : [],
    highlights: p.highlights ? JSON.parse(p.highlights) : [],
    featured: Boolean(p.featured),
  }));
}

export async function createAdminProject(data: any) {
  const db = await getDb();
  const id = data.id || `proj-${Date.now()}`;
  await db.prepare(`
    INSERT INTO projects (
      id, title, subtitle, description, long_description,
      tech_stack, category, github, live_demo, featured, highlights, image_url, created_at, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title,
    data.subtitle || null,
    data.description,
    data.long_description || null,
    JSON.stringify(data.tech_stack || []),
    data.category || 'Web Security',
    data.github || null,
    data.live_demo || null,
    data.featured ? 1 : 0,
    JSON.stringify(data.highlights || []),
    data.image_url || null,
    new Date().toISOString(),
    data.order_index || 0
  );
  return id;
}

export async function updateAdminProject(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE projects SET
      title = ?, subtitle = ?, description = ?, long_description = ?,
      tech_stack = ?, category = ?, github = ?, live_demo = ?,
      featured = ?, highlights = ?, image_url = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.title,
    data.subtitle || null,
    data.description,
    data.long_description || null,
    JSON.stringify(data.tech_stack || []),
    data.category || 'Web Security',
    data.github || null,
    data.live_demo || null,
    data.featured ? 1 : 0,
    JSON.stringify(data.highlights || []),
    data.image_url || null,
    data.order_index || 0,
    id
  );
}

export async function deleteAdminProject(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM projects WHERE id = ?').run(id);
}

// Research CRUD
export async function getAdminResearch() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM research ORDER BY order_index ASC').all() as any[];
  return rows.map((r) => ({
    ...r,
    keywords: r.keywords ? (typeof r.keywords === 'string' ? JSON.parse(r.keywords) : r.keywords) : [],
    featured: Boolean(r.featured ?? 1),
  }));
}

export async function createAdminResearch(data: any) {
  const db = await getDb();
  const id = data.id || `res-${Date.now()}`;
  await db.prepare(`
    INSERT INTO research (
      id, title, abstract, domain, status, affiliation, date, keywords, venue, paper_url,
      pdf_url, github_url, thumbnail_url, featured, description, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title,
    data.abstract || data.description || '',
    data.domain || data.category || 'Cybersecurity',
    data.status || 'Ongoing',
    data.affiliation || 'Islamic University',
    data.date || '2024 — Present',
    JSON.stringify(Array.isArray(data.keywords) ? data.keywords : (data.keywords ? String(data.keywords).split(',').map((k: string) => k.trim()).filter(Boolean) : [])),
    data.venue || null,
    data.paper_url || null,
    data.pdf_url || null,
    data.github_url || null,
    data.thumbnail_url || null,
    data.featured ? 1 : (data.featured === false ? 0 : 1),
    data.description || data.abstract || '',
    data.order_index || 0
  );
  return id;
}

export async function updateAdminResearch(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE research SET
      title = ?, abstract = ?, domain = ?, status = ?, affiliation = ?,
      date = ?, keywords = ?, venue = ?, paper_url = ?,
      pdf_url = ?, github_url = ?, thumbnail_url = ?, featured = ?, description = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.title,
    data.abstract || data.description || '',
    data.domain || data.category || 'Cybersecurity',
    data.status,
    data.affiliation,
    data.date,
    JSON.stringify(Array.isArray(data.keywords) ? data.keywords : (data.keywords ? String(data.keywords).split(',').map((k: string) => k.trim()).filter(Boolean) : [])),
    data.venue || null,
    data.paper_url || null,
    data.pdf_url || null,
    data.github_url || null,
    data.thumbnail_url || null,
    data.featured ? 1 : 0,
    data.description || data.abstract || '',
    data.order_index || 0,
    id
  );
}

export async function deleteAdminResearch(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM research WHERE id = ?').run(id);
}

// Publications CRUD
export async function getAdminPublications() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM publications ORDER BY order_index ASC, year DESC').all() as any[];
  return rows.map((p) => ({
    ...p,
    featured: Boolean(p.featured ?? 1),
  }));
}

export async function createAdminPublication(data: any) {
  const db = await getDb();
  const id = data.id || `pub-${Date.now()}`;
  await db.prepare(`
    INSERT INTO publications (
      id, title, authors, journal_conference, publisher, year, publication_date,
      doi, abstract, paper_url, pdf_url, type, status, featured, order_index, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(
    id,
    data.title,
    data.authors || 'Md. Shorif Mia',
    data.journal_conference || '',
    data.publisher || null,
    data.year || new Date().getFullYear().toString(),
    data.publication_date || null,
    data.doi || null,
    data.abstract || null,
    data.paper_url || null,
    data.pdf_url || null,
    data.type || 'Conference',
    data.status || 'Published',
    data.featured ? 1 : (data.featured === false ? 0 : 1),
    data.order_index || 0
  );
  return id;
}

export async function updateAdminPublication(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE publications SET
      title = ?, authors = ?, journal_conference = ?, publisher = ?,
      year = ?, publication_date = ?, doi = ?, abstract = ?,
      paper_url = ?, pdf_url = ?, type = ?, status = ?,
      featured = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.title,
    data.authors || 'Md. Shorif Mia',
    data.journal_conference || '',
    data.publisher || null,
    data.year || new Date().getFullYear().toString(),
    data.publication_date || null,
    data.doi || null,
    data.abstract || null,
    data.paper_url || null,
    data.pdf_url || null,
    data.type || 'Conference',
    data.status || 'Published',
    data.featured ? 1 : 0,
    data.order_index || 0,
    id
  );
}

export async function deleteAdminPublication(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM publications WHERE id = ?').run(id);
}

// Research Settings (Google Scholar & Featured limits)
export async function getResearchSettings() {
  const db = await getDb();
  let row: any = null;
  try {
    row = await db.prepare("SELECT * FROM research_settings WHERE id = 'main'").get();
  } catch {}
  if (!row) {
    return {
      scholarUrl: '',
      scholarEnabled: true,
      scholarButtonText: 'Google Scholar Profile',
      featuredResearchLimit: 4,
      featuredPublicationsLimit: 2,
    };
  }
  return {
    scholarUrl: row.scholar_url || '',
    scholarEnabled: Boolean(row.scholar_enabled ?? 1),
    scholarButtonText: row.scholar_button_text || 'Google Scholar Profile',
    featuredResearchLimit: row.featured_research_limit ?? 4,
    featuredPublicationsLimit: row.featured_publications_limit ?? 2,
  };
}

export async function updateResearchSettings(data: any) {
  const db = await getDb();
  await db.prepare(`
    INSERT INTO research_settings (id, scholar_url, scholar_enabled, scholar_button_text, featured_research_limit, featured_publications_limit, updated_at)
    VALUES ('main', ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET
      scholar_url = excluded.scholar_url,
      scholar_enabled = excluded.scholar_enabled,
      scholar_button_text = excluded.scholar_button_text,
      featured_research_limit = excluded.featured_research_limit,
      featured_publications_limit = excluded.featured_publications_limit,
      updated_at = datetime('now')
  `).run(
    data.scholarUrl || data.scholar_url || '',
    data.scholarEnabled !== undefined ? (data.scholarEnabled ? 1 : 0) : (data.scholar_enabled !== undefined ? (data.scholar_enabled ? 1 : 0) : 1),
    data.scholarButtonText || data.scholar_button_text || 'Google Scholar Profile',
    data.featuredResearchLimit ?? data.featured_research_limit ?? 4,
    data.featuredPublicationsLimit ?? data.featured_publications_limit ?? 2
  );
}

// Education CRUD
export async function getAdminEducation() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM education ORDER BY order_index ASC').all() as any[];
  return rows.map((e) => ({
    ...e,
    coursework: e.coursework ? JSON.parse(e.coursework) : [],
  }));
}

export async function createAdminEducation(data: any) {
  const db = await getDb();
  const id = data.id || `edu-${Date.now()}`;
  await db.prepare(`
    INSERT INTO education (
      id, degree, institution, department, duration, cgpa, status, description, coursework, logo, website, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.degree,
    data.institution,
    data.department || null,
    data.duration,
    data.cgpa || null,
    data.status || 'Completed',
    data.description || null,
    JSON.stringify(data.coursework || []),
    data.logo || null,
    data.website || null,
    data.order_index || 0
  );
  return id;
}

export async function updateAdminEducation(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE education SET
      degree = ?, institution = ?, department = ?, duration = ?, cgpa = ?,
      status = ?, description = ?, coursework = ?, logo = ?, website = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.degree,
    data.institution,
    data.department || null,
    data.duration,
    data.cgpa || null,
    data.status,
    data.description || null,
    JSON.stringify(data.coursework || []),
    data.logo || null,
    data.website || null,
    data.order_index || 0,
    id
  );
}

export async function deleteAdminEducation(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM education WHERE id = ?').run(id);
}

// Certifications CRUD
export async function getAdminCertifications() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM certifications ORDER BY order_index ASC').all() as any[];
  return rows.map((c) => ({
    ...c,
    featured: Boolean(c.featured ?? 1),
  }));
}

export async function createAdminCertification(data: any) {
  const db = await getDb();
  const id = data.id || `cert-${Date.now()}`;
  await db.prepare(`
    INSERT INTO certifications (
      id, name, organization, issue_date, credential_id, credential_url, category, description, image_url, org_logo, featured, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.name,
    data.organization,
    data.issue_date,
    data.credential_id || null,
    data.credential_url || null,
    data.category || 'Offensive Security',
    data.description,
    data.image_url || null,
    data.org_logo || null,
    data.featured ? 1 : 0,
    data.order_index || 0
  );
  return id;
}

export async function updateAdminCertification(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE certifications SET
      name = ?, organization = ?, issue_date = ?, credential_id = ?, credential_url = ?,
      category = ?, description = ?, image_url = ?, org_logo = ?, featured = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.name,
    data.organization,
    data.issue_date,
    data.credential_id || null,
    data.credential_url || null,
    data.category || 'Offensive Security',
    data.description,
    data.image_url || null,
    data.org_logo || null,
    data.featured ? 1 : 0,
    data.order_index || 0,
    id
  );
}

export async function deleteAdminCertification(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM certifications WHERE id = ?').run(id);
}

// Skills CRUD
export async function getAdminSkills() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM skills ORDER BY order_index ASC').all() as any[];
  return rows.map((s) => ({
    ...s,
    proficiency: s.proficiency ?? 85,
    icon: s.icon || 'shield',
    skills_list: s.skills_list ? (typeof s.skills_list === 'string' ? JSON.parse(s.skills_list) : s.skills_list) : [],
  }));
}

export async function createAdminSkill(data: any) {
  const db = await getDb();
  const id = data.id || `skill-${Date.now()}`;
  await db.prepare(`
    INSERT INTO skills (id, name, description, skills_list, proficiency, icon, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.name,
    data.description || '',
    JSON.stringify(data.skills_list || data.skills || []),
    data.proficiency != null ? Number(data.proficiency) : 85,
    data.icon || 'shield',
    data.order_index || 0
  );
  return id;
}

export async function updateAdminSkill(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE skills SET name = ?, description = ?, skills_list = ?, proficiency = ?, icon = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.name,
    data.description || '',
    JSON.stringify(data.skills_list || data.skills || []),
    data.proficiency != null ? Number(data.proficiency) : 85,
    data.icon || 'shield',
    data.order_index || 0,
    id
  );
}

export async function deleteAdminSkill(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM skills WHERE id = ?').run(id);
}

// Skill Matrix Profiles CRUD (Radar Chart)
export async function getAdminSkillMatrixProfiles() {
  const db = await getDb();
  try {
    const rows = await db.prepare('SELECT * FROM skill_matrix_profiles ORDER BY order_index ASC').all() as any[];
    if (rows.length === 0) return defaultSkillMatrixProfiles;
    return rows.map((p) => ({
      ...p,
      metrics: typeof p.metrics === 'string' ? JSON.parse(p.metrics) : p.metrics,
    }));
  } catch {
    return defaultSkillMatrixProfiles;
  }
}

export async function createAdminSkillMatrixProfile(data: any) {
  const db = await getDb();
  const id = data.id || `profile-${Date.now()}`;
  await db.prepare(`
    INSERT INTO skill_matrix_profiles (id, name, role_title, description, metrics, order_index)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.name,
    data.role_title || data.roleTitle || '',
    data.description || '',
    JSON.stringify(data.metrics || []),
    data.order_index ?? data.orderIndex ?? 0
  );
  return id;
}

export async function updateAdminSkillMatrixProfile(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE skill_matrix_profiles SET name = ?, role_title = ?, description = ?, metrics = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.name,
    data.role_title || data.roleTitle || '',
    data.description || '',
    JSON.stringify(data.metrics || []),
    data.order_index ?? data.orderIndex ?? 0,
    id
  );
}

export async function deleteAdminSkillMatrixProfile(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM skill_matrix_profiles WHERE id = ?').run(id);
}

// Skillset Settings CRUD
export async function getSkillsetSettings() {
  const db = await getDb();
  try {
    const row = await db.prepare('SELECT * FROM skillset_settings WHERE id = ?').get('main') as any;
    if (!row) return defaultSkillsetSettings;
    return {
      matrixEnabled: Boolean(row.matrix_enabled),
      domainsEnabled: Boolean(row.domains_enabled),
      techStackEnabled: Boolean(row.tech_stack_enabled),
      exploringEnabled: Boolean(row.exploring_enabled),
      defaultProfileId: row.default_profile_id || 'foundational',
    };
  } catch {
    return defaultSkillsetSettings;
  }
}

export async function updateSkillsetSettings(data: any) {
  const db = await getDb();
  await db.prepare(`
    INSERT INTO skillset_settings (id, matrix_enabled, domains_enabled, tech_stack_enabled, exploring_enabled, default_profile_id)
    VALUES ('main', ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      matrix_enabled = excluded.matrix_enabled,
      domains_enabled = excluded.domains_enabled,
      tech_stack_enabled = excluded.tech_stack_enabled,
      exploring_enabled = excluded.exploring_enabled,
      default_profile_id = excluded.default_profile_id
  `).run(
    data.matrixEnabled ? 1 : 0,
    data.domainsEnabled ? 1 : 0,
    data.techStackEnabled ? 1 : 0,
    data.exploringEnabled ? 1 : 0,
    data.defaultProfileId || 'foundational'
  );
}

// Achievements CRUD
export async function getAdminAchievements() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM achievements ORDER BY order_index ASC').all() as any[];
}

export async function createAdminAchievement(data: any) {
  const db = await getDb();
  const id = data.id || `ach-${Date.now()}`;
  await db.prepare(`
    INSERT INTO achievements (
      id, title, organization, role, date, category, badge, description, org_logo, image_url, certificate_url, order_index, is_visible
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title,
    data.organization,
    data.role || '',
    data.date || '',
    data.category || 'CTF Competition',
    data.badge || null,
    data.description || '',
    data.org_logo || null,
    data.image_url || null,
    data.certificate_url || null,
    data.order_index ?? 0,
    data.is_visible !== undefined ? (data.is_visible ? 1 : 0) : 1
  );
  return id;
}

export async function updateAdminAchievement(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE achievements SET
      title = ?, organization = ?, role = ?, date = ?, category = ?,
      badge = ?, description = ?, org_logo = ?, image_url = ?, certificate_url = ?, order_index = ?, is_visible = ?
    WHERE id = ?
  `).run(
    data.title,
    data.organization,
    data.role || '',
    data.date || '',
    data.category || 'CTF Competition',
    data.badge || null,
    data.description || '',
    data.org_logo || null,
    data.image_url || null,
    data.certificate_url || null,
    data.order_index ?? 0,
    data.is_visible !== undefined ? (data.is_visible ? 1 : 0) : 1,
    id
  );
}

export async function deleteAdminAchievement(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM achievements WHERE id = ?').run(id);
}

// Activities & Leadership CRUD
export async function getAdminActivities() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM activities ORDER BY order_index ASC').all() as any[];
}

export async function createAdminActivity(data: any) {
  const db = await getDb();
  const id = data.id || `act-${Date.now()}`;
  await db.prepare(`
    INSERT INTO activities (
      id, title, organization, role, duration, description, org_logo, image_url, website_url, badge, order_index, is_visible
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title,
    data.organization,
    data.role,
    data.duration || '',
    data.description || '',
    data.org_logo || null,
    data.image_url || null,
    data.website_url || null,
    data.badge || null,
    data.order_index ?? 0,
    data.is_visible !== undefined ? (data.is_visible ? 1 : 0) : 1
  );
  return id;
}

export async function updateAdminActivity(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE activities SET
      title = ?, organization = ?, role = ?, duration = ?, description = ?,
      org_logo = ?, image_url = ?, website_url = ?, badge = ?, order_index = ?, is_visible = ?
    WHERE id = ?
  `).run(
    data.title,
    data.organization,
    data.role,
    data.duration || '',
    data.description || '',
    data.org_logo || null,
    data.image_url || null,
    data.website_url || null,
    data.badge || null,
    data.order_index ?? 0,
    data.is_visible !== undefined ? (data.is_visible ? 1 : 0) : 1,
    id
  );
}

export async function deleteAdminActivity(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM activities WHERE id = ?').run(id);
}

// Gallery CRUD
export async function getAdminGallery() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM gallery ORDER BY order_index ASC').all() as any[];
}

export async function createAdminGallery(data: any) {
  const db = await getDb();
  const id = data.id || `gal-${Date.now()}`;
  await db.prepare(`
    INSERT INTO gallery (id, title, category, src, caption, date, location, featured, order_index, is_published)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.title,
    data.category || 'Personal',
    data.src || '/images/portrait.png',
    data.caption || data.description || '',
    data.date || new Date().getFullYear().toString(),
    data.location || null,
    data.featured ? 1 : 0,
    data.order_index ?? 0,
    data.is_published !== undefined ? (data.is_published ? 1 : 0) : 1
  );
  return id;
}

export async function updateAdminGallery(id: string, data: any) {
  const db = await getDb();
  await db.prepare(`
    UPDATE gallery SET
      title = ?, category = ?, src = ?, caption = ?, date = ?, location = ?, featured = ?, order_index = ?, is_published = ?
    WHERE id = ?
  `).run(
    data.title,
    data.category,
    data.src,
    data.caption || data.description || '',
    data.date || '',
    data.location || null,
    data.featured ? 1 : 0,
    data.order_index ?? 0,
    data.is_published !== undefined ? (data.is_published ? 1 : 0) : 1,
    id
  );
}

export async function deleteAdminGallery(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM gallery WHERE id = ?').run(id);
}

export async function bulkDeleteAdminGallery(ids: string[]) {
  const db = await getDb();
  const delStmt = db.prepare('DELETE FROM gallery WHERE id = ?');
  for (const id of ids) {
    await delStmt.run(id);
  }
}

// Gallery Categories CRUD
export async function getAdminGalleryCategories() {
  const db = await getDb();
  return await db.prepare(`
    SELECT c.*, (SELECT count(*) FROM gallery g WHERE g.category = c.name) as photo_count
    FROM gallery_categories c
    ORDER BY c.order_index ASC
  `).all() as any[];
}

export async function createAdminGalleryCategory(data: any) {
  const db = await getDb();
  const id = data.id || `cat-${Date.now()}`;
  const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  await db.prepare(`
    INSERT INTO gallery_categories (id, name, slug, icon, order_index)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    id,
    data.name,
    slug,
    data.icon || 'ImageIcon',
    data.order_index ?? 0
  );
  return id;
}

export async function updateAdminGalleryCategory(id: string, data: any) {
  const db = await getDb();
  const old = await db.prepare('SELECT name FROM gallery_categories WHERE id = ?').get(id) as any;
  if (old && data.name && old.name !== data.name) {
    await db.prepare('UPDATE gallery SET category = ? WHERE category = ?').run(data.name, old.name);
  }
  const slug = data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  await db.prepare(`
    UPDATE gallery_categories SET
      name = ?, slug = ?, icon = ?, order_index = ?
    WHERE id = ?
  `).run(
    data.name,
    slug,
    data.icon || 'ImageIcon',
    data.order_index ?? 0,
    id
  );
}

export async function deleteAdminGalleryCategory(id: string, reassignTo: string = 'Personal') {
  const db = await getDb();
  const cat = await db.prepare('SELECT name FROM gallery_categories WHERE id = ?').get(id) as any;
  if (cat) {
    await db.prepare('UPDATE gallery SET category = ? WHERE category = ?').run(reassignTo, cat.name);
    await db.prepare('DELETE FROM gallery_categories WHERE id = ?').run(id);
  }
}

// Blog CRUD
export async function getAdminBlog() {
  const db = await getDb();
  const rows = await db.prepare('SELECT * FROM blog ORDER BY order_index ASC, created_at DESC').all() as any[];
  return rows.map((b) => ({
    ...b,
    content: b.content ? JSON.parse(b.content) : [],
    tags: b.tags ? (typeof b.tags === 'string' ? JSON.parse(b.tags) : b.tags) : [],
    featured: Boolean(b.featured),
  }));
}

export async function createAdminBlogPost(data: any) {
  const db = await getDb();
  const id = data.id || `blog-${Date.now()}`;
  const now = new Date().toISOString();
  const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  const contentArray = Array.isArray(data.content)
    ? data.content
    : (data.content ? data.content.split('\n\n').filter(Boolean) : []);
  const tagsArray = Array.isArray(data.tags)
    ? data.tags
    : (typeof data.tags === 'string' ? data.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : []);

  await db.prepare(`
    INSERT INTO blog (
      id, slug, title, summary, content, category, date, read_time, tags, status, featured_image, featured, external_url, order_index, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    data.title,
    data.summary || data.description || '',
    JSON.stringify(contentArray),
    data.category || 'Web Security',
    data.date || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    data.read_time || data.readTime || '5 min read',
    JSON.stringify(tagsArray),
    data.status || 'published',
    data.featured_image || data.featuredImage || data.cover_image || null,
    data.featured ? 1 : 0,
    data.external_url || data.externalUrl || null,
    data.order_index ?? 0,
    now,
    now
  );
  return id;
}

export async function updateAdminBlogPost(id: string, data: any) {
  const db = await getDb();
  const now = new Date().toISOString();
  const contentArray = Array.isArray(data.content)
    ? data.content
    : (data.content ? data.content.split('\n\n').filter(Boolean) : []);
  const tagsArray = Array.isArray(data.tags)
    ? data.tags
    : (typeof data.tags === 'string' ? data.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : []);
  const slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  await db.prepare(`
    UPDATE blog SET
      slug = ?, title = ?, summary = ?, content = ?, category = ?,
      date = ?, read_time = ?, tags = ?, status = ?, featured_image = ?,
      featured = ?, external_url = ?, order_index = ?, updated_at = ?
    WHERE id = ?
  `).run(
    slug,
    data.title,
    data.summary || data.description || '',
    JSON.stringify(contentArray),
    data.category,
    data.date,
    data.read_time || data.readTime || '5 min read',
    JSON.stringify(tagsArray),
    data.status || 'published',
    data.featured_image || data.featuredImage || data.cover_image || null,
    data.featured ? 1 : 0,
    data.external_url || data.externalUrl || null,
    data.order_index ?? 0,
    now,
    id
  );
}

export async function deleteAdminBlogPost(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM blog WHERE id = ?').run(id);
}

// Stats Management
export async function getAdminStats() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM stats ORDER BY order_index ASC').all() as any[];
}

export async function updateAdminStats(statsArray: any[]) {
  const db = await getDb();
  await db.prepare('DELETE FROM stats').run();
  const insert = db.prepare('INSERT INTO stats (id, icon, value, label, sublabel, order_index) VALUES (?, ?, ?, ?, ?, ?)');
  for (let idx = 0; idx < statsArray.length; idx++) {
    const s = statsArray[idx];
    await insert.run(s.id || `stat-${idx + 1}`, s.icon, s.value, s.label, s.sublabel || null, idx);
  }
}

// Tech Stack & Exploring Management
export async function getAdminTechStack() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM tech_stack ORDER BY order_index ASC').all() as any[];
}

export async function updateAdminTechStack(items: any[]) {
  const db = await getDb();
  await db.prepare('DELETE FROM tech_stack').run();
  const insert = db.prepare('INSERT INTO tech_stack (id, name, color, tag, order_index) VALUES (?, ?, ?, ?, ?)');
  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    await insert.run(item.id || `tech-${idx + 1}`, item.name, item.color, item.tag || null, idx);
  }
}

export async function getAdminCurrentlyExploring() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM currently_exploring ORDER BY order_index ASC').all() as any[];
}

export async function updateAdminCurrentlyExploring(items: string[]) {
  const db = await getDb();
  await db.prepare('DELETE FROM currently_exploring').run();
  const insert = db.prepare('INSERT INTO currently_exploring (id, item, order_index) VALUES (?, ?, ?)');
  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx];
    await insert.run(`exp-${idx + 1}`, item, idx);
  }
}

// Contact Form Messages
export async function createContactMessage(data: { name: string; email: string; subject: string; message: string; ip: string }) {
  const db = await getDb();
  const id = `msg-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  await db.prepare(`
    INSERT INTO messages (id, name, email, subject, message, read, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, 0, ?, ?)
  `).run(
    id,
    data.name.slice(0, 100),
    data.email.slice(0, 100),
    data.subject.slice(0, 200),
    data.message.slice(0, 5000),
    data.ip,
    new Date().toISOString()
  );
  return id;
}

export async function getAdminMessages() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM messages ORDER BY created_at DESC').all() as any[];
}

export async function markAdminMessageRead(id: string, read: boolean = true) {
  const db = await getDb();
  await db.prepare('UPDATE messages SET read = ? WHERE id = ?').run(read ? 1 : 0, id);
}

export async function deleteAdminMessage(id: string) {
  const db = await getDb();
  await db.prepare('DELETE FROM messages WHERE id = ?').run(id);
}

// Audit Logs
export async function getAdminAuditLogs() {
  const db = await getDb();
  return await db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 100').all() as any[];
}

// Password change
export async function updateAdminPassword(userId: string, newPassword: string, keepSessionId?: string) {
  const db = await getDb();
  const salt = bcrypt.genSaltSync(12);
  const hash = bcrypt.hashSync(newPassword, salt);
  await db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
    hash,
    new Date().toISOString(),
    userId
  );
  if (keepSessionId) {
    await db.prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?').run(userId, keepSessionId);
  }
}

// MFA Setup & Verification
export function generateMfaSecret(username: string) {
  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: 'ShorifCyberPortfolio',
    label: username,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret,
  });
  return {
    secret: secret.base32,
    uri: totp.toString(),
  };
}

export function verifyTotpToken(secretBase32: string, token: string): boolean {
  try {
    const totp = new OTPAuth.TOTP({
      issuer: 'ShorifCyberPortfolio',
      algorithm: 'SHA1',
      digits: 6,
      period: 30,
      secret: OTPAuth.Secret.fromBase32(secretBase32),
    });
    const delta = totp.validate({ token, window: 1 });
    return delta !== null;
  } catch {
    return false;
  }
}

export async function setMfaStatus(userId: string, enabled: boolean, secret?: string) {
  const db = await getDb();
  await db.prepare(`
    UPDATE admin_users SET mfa_enabled = ?, mfa_secret = ?, updated_at = ?
    WHERE id = ?
  `).run(enabled ? 1 : 0, secret || null, new Date().toISOString(), userId);
}
