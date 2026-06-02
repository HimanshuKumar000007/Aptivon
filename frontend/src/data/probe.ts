import { supabase } from "../lib/supabase";

async function probe() {
  const email = `probe-${Date.now()}@test.com`;
  const password = "Password123";

  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      console.error("Auth sign up failed:", authError.message);
      return;
    }

    const userId = authData.user?.id || "";
    console.log("Registered test user:", userId);

    // Test 1: Insert locked
    const { data: row, error: insErr } = await supabase
      .from("roadmap_nodes")
      .insert({
        user_id: userId,
        position: 1,
        subject: "Math",
        topic: "Test Topic",
        session_type: "drill",
        status: "locked",
        estimated_minutes: 15,
        xp_reward: 20,
        reason: "Test reason"
      })
      .select()
      .single();

    if (insErr) {
      console.error("INSERT locked failed:", insErr.message);
      return;
    }
    console.log("INSERT locked succeeded! ID:", row.id);

    // Test 2: Try updates to different statuses with various column values
    const statuses = ["active", "ACTIVE", "unlocked", "in_progress", "current"];
    for (const s of statuses) {
      console.log(`\n--- Probing UPDATE to status: '${s}' ---`);
      
      // Update status directly
      const { error: updErr } = await supabase
        .from("roadmap_nodes")
        .update({ status: s })
        .eq("id", row.id);
      
      if (!updErr) {
        console.log(`  UPDATE directly to '${s}' SUCCEEDED!`);
      } else {
        console.log(`  UPDATE directly to '${s}' FAILED:`, updErr.message);
      }

      // Update status + unlocked_at
      const { error: updErrWithUnlocked } = await supabase
        .from("roadmap_nodes")
        .update({ 
          status: s,
          unlocked_at: new Date().toISOString()
        })
        .eq("id", row.id);
      
      if (!updErrWithUnlocked) {
        console.log(`  UPDATE to '${s}' + unlocked_at SUCCEEDED!`);
      } else {
        console.log(`  UPDATE to '${s}' + unlocked_at FAILED:`, updErrWithUnlocked.message);
      }
    }

    // Clean up
    await supabase.from("roadmap_nodes").delete().eq("user_id", userId);
    console.log("\nCleanup done.");

  } catch (err: any) {
    console.error("Probe error:", err.message);
  }
}

probe();
