import { serve } from "bun";
import { renderFile } from "ejs";
import * as path from "path";
import * as url from "url";
import dotenv from "dotenv";

dotenv.config();

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

console.log(`Bun server running on port 3000`);

import { drizzle } from "drizzle-orm/node-postgres";
import { pool } from "./db";
import { users, curator_dialog, donations, degradations, pixel_dust } from "../drizzle/schema";
import { eq } from "drizzle-orm";

import { pristineNude } from "./nude";



const db = drizzle(pool);
// const __dirname = path.dirname(url.fileURLToPath(import.meta.url));


serve({
  port: Number(process.env.PORT) || 3000,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname.startsWith("/public/js/")) {
      const fileName = url.pathname.split("/")[3];
      const thisPath = `${__dirname}/..${url.pathname}`; // HOLY SHIT THIS WAS A PAIN TO FIGURE OUT
      console.log("public asset requested");
      console.log({thisPath});
      return new Response(await Bun.file(thisPath).bytes(), {
        headers: {
          "Content-Type": "text/javascript",
        },
      });
    }
    
    if (url.pathname === "/") {
      const html = await renderFile(path.join(__dirname, "../views/index.ejs"), {
        message: "Hello from Bun + EJS!"
      });
      return new Response(html, { headers: { "Content-Type": "text/html" } });
    }

    if (req.method === "GET" && url.pathname === "/new-popup") {
      const html = await renderFile(path.join(__dirname, "../views/new-popup.ejs"));
      return new Response(html, { headers: { "Content-Type": "text/html" } });
    }

    if (req.method === "POST" && url.pathname === "/popups") {
      const form = await req.formData();
      // formData seems to be a problem here..? Need to validate?
      console.log(form);
      const dialog_line = form.get("dialog_line")?.toString();
      const context_description = form.get("context_description")?.toString();

      if (!dialog_line || !context_description) {
        return new Response("Missing dialog_line or context_description", { status: 400 });
      }

      await db.insert(curator_dialog).values({ dialog_line, context_description });

      const allPopups = await db.select().from(curator_dialog);
    const html = await renderFile(path.join(__dirname, "../views/popups.ejs"), {
        popups: allPopups,
        message: "✅ new dialog added"
    });
    return new Response(html, { headers: { "Content-Type": "text/html" } });
    }

    // Inside fetch handler
    if (req.method === "GET" && url.pathname === "/nude") {
        const nude = pristineNude;

        // some logic here to do all the degradations on the ASCII string
        const degradedNude = nude;
        const html = await renderFile(path.join(__dirname, "../views/nude.ejs"), {
            nude: degradedNude,
        });
        return new Response(html, { headers: {"Content-Type": "text/html"}});
    }

    if (req.method === "GET" && url.pathname === "/popups") {
    const allPopups = await db.select().from(curator_dialog);
    const html = await renderFile(path.join(__dirname, "../views/popups.ejs"), {
        popups: allPopups,
    });
    return new Response(html, { headers: { "Content-Type": "text/html" } });
    }

    if (req.method === "POST" && url.pathname.startsWith("/popups/") && url.pathname.endsWith("/delete")) {
        const id = url.pathname.split("/")[2];
        if (!id) return new Response("Missing ID", { status: 400 });
    
        await db.delete(curator_dialog).where(eq(curator_dialog.id, Number(id)));
    
        return new Response(null, {
        status: 302,
        headers: { Location: "/popups" },
        });
    }

    if (req.method === "GET" && url.pathname === "/db-edit") {
        const allTable = await db.select().from(curator_dialog);
      
        // const html = await renderFile(path.join(__dirname, "../views/db-editor-test.ejs"), {
        //   data: allTable,
        // });
        // const html = await renderFile(path.join(__dirname, "../views/db-edit-script.ejs"), {
        //   data: allTable,
        // });
        const html = await renderFile(path.join(__dirname, "../views/db-edit-script2.ejs"), {
          data: allTable,
        });
      
        return new Response(html, {
          headers: { "Content-Type": "text/html" },
        });
      }

    if (req.method === "GET" && url.pathname === "/tom-test") {
        const allTable = await db.select().from(curator_dialog);
        const html = await renderFile(path.join(__dirname, "../views/toms-db-editor-1.ejs"), {
          data: allTable,
        });
      
        return new Response(html, {
          headers: { "Content-Type": "text/html" },
        });
      }

     if (req.method === "POST" && url.pathname === "/save-table") {
        // let changes = req.body?.values();
        let reqJson = await req.json(); // we have to await it turning into json
        // @ts-ignore
        reqJson["unique-changed-rows"]?.forEach(async (element, _index) => {
          console.log("updating row", {element});
          const id = element.id;
          const dialog_line = element.dialog_line;
          const is_deleted = element.is_deleted;
          console.log({is_deleted});
            const context_description = element.context_description;
            await db.update(curator_dialog)
                .set({ dialog_line, context_description, is_deleted })
                .where(eq(curator_dialog.id, id));
        });
        // @ts-ignore
        reqJson["just-new-rows"]?.forEach(async (element, _index) => {
            console.log("adding new row", {element});
            const dialog_line = element.dialog_line;
            const context_description = element.context_description;
            await db.insert(curator_dialog).values({ dialog_line, context_description });
            // if you change the target table, make it dynamic instead of curator_dialog
            // add "is_deleted" as a field
        });

        const allTable = await db.select().from(curator_dialog);
      
        const html = await renderFile(path.join(__dirname, "../views/db-edit-script.ejs"), {
          data: allTable,
        });
        // const html = await renderFile(path.join(__dirname, "../views/db-edit-script2.ejs"), {
        //   data: allTable,
        // });
      
        return new Response(html, {
          headers: { "Content-Type": "text/html" },
        });
    }

    


    return new Response("Not found", { status: 404 });
  }
});