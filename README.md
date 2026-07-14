# Craigslistverse project

5/10/25
10:30am - running into errors because I didn't make a commit before trying to push to `main`. Off to a great start :D


# Steps to make the thing work: 
- Bun, Drizzle ORM, EJS templating, PostgreSQL (with db on Neon, deployed to Fly.io)
	- `bun init` scaffolds a new project. Choose blank.
	- `bun add` adds packages from the Bun package manager to the project. You can add everything in one line with just space between it `bun add ejs pg drizzle-orm dotenv`:
		- `ejs` ( [Embedded Javascript Templates](https://ejs.co/) )
		- `pg` ( PostgreSQL )
		- `drizzle-orm` (Drizzle ORM)
		- `dotenv` (Dotenv, a module that loads environment variables from an `.env` file into `process.env`. Cool, I didn't realize you need a separate module for that.)
			- *QUESTION*: Where does bun add find the packages? How do I know what packages are available?
				- **Answer:** it uses npm so anything on npm is bun-compatible! Cool.
	- Fix the untyped stuff with `bun add -d @types/pg` `bun add -d @types/ejs`
	- make a directory called `src` and make a file called `server.ts` in it.
	  collapsed:: true
		- paste this into `server.ts`:
		  ```
		  import { serve } from "bun";
		  import { renderFile } from "ejs";
		  import * as path from "path";
		  import * as url from "url";
		  import dotenv from "dotenv";
		  
		  dotenv.config();
		  
		  const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
		  
		  console.log(`Bun server running on port 3000`);
		  ```
	- make a directory called `views` and copy in the views from Tom's bun project:
		- `index.ejs`
		  collapsed:: true
			-
			  ```
			  <!DOCTYPE html>
			  <html>
			  <head>
			    <title>Tom's Bun App</title>
			  </head>
			  <body>
			    <h1>Tom's First Bun App!</h1>
			    <p>That was a lot easier than it would have been 3-5 years ago. I guess that's not surprising. Fly.io and Neon rock.</p>
			    <!-- <h1 style="color: red"><%= message %></h1> -->
			    <a href="/new-user">Add a new user</a>
			    <br/>
			    <a href="/users">See all users</a>
			    <br/>
			    <a href="/new-post">Create a new post</a>
			    <br/>
			    <a href="https://github.com/tombetthauser/bun-hello-world">github repo</a>
			    <br/>
			    <a href="https://fly.io/apps/bun-hello-world">fly io project</a>
			    <br/>
			    <a href="https://console.neon.tech/app/projects/orange-glitter-14419640/branches/br-cool-tooth-a5ka4e1n/tables?database=neondb">neon sql db</a>
			    <br/>
			  </body>
			  </html>
			  ```
		- `new-post.ejs`
		  collapsed:: true
			-
			  ```
			  <!DOCTYPE html>
			  <html>
			  <head>
			    <title>Create New Post</title>
			  </head>
			  <body>
			    <h1>Create New Post</h1>
			  
			    <form action="/posts" method="POST">
			      <label>Title:<br />
			        <input type="text" name="title" required />
			      </label><br /><br />
			  
			      <label>Body:<br />
			        <textarea name="body" rows="5" cols="40"></textarea>
			      </label><br /><br />
			  
			      <label>User:<br />
			        <select name="user_id" required>
			          <% users.forEach(user => { %>
			            <option value="<%= user.id %>"><%= user.name %></option>
			          <% }) %>
			        </select>
			      </label><br /><br />
			  
			      <button type="submit">Create Post</button>
			    </form>
			  
			    <a href="/users">Back to User List</a>
			  </body>
			  </html>
			  ```
		- `new-user.ejs`
		  collapsed:: true
			-
			  ```
			  <!DOCTYPE html>
			  <html>
			  <head>
			    <title>Create New User</title>
			  </head>
			  <body>
			    <h1>Create New User</h1>
			    <form action="/users" method="POST">
			      <label>Name: <input type="text" name="name" required /></label><br/>
			      <label>Email: <input type="email" name="email" required /></label><br/>
			      <button type="submit">Create</button>
			    </form>
			  </body>
			  </html>
			  ```
		- `posts.ejs`
		  collapsed:: true
			-
			  ```
			  <!DOCTYPE html>
			  <html>
			      <title>All Posts</title>
			      <body>
			          <h1>All Posts</h1>
			          <% if (posts.length > 0) { %>
			              <% posts.forEach(post => { %>
			                  <div>
			                      <h3>
			                          <%= post.title %>
			                      </h3>
			                      <p>
			                          <%= post.body %>
			                      </p>
			                      <p>
			                          by <%= post.user.name %>
			                      </p>
			                      <p>
			                          at <%= post.created_at %>
			                      </p>
			                      <div>
			                          <form action="/posts/<%= post.id %>/delete" method="POST">
			                              <button type="submit" onclick="return confirm('Are you sure you want to delete this post?');">delete</button>
			                          </form>
			                      </div>
			                  </div>
			                  <hr/>
			              <% }) %>
			          <% } else { %>
			              <p>No posts at this time</p>
			          <% } %>
			      </body>
			  </html>
			  </html>
			  ```
		- `users.ejs`
		  collapsed:: true
			-
			  ```
			  <!DOCTYPE html>
			  <html>
			  <head>
			    <title>User List</title>
			    <!-- <style>
			      body {
			        font-family: sans-serif;
			        padding: 2rem;
			      }
			  
			      h1 {
			        color: #333;
			      }
			  
			      ul {
			        padding-left: 1.5rem;
			      }
			  
			      li {
			        margin-bottom: 0.5rem;
			      }
			  
			      a {
			        display: inline-block;
			        margin-top: 1rem;
			        color: blue;
			        text-decoration: underline;
			      }
			    </style> -->
			  </head>
			  <body>
			    <h1>All Users</h1>
			  
			    <% if (users.length > 0) { %>
			      <ul>
			          <% users.forEach(user => { %>
			            <li>
			              <strong><%= user.name %></strong> - <%= user.email %>
			              <form action="/users/<%= user.id %>/delete" method="POST" style="display:inline;">
			                <button type="submit" onclick="return confirm('Are you sure you want to delete this user?');">Delete</button>
			              </form>
			            </li>
			          <% }) %>
			        </ul>      
			    <% } else { %>
			      <p>No users found.</p>
			    <% } %>
			  
			    <a href="/new-user">Add a new user</a>
			    <a href="/new-post">Create a new post</a>
			  
			  </body>
			  </html>
			  ```
	- add the rest of the `server.ts` script from Tom's bun project:
	  collapsed:: true
		-
		  ```
		  import { drizzle } from "drizzle-orm/node-postgres";
		  import { pool } from "./db";
		  import { users, posts } from "../drizzle/schema";
		  import { eq } from "drizzle-orm";
		  
		  
		  
		  const db = drizzle(pool);
		  // const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
		  
		  
		  serve({
		    port: Number(process.env.PORT) || 3000,
		    async fetch(req) {
		      const url = new URL(req.url);
		  
		      console.log(`Url: ${url.pathname} requested`);
		      if (url.pathname === "/") {
		        const html = await renderFile(path.join(__dirname, "../views/index.ejs"), {
		          message: "Hello from Bun + EJS!"
		        });
		        return new Response(html, { headers: { "Content-Type": "text/html" } });
		      }
		  
		      if (req.method === "GET" && url.pathname === "/new-user") {
		        const html = await renderFile(path.join(__dirname, "../views/new-user.ejs"));
		        return new Response(html, { headers: { "Content-Type": "text/html" } });
		      }
		  
		      if (req.method === "POST" && url.pathname === "/users") {
		        const form = await req.formData();
		        const name = form.get("name")?.toString();
		        const email = form.get("email")?.toString();
		  
		        if (!name || !email) {
		          return new Response("Missing name or email", { status: 400 });
		        }
		  
		        await db.insert(users).values({ name, email });
		  
		        return new Response("✅ User created!", {
		          headers: { "Content-Type": "text/html" },
		        });
		      }
		  
		      // Inside fetch handler
		      if (req.method === "GET" && url.pathname === "/users") {
		      const allUsers = await db.select().from(users);
		      const html = await renderFile(path.join(__dirname, "../views/users.ejs"), {
		          users: allUsers,
		      });
		      return new Response(html, { headers: { "Content-Type": "text/html" } });
		      }
		  
		      if (req.method === "POST" && url.pathname.startsWith("/users/") && url.pathname.endsWith("/delete")) {
		          const id = url.pathname.split("/")[2];
		          if (!id) return new Response("Missing ID", { status: 400 });
		      
		          await db.delete(users).where(eq(users.id, Number(id)));
		      
		          return new Response(null, {
		          status: 302,
		          headers: { Location: "/users" },
		          });
		      }
		  
		      if (req.method === "GET" && url.pathname === "/new-post") {
		          const allUsers = await db.select().from(users);
		        
		          const html = await renderFile(path.join(__dirname, "../views/new-post.ejs"), {
		            users: allUsers,
		          });
		        
		          return new Response(html, {
		            headers: { "Content-Type": "text/html" },
		          });
		        }
		  
		        if (req.method === "POST" && url.pathname === "/posts") {
		          const form = await req.formData();
		          const title = form.get("title")?.toString();
		          const body = form.get("body")?.toString() ?? "";
		          const userId = Number(form.get("user_id"));
		        
		          if (!title || !userId) {
		            return new Response("Missing title or user", { status: 400 });
		          }
		        
		          await db.insert(posts).values({
		            title,
		            body,
		            userId,
		          });
		        
		          return new Response(null, {
		            status: 302,
		            headers: { Location: "/new-post" },
		          });
		        }
		  
		        if (req.method === 'GET' && url.pathname === "/posts") {
		          const allPosts = await db.select().from(posts);
		          const allPostsWithUsers = await db
		            .select({
		              id: posts.id,
		              title: posts.title,
		              body: posts.body,
		              createdAt: posts.createdAt,
		              user: {
		                id: users.id,
		                name: users.name,
		                email: users.email,
		              },
		            })
		            .from(posts)
		            .innerJoin(users, eq(posts.userId, users.id));
		  
		          const html = await renderFile(path.join(__dirname, "../views/posts.ejs"), {
		            posts: allPostsWithUsers,
		          });
		  
		          return new Response(html, {
		            headers: { "Content-Type": "text/html" }
		          })
		        }
		  
		        if (req.method === "POST" && url.pathname.startsWith("/posts/") && url.pathname.endsWith("/delete")) {
		          const id = url.pathname.split("/")[2];
		          if (!id) return new Response("Missing ID", { status: 400 });
		  
		          await db.delete(posts).where(eq(posts.id, Number(id)));
		  
		          return new Response(null, {
		            status: 302,
		            headers: { Location: "/posts" },
		          })
		        }
		  
		      return new Response("Not found", { status: 404 });
		    }
		  });
		  ```
	- add `src/db.ts`
	  collapsed:: true
		-
		  ```
		  // src/db.ts
		  import { Pool } from "pg";
		  import dotenv from "dotenv";
		  
		  dotenv.config();
		  
		  export const pool = new Pool({
		    host: process.env.DB_HOST,
		    port: Number(process.env.DB_PORT),
		    user: process.env.DB_USER,
		    password: process.env.DB_PASSWORD,
		    database: process.env.DB_NAME,
		    ssl: { rejectUnauthorized: false }, // 🔥 required for Neon
		  });
		  ```
	- make `drizzle` directory, add `drizzle/schema.ts`and paste in:
	  collapsed:: true
		-
		  ```
		  // drizzle/schema.ts
		  import {
		      pgTable,
		      serial,
		      text,
		      varchar,
		      timestamp,
		      integer,
		      primaryKey
		    } from "drizzle-orm/pg-core";
		    
		    // Users table
		    export const users = pgTable("users", {
		      id: serial("id").primaryKey(),
		      name: varchar("name", { length: 100 }).notNull(),
		      email: varchar("email", { length: 100 }).unique().notNull(),
		      createdAt: timestamp("created_at").defaultNow(),
		    });
		    
		    // One-to-many: Posts belong to a user
		    export const posts = pgTable("posts", {
		      id: serial("id").primaryKey(),
		      userId: integer("user_id").references(() => users.id).notNull()
		      .references(() => users.id, { onDelete: "cascade" }),  // 👈 this line
		  
		      title: text("title").notNull(),
		      body: text("body"),
		      createdAt: timestamp("created_at").defaultNow(),
		    });
		    
		    // Many-to-many: Users ↔ Tags via user_tags
		    export const tags = pgTable("tags", {
		      id: serial("id").primaryKey(),
		      name: varchar("name", { length: 50 }).unique().notNull(),
		    });
		    
		    export const userTags = pgTable("user_tags", {
		      userId: integer("user_id").references(() => users.id).notNull(),
		      tagId: integer("tag_id").references(() => tags.id).notNull(),
		    }, (table) => ({
		      pk: primaryKey({ columns: [table.userId, table.tagId] }),
		    }));
		    
		  ```
	- make a neondb
	- make a `.env` in your main directory with:
	  collapsed:: true
		-
		  ```
		  DATABASE_URL=[copied from neon]
		  DB_HOST=[pulled from DATABASE_URL]
		  DB_PORT=5432
		  DB_USER=[pulled from DATABASE_URL]
		  DB_PASSWORD[comes after the DB_USER ":" in DATABASE_URL]
		  DB_NAME=[comes after the DB_HOST "/" in DATABASE_URL]
		  ```
			- `5432` is the default PostgreSQL port, so it is the port Neon uses.
	- `bun add drizzle-kit`
	-
	  collapsed:: true
	    
	  `touch ./drizzle.config.ts` and paste contents of Tom's in it (he says this was boilerplate)  
		-
		  ```
		  
		  import type { Config } from "drizzle-kit";
		  import * as dotenv from "dotenv";
		  
		  dotenv.config();
		  
		  export default {
		    schema: "./drizzle/schema.ts",
		    out: "./drizzle/migrations",
		    dialect: "postgresql",
		    dbCredentials: {
		      host: process.env.DB_HOST!,
		      port: Number(process.env.DB_PORT),
		      user: process.env.DB_USER!,
		      password: process.env.DB_PASSWORD!,
		      database: process.env.DB_NAME!,
		      ssl: "require", // important for Neon/Supabase
		    },
		  } satisfies Config;
		  
		  ```
	- `bun add drizzle-kit`(drizzle-kit is a cli program that handles migrations)
	- `bunx drizzle-kit push`(`bunx` runs the program, `drizzle-kit push` is the command)
	- check that drizzle-kit push has worked with `psql "NeonDatabaseLoginURLHere"` and inside psql do `\dt` to see tables
	- make sure `src/db.ts` exists with this code inside (from Tom's):
	  collapsed:: true
		-
		  ```
		  // src/db.ts
		  import { Pool } from "pg";
		  import dotenv from "dotenv";
		  
		  dotenv.config();
		  
		  export const pool = new Pool({
		    host: process.env.DB_HOST,
		    port: Number(process.env.DB_PORT),
		    user: process.env.DB_USER,
		    password: process.env.DB_PASSWORD,
		    database: process.env.DB_NAME,
		    ssl: { rejectUnauthorized: false }, // 🔥 required for Neon
		  });
		  ```
	-
	  collapsed:: true
	    
	  copy over Dockerfile from Tom's  
		-
		  ```
		  # Use the official Bun image
		  FROM oven/bun:1.0.31
		  
		  # Set working directory
		  WORKDIR /app
		  
		  # Copy everything
		  COPY . .
		  
		  # Install dependencies
		  RUN bun install
		  
		  # Expose the port (Fly sets PORT as an env var)
		  ENV PORT 8080
		  
		  # Run your Bun app
		  CMD ["bun", "run", "src/server.ts"]
		  ```
	- `fly auth login`
	- `fly launch` sets up the project (does not deploy it) and does all the setup/config stuff.
	- `fly secrets set DB_HOST=etc DB_USER=etc DB_PASSWORD=etc` from .env file (all this has to be on the same line can’t be copy/pasted from .env all as one)
	- `fly deploy`

