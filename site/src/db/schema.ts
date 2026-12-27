import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ---------- Вход (таблиците, които Better Auth очаква) ---------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  // admin = екипът на Stenik; client = вижда само своя клиент
  role: text("role").notNull().default("client"),
  clientId: integer("client_id").references(() => clients.id, { onDelete: "set null" }),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

/* ---------- Одити ---------- */

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  domain: text("domain").notNull().unique(),
  aliases: text("aliases").array().notNull().default([]),
  category: text("category"),
  platform: text("platform"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const audits = pgTable(
  "audits",
  {
    id: serial("id").primaryKey(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    // draft = вижда го само екипът; published = вижда го и клиентът
    status: text("status").notNull().default("draft"),
    reportMd: text("report_md"),
    clientMd: text("client_md"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("audits_client_date").on(t.clientId, t.date)],
);

export const questions = pgTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    auditId: integer("audit_id")
      .notNull()
      .references(() => audits.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    text: text("text").notNull(),
    type: text("type"),
    stage: text("stage"),
    source: text("source"),
  },
  (t) => [uniqueIndex("questions_audit_code").on(t.auditId, t.code)],
);

export const answers = pgTable(
  "answers",
  {
    id: serial("id").primaryKey(),
    auditId: integer("audit_id")
      .notNull()
      .references(() => audits.id, { onDelete: "cascade" }),
    qCode: text("q_code").notNull(),
    engine: text("engine").notNull(),
    answeredAt: text("answered_at"),
    webSearch: boolean("web_search"),
    answerText: text("answer_text"),
    mentioned: boolean("mentioned").notNull().default(false),
    recommended: boolean("recommended").notNull().default(false),
    position: integer("position"),
    sentiment: text("sentiment"),
    competitors: text("competitors").array().notNull().default([]),
    inaccuracies: text("inaccuracies").array().notNull().default([]),
    screenshot: text("screenshot"),
    extra: jsonb("extra"),
  },
  (t) => [index("answers_audit").on(t.auditId)],
);

export const citations = pgTable(
  "citations",
  {
    id: serial("id").primaryKey(),
    answerId: integer("answer_id")
      .notNull()
      .references(() => answers.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    domain: text("domain"),
    type: text("type"),
    title: text("title"),
  },
  (t) => [index("citations_answer").on(t.answerId)],
);

export const findings = pgTable(
  "findings",
  {
    id: serial("id").primaryKey(),
    auditId: integer("audit_id")
      .notNull()
      .references(() => audits.id, { onDelete: "cascade" }),
    agent: text("agent").notNull(),
    ruleId: text("rule_id").notNull(),
    status: text("status").notNull(),
    priority: text("priority"),
    url: text("url"),
    extracted: text("extracted"),
    expected: text("expected"),
    evidence: text("evidence"),
    problem: text("problem"),
    fix: text("fix"),
    owner: text("owner"),
    effort: text("effort"),
  },
  (t) => [index("findings_audit").on(t.auditId)],
);

/* ---------- Ключови думи (попълва ги само екипът) ---------- */

export const keywords = pgTable(
  "keywords",
  {
    id: serial("id").primaryKey(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    // bot = предложена от бота; client = искана от клиента; serpstat = намерена в справката
    source: text("source").notNull().default("bot"),
    requestedByClient: boolean("requested_by_client").notNull().default(false),
    volume: integer("volume"),
    difficulty: integer("difficulty"),
    position: integer("position"),
    url: text("url"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("keywords_client_text").on(t.clientId, t.text)],
);

export const reportFiles = pgTable(
  "report_files",
  {
    id: serial("id").primaryKey(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    // volumes = търсения на думите; positions = думите, по които сайтът излиза
    kind: text("kind").notNull(),
    file: text("file").notNull(),
    // new = чака прочитане; read = числата са в таблицата
    status: text("status").notNull().default("new"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("report_files_client").on(t.clientId)],
);
