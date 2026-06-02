import { supabase } from "../lib/supabase";
import { completeMission, unlockNextMission, completeAndAdvanceMission } from "./missionEngine";

async function runTests() {
  const tempEmail = `test-user-${Date.now()}@aptivonai-test.com`;
  const tempPassword = `Password-${Date.now()}`;
  let testUserId = "";

  try {
    console.log("Registering a temporary user to authenticate the session & satisfy RLS:", tempEmail);
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: tempEmail,
      password: tempPassword,
    });

    if (authError) {
      throw new Error(`Failed to sign up temporary user: ${authError.message}`);
    }

    testUserId = authData.user?.id || "";
    if (!testUserId) {
      throw new Error("Temporary user ID was not returned by Supabase.");
    }
    console.log("Successfully registered and authenticated. User ID:", testUserId);

    console.log("\nSetting up mock database nodes for test user...");

    // Setup: Delete any existing nodes (should be empty for new user)
    await supabase.from("roadmap_nodes").delete().eq("user_id", testUserId);

    // Insert 3 test nodes
    const testNodes = [
      {
        user_id: testUserId,
        position: 1,
        subject: "Math",
        topic: "Math Foundations",
        session_type: "drill",
        status: "current",
        unlocked_at: new Date().toISOString(),
        estimated_minutes: 15,
        xp_reward: 20,
        reason: "Start at position 1."
      },
      {
        user_id: testUserId,
        position: 2,
        subject: "Math",
        topic: "Fractions & Decimals",
        session_type: "drill",
        status: "locked",
        estimated_minutes: 15,
        xp_reward: 20,
        reason: "Supporting topic."
      },
      {
        user_id: testUserId,
        position: 3,
        subject: "Math",
        topic: "Basic Geometry",
        session_type: "drill",
        status: "locked",
        estimated_minutes: 30,
        xp_reward: 50,
        reason: "Final topic."
      }
    ];

    const { data: insertedData, error: insertError } = await supabase
      .from("roadmap_nodes")
      .insert(testNodes)
      .select("id, position, status");

    if (insertError) {
      throw new Error(`Failed to insert test nodes: ${insertError.message}`);
    }

    const insertedNodes = insertedData.sort((a, b) => a.position - b.position);
    console.log("Mock nodes successfully inserted:", insertedNodes);

    const node1Id = insertedNodes[0].id;
    const node2Id = insertedNodes[1].id;
    const node3Id = insertedNodes[2].id;

    console.log("\n--- TEST 1: Complete Active Mission (Node 1) ---");
    await completeMission(node1Id);

    // Fetch and assert
    const { data: node1Check, error: err1 } = await supabase
      .from("roadmap_nodes")
      .select("status, completed_at")
      .eq("id", node1Id)
      .single();

    if (err1) throw err1;
    console.log("Node 1 Check:", node1Check);
    if (node1Check.status !== "completed") {
      throw new Error(`TEST 1 FAILED: Expected Node 1 to be completed, but got ${node1Check.status}`);
    }
    if (!node1Check.completed_at) {
      throw new Error("TEST 1 FAILED: Expected completed_at timestamp to be populated.");
    }
    console.log("✅ TEST 1 PASSED: Node 1 successfully completed.");

    console.log("\n--- TEST 2: Unlock Next Mission (Node 2) ---");
    await unlockNextMission(testUserId);

    // Fetch and assert
    const { data: node2Check, error: err2 } = await supabase
      .from("roadmap_nodes")
      .select("status, unlocked_at")
      .eq("id", node2Id)
      .single();

    if (err2) throw err2;
    console.log("Node 2 Check:", node2Check);
    if (node2Check.status !== "current") {
      throw new Error(`TEST 2 FAILED: Expected Node 2 to be current, but got ${node2Check.status}`);
    }
    if (!node2Check.unlocked_at) {
      throw new Error("TEST 2 FAILED: Expected unlocked_at timestamp to be populated.");
    }
    console.log("✅ TEST 2 PASSED: Node 2 successfully activated.");

    console.log("\n--- TEST 3: Complete and Advance Mission (Node 2 -> Node 3) ---");
    await completeAndAdvanceMission(testUserId, node2Id);

    // Fetch Node 2 and Node 3
    const { data: node2Final, error: err2F } = await supabase
      .from("roadmap_nodes")
      .select("status")
      .eq("id", node2Id)
      .single();
    if (err2F) throw err2F;

    const { data: node3Final, error: err3F } = await supabase
      .from("roadmap_nodes")
      .select("status, unlocked_at")
      .eq("id", node3Id)
      .single();
    if (err3F) throw err3F;

    console.log("Node 2 Final Status:", node2Final.status);
    console.log("Node 3 Status:", node3Final.status);

    if (node2Final.status !== "completed") {
      throw new Error(`TEST 3 FAILED: Expected Node 2 to be completed, but got ${node2Final.status}`);
    }
    if (node3Final.status !== "current") {
      throw new Error(`TEST 3 FAILED: Expected Node 3 to be current, but got ${node3Final.status}`);
    }
    console.log("✅ TEST 3 PASSED: Node 2 completed and Node 3 activated.");

    console.log("\n--- TEST 4: Last Mission Completed (Node 3) ---");
    await completeAndAdvanceMission(testUserId, node3Id);

    // Fetch all nodes to check final statuses
    const { data: finalNodes, error: errFinal } = await supabase
      .from("roadmap_nodes")
      .select("position, status")
      .eq("user_id", testUserId)
      .order("position", { ascending: true });

    if (errFinal) throw errFinal;
    console.log("Final Nodes Statuses:", finalNodes);

    const activeNodes = finalNodes.filter(n => n.status === "current");
    if (activeNodes.length > 0) {
      throw new Error(`TEST 4 FAILED: Expected zero active (current) nodes, but found: ${JSON.stringify(activeNodes)}`);
    }

    const allCompleted = finalNodes.every(n => n.status === "completed");
    if (!allCompleted) {
      throw new Error("TEST 4 FAILED: Expected all nodes to be completed.");
    }
    console.log("✅ TEST 4 PASSED: Final mission completed and no new active nodes created.");

  } catch (err: any) {
    console.error("❌ Test execution failed:", err.message);
    process.exit(1);
  } finally {
    if (testUserId) {
      console.log("\nCleaning up test user nodes from database...");
      await supabase.from("roadmap_nodes").delete().eq("user_id", testUserId);
      console.log("Database test clean up completed.");
    }
    console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! 🎉");
  }
}

runTests();
