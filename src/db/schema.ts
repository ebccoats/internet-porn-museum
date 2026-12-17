// drizzle/schema.ts
import {
    pgTable,
    serial,
    text,
    varchar,
    timestamp,
    integer,
    boolean
  } from "drizzle-orm/pg-core";
  
  export const sessions = pgTable("sessions", {
      id: serial("id").primaryKey(),
  })

  // Donations table
  export const donations = pgTable("donations", {
    id: serial("id").primaryKey(),
    sessionId: integer("session_id").references(() => sessions.id, { onDelete: "cascade" })
        .notNull(),
    nametag: varchar("nametag", { length: 100 }).notNull(),
    donatedString: varchar("donated_string", { length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    availableCharacters: varchar("available_characters", { length: 100 }).notNull(),
  });

  export const highlights = pgTable("highlights", {
      id: serial("id").primaryKey(),
      sessionId: integer("session_id")
        .references(() => sessions.id, { onDelete: "cascade" })
        .notNull(),
      startIndex: integer("start_index").notNull(),
      endIndex: integer("end_index").notNull(),
      createdAt: timestamp("created_at").defaultNow().notNull(),
  })


  export const events = pgTable("events", {
      id: serial("id").primaryKey(),
      // Nullable: global events have no user session.
      sessionId: integer("session_id").references(
          () => sessions.id, { onDelete: "set null" },
      ),
      type: varchar("type", { length: 20 }).notNull(),
      time: timestamp("time").defaultNow().notNull(),
  })

  // Curator dialog paths
  export const curator_dialog_paths = pgTable("curator_dialog_paths", {
      id: serial("id").primaryKey(),
      name: text("path_name").notNull(),
      description: text("description").notNull(),
      requiredStates: text("required_states").array().notNull(),
      forbiddenStates: text("forbidden_states").array().notNull(),
      deleted: boolean("deleted").default(false).notNull(),
  })

  // Curator dialog
  export const curator_dialogs = pgTable("curator_dialogs", {
    id: serial("id").primaryKey(),
    path: integer("path").references(() => curator_dialog_paths.id, { onDelete: "cascade" })
        .notNull(),
    dialogLine: varchar("dialog_line", { length: 300 }).notNull(),
    order: integer("order").notNull(),
    buttonText: varchar("button_text", { length: 12 })
    .default("OK")
    .notNull(),
    deleted: boolean("deleted").default(false).notNull(),
  });

  // Pixel dust resting locations
  export const pixel_dust = pgTable("pixel_dust", {
    id: serial("id").primaryKey(),
    x: integer("x").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  });
  
