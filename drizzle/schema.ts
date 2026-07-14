// drizzle/schema.ts
import {
    pgTable,
    serial,
    text,
    varchar,
    timestamp,
    integer,
    primaryKey,
    boolean
  } from "drizzle-orm/pg-core";
  
  // Donations table
  export const donations = pgTable("donations", {
    id: serial("id").primaryKey(),
    user_id: integer("user_id").references(() => users.id).notNull()
    .references(() => users.id, { onDelete: "cascade" }),  // 👈 this line
    nametag: varchar("nametag", { length: 100 }).notNull(),
    donated_string: varchar("donated_string", { length: 100 }).notNull(),
    created_at: timestamp("created_at").defaultNow(),
  });
  // QUESTION FOR TOM: 
  // createdAt: timestamp("created_at").defaultNow(),
  // why would we not make the key (createdAt) correspond to the database column title (created_at)?

  // Users table
  export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    user_string: varchar("unique_user_string", { length: 100 }).unique().notNull(),
  });

  // Curator dialog
  export const curator_dialog = pgTable("curator_dialog", {
    id: serial("id").primaryKey(),
    dialog_line: varchar("dialog_line", { length: 300 }).notNull(),
    context_description: varchar("context_description", { length: 300 }).notNull(),
    is_deleted: varchar("is_deleted", { length: 5 }).default("false"),
  });

  // NOTE FOR TOM: I'm not sure how to do the constraints...

  // ASCII degradations that have occurred
  export const degradations = pgTable("degradations", {
    id: serial("id").primaryKey(),
    start_index: integer("start_index").notNull(),
    end_index: integer("end_index").notNull(),
    user_id: integer("user_id").references(() => users.id).notNull()
    .references(() => users.id, { onDelete: "cascade" }),  // 👈 this line 
    created_at: timestamp("created_at").defaultNow(),
  });

  // Pixel dust resting locations
  export const pixel_dust = pgTable("pixel_dust", {
    id: serial("id").primaryKey(),
    x: integer("x").notNull(),
    y: integer("y").notNull(),
  });
  