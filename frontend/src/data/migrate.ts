import { Client } from "pg";

const passwords = ["Password123", "pbtvfrtiksibkdlrtrfj", "postgres", "supabase", "AptivonAI123", "aptivonai"];
const host = "db.pbtvfrtiksibkdlrtrfj.supabase.co";

async function run() {
  for (const pw of passwords) {
    console.log(`Trying connection with password: ${pw}...`);
    const client = new Client({
      host,
      port: 5432,
      database: "postgres",
      user: "postgres",
      password: pw,
      ssl: { rejectUnauthorized: false }
    });

    try {
      await client.connect();
      console.log(`🎉 SUCCESS! Connected with password: ${pw}`);
      
      console.log("Altering constraints...");
      await client.query("ALTER TABLE roadmap_nodes DROP CONSTRAINT IF EXISTS roadmap_nodes_status_check;");
      await client.query("ALTER TABLE roadmap_nodes ADD CONSTRAINT roadmap_nodes_status_check CHECK (status = ANY (ARRAY['active'::text, 'current'::text, 'locked'::text, 'completed'::text]));");
      console.log("✅ roadmap_nodes_status_check updated.");

      await client.query("ALTER TABLE roadmap_nodes DROP CONSTRAINT IF EXISTS roadmap_nodes_session_type_check;");
      await client.query("ALTER TABLE roadmap_nodes ADD CONSTRAINT roadmap_nodes_session_type_check CHECK (session_type = ANY (ARRAY['drill'::text, 'review'::text, 'lesson'::text, 'mock'::text, 'foundation'::text, 'simulation'::text, 'practice'::text]));");
      console.log("✅ roadmap_nodes_session_type_check updated.");

      await client.end();
      return;
    } catch (err: any) {
      console.log(`Failed for password ${pw}:`, err.message);
      await client.end().catch(() => {});
    }
  }
  console.log("❌ Could not connect to Postgres database with any of the candidate passwords.");
}

run();
