import {
  pgTable,
  uuid,
  varchar,
  text,
  numeric,
  timestamp,
  pgEnum,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const reportTypeEnum = pgEnum("report_type", [
  "ONE_PAGE",
  "SUMMARY",
  "DETAILED",
]);

export const reportStatusEnum = pgEnum("report_status", [
  "PENDING",
  "PROCESSING",
  "READY",
  "FAILED",
]);

export const stores = pgTable("stores", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  clientStoreId: varchar("client_store_id", { length: 100 }),
  code: varchar("code", { length: 50 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  country: varchar("country", { length: 100 }),
  zipcode: varchar("zipcode", { length: 20 }),
  uploadBatchId: uuid("upload_batch_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const segments = pgTable("segments", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  lifemodeGroup: varchar("lifemode_group", { length: 100 }),
  urbanizationGroup: varchar("urbanization_group", { length: 100 }),
  shortDescription: text("short_description"),
  fullDescription: text("full_description"),
  demographics: jsonb("demographics"),
  tags: text("tags").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const storeSegments = pgTable("store_segments", {
  id: uuid("id").primaryKey().defaultRandom(),
  storeId: uuid("store_id")
    .notNull()
    .references(() => stores.id, { onDelete: "cascade" }),
  segmentId: uuid("segment_id")
    .notNull()
    .references(() => segments.id, { onDelete: "cascade" }),
  share: numeric("share", { precision: 10, scale: 4 }).notNull(),
  indexVsUs: numeric("index_vs_us", { precision: 10, scale: 2 }),
  population: integer("population"),
  households: integer("households"),
  medianIncome: numeric("median_income", { precision: 12, scale: 2 }),
  rank: integer("rank"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const reportConfigs = pgTable("report_configs", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }),
  storeId: uuid("store_id").references(() => stores.id, { onDelete: "cascade" }),
  reportType: reportTypeEnum("report_type").notNull().default("ONE_PAGE"),
  goal: varchar("goal", { length: 100 }),
  customGoalText: text("custom_goal_text"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const generatedReports = pgTable("generated_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reportConfigId: uuid("report_config_id")
    .notNull()
    .references(() => reportConfigs.id, { onDelete: "cascade" }),
  storeId: uuid("store_id")
    .notNull()
    .references(() => stores.id, { onDelete: "cascade" }),
  blobUrl: text("blob_url"),
  status: reportStatusEnum("status").notNull().default("PENDING"),
  errorMessage: text("error_message"),
  insightsJson: jsonb("insights_json"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const uploadBatches = pgTable("upload_batches", {
  id: uuid("id").primaryKey().defaultRandom(),
  originalFilename: varchar("original_filename", { length: 255 }).notNull(),
  blobUrl: text("blob_url"),
  storeCount: integer("store_count").default(0),
  columnMapping: jsonb("column_mapping"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const storesRelations = relations(stores, ({ many }) => ({
  storeSegments: many(storeSegments),
  reportConfigs: many(reportConfigs),
  generatedReports: many(generatedReports),
}));

export const segmentsRelations = relations(segments, ({ many }) => ({
  storeSegments: many(storeSegments),
}));

export const storeSegmentsRelations = relations(storeSegments, ({ one }) => ({
  store: one(stores, {
    fields: [storeSegments.storeId],
    references: [stores.id],
  }),
  segment: one(segments, {
    fields: [storeSegments.segmentId],
    references: [segments.id],
  }),
}));

export const reportConfigsRelations = relations(
  reportConfigs,
  ({ one, many }) => ({
    store: one(stores, {
      fields: [reportConfigs.storeId],
      references: [stores.id],
    }),
    generatedReports: many(generatedReports),
  })
);

export const generatedReportsRelations = relations(
  generatedReports,
  ({ one }) => ({
    reportConfig: one(reportConfigs, {
      fields: [generatedReports.reportConfigId],
      references: [reportConfigs.id],
    }),
    store: one(stores, {
      fields: [generatedReports.storeId],
      references: [stores.id],
    }),
  })
);

// Type exports
export type Store = typeof stores.$inferSelect;
export type NewStore = typeof stores.$inferInsert;
export type Segment = typeof segments.$inferSelect;
export type NewSegment = typeof segments.$inferInsert;
export type StoreSegment = typeof storeSegments.$inferSelect;
export type NewStoreSegment = typeof storeSegments.$inferInsert;
export type ReportConfig = typeof reportConfigs.$inferSelect;
export type NewReportConfig = typeof reportConfigs.$inferInsert;
export type GeneratedReport = typeof generatedReports.$inferSelect;
export type NewGeneratedReport = typeof generatedReports.$inferInsert;
export type UploadBatch = typeof uploadBatches.$inferSelect;
export type NewUploadBatch = typeof uploadBatches.$inferInsert;

export type ReportType = "ONE_PAGE" | "SUMMARY" | "DETAILED";
export type ReportStatus = "PENDING" | "PROCESSING" | "READY" | "FAILED";
