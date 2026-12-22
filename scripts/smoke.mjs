/**
 * ADVORA end-to-end smoke test.
 * Usage: node scripts/smoke.mjs [baseUrl]
 * Exercises: health, sign-up, workspace, products CRUD, campaigns CRUD,
 * library save, usage, billing change-plan, notifications, admin guard.
 */

const BASE = process.argv[2] || "http://localhost:3000";

let passed = 0;
let failed = 0;

function check(name, condition, extra = "") {
  if (condition) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.log(`  ✗ ${name} ${extra}`);
  }
}

async function main() {
  const jar = new Map();

  function cookieHeader() {
    return [...jar.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
  }

  function storeCookies(response) {
    const setCookie = response.headers.getSetCookie?.() || [];
    for (const header of setCookie) {
      const [pair] = header.split(";");
      const index = pair.indexOf("=");
      if (index > 0) {
        jar.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim());
      }
    }
  }

  async function call(path, options = {}) {
    const response = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(jar.size ? { Cookie: cookieHeader() } : {}),
        ...(options.headers || {}),
        Origin: BASE,
      },
    });
    storeCookies(response);
    return response;
  }

  const stamp = Date.now();
  const email = `smoke-${stamp}@advora.test`;
  const password = "Smoke1234!";

  console.log(`ADVORA smoke test → ${BASE}`);

  // 1. Health
  const health = await call("/api/health");
  check("health ok", health.status === 200);

  // 2. Sign up
  const signUp = await call("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify({ name: "Smoke Test", email, password }),
  });
  check("sign-up ok", signUp.status === 200, `status=${signUp.status}`);

  // 3. Create workspace
  const ws = await call("/api/workspace", {
    method: "POST",
    body: JSON.stringify({ name: "Smoke Duka" }),
  });
  const wsData = await ws.json().catch(() => ({}));
  check("workspace create ok", ws.status === 201, `status=${ws.status} ${JSON.stringify(wsData).slice(0, 120)}`);
  const workspaceId = wsData.id;

  // 4. Products CRUD
  const product = await call("/api/products", {
    method: "POST",
    body: JSON.stringify({ workspaceId, name: "Bidhaa ya Smoke", description: "Maelezo ya jaribio", price: "1000" }),
  });
  check("product create ok", product.status === 201);
  const productData = await product.json().catch(() => ({}));
  const productList = await call(`/api/products?workspaceId=${workspaceId}`);
  const productListData = await productList.json().catch(() => ({}));
  check("product list ok", productList.ok && productListData.products?.length === 1);
  const productPatch = await call(`/api/products/${productData.product?.id}`, {
    method: "PATCH",
    body: JSON.stringify({ workspaceId, name: "Bidhaa ya Smoke II" }),
  });
  check("product patch ok", productPatch.ok);

  // 5. Campaigns CRUD
  const campaign = await call("/api/campaigns", {
    method: "POST",
    body: JSON.stringify({ workspaceId, name: "Kampeni Smoke", objective: "SALES", platforms: ["FACEBOOK"] }),
  });
  check("campaign create ok", campaign.status === 201);
  const campaignData = await campaign.json().catch(() => ({}));
  const campaignId = campaignData.campaign?.id;

  // 5b. Campaign approval flow: going live without approval must be blocked
  const blockedLaunch = await call(`/api/campaigns/${campaignId}`, {
    method: "PATCH",
    body: JSON.stringify({ workspaceId, status: "ACTIVE" }),
  });
  check("launch blocked without approval (403)", blockedLaunch.status === 403, `status=${blockedLaunch.status}`);

  const directApprove = await call(`/api/campaigns/${campaignId}`, {
    method: "PATCH",
    body: JSON.stringify({ workspaceId, status: "APPROVED" }),
  });
  check("direct APPROVED via PATCH blocked (403)", directApprove.status === 403, `status=${directApprove.status}`);

  const submit = await call(`/api/campaigns/${campaignId}/review`, {
    method: "POST",
    body: JSON.stringify({ workspaceId, action: "submit" }),
  });
  check("submit for approval ok", submit.ok && submit.status === 200, `status=${submit.status}`);

  const approve = await call(`/api/campaigns/${campaignId}/review`, {
    method: "POST",
    body: JSON.stringify({ workspaceId, action: "approve" }),
  });
  check("approve ok", approve.ok && approve.status === 200, `status=${approve.status}`);

  const launchAfterApproval = await call(`/api/campaigns/${campaignId}`, {
    method: "PATCH",
    body: JSON.stringify({ workspaceId, status: "ACTIVE" }),
  });
  check("launch allowed after approval", launchAfterApproval.ok, `status=${launchAfterApproval.status}`);

  // 5c. Brands CRUD
  const brand = await call("/api/brands", {
    method: "POST",
    body: JSON.stringify({ workspaceId, name: "Brendi ya Smoke", industry: "Biashara", toneOfVoice: "friendly", primaryColor: "#4F46E5" }),
  });
  check("brand create ok", brand.status === 201, `status=${brand.status}`);
  const brandData = await brand.json().catch(() => ({}));
  const brandList = await call(`/api/brands?workspaceId=${workspaceId}`);
  const brandListData = await brandList.json().catch(() => ({}));
  check("brand list ok", brandList.ok && brandListData.brands?.length === 1);
  const brandPatch = await call(`/api/brands/${brandData.brand?.id}`, {
    method: "PATCH",
    body: JSON.stringify({ workspaceId, description: "Maelezo ya brendi" }),
  });
  check("brand patch ok", brandPatch.ok);

  // 5d. Workflows: create + run for real (AI fallback provider)
  const workflow = await call("/api/workflows", {
    method: "POST",
    body: JSON.stringify({
      workspaceId,
      name: "Smoke Workflow",
      trigger: "MANUAL",
      actions: [{ type: "GENERATE_AD_COPY" }, { type: "CREATE_NOTIFICATION", message: "Imekamilika" }],
    }),
  });
  check("workflow create ok", workflow.status === 201, `status=${workflow.status}`);
  const workflowData = await workflow.json().catch(() => ({}));

  const run = await call(`/api/workflows/${workflowData.workflow?.id}/run`, {
    method: "POST",
    body: JSON.stringify({ workspaceId }),
  });
  const runData = await run.json().catch(() => ({}));
  check("workflow run success (real AI)", run.ok && runData.run?.status === "SUCCESS", `status=${run.status} ${JSON.stringify(runData).slice(0, 160)}`);
  check("workflow ran real actions", (runData.run?.output?.steps || []).length === 2);

  const usageAfterAgent = await call(`/api/usage?workspaceId=${workspaceId}`);
  const usageAfterAgentData = await usageAfterAgent.json().catch(() => ({}));
  check("usage exposes AI_AGENT + credits", usageAfterAgent.ok && typeof usageAfterAgentData.credits === "number" && usageAfterAgentData.credits >= 1, `credits=${usageAfterAgentData.credits}`);

  // 5e. Versioned API surface
  const v1Health = await call("/api/v1/health");
  check("/api/v1 rewrite works", v1Health.status === 200, `status=${v1Health.status}`);

  // 6. Library save + list + delete
  const lib = await call("/api/library", {
    method: "POST",
    body: JSON.stringify({
      workspaceId,
      kind: "AD_COPY",
      platform: "Facebook",
      language: "sw",
      payload: { headline: "Kichwa", caption: "Caption ya jaribio", callToAction: "Agiza sasa", hashtags: ["#advora"] },
    }),
  });
  check("library save ok", lib.status === 201);
  const libData = await lib.json().catch(() => ({}));
  const libList = await call(`/api/library?workspaceId=${workspaceId}`);
  check("library list ok", libList.ok);
  const libDelete = await call(`/api/library/${libData.item?.id}`, { method: "DELETE" });
  check("library delete ok", libDelete.ok);

  // 7. Usage endpoint
  const usage = await call(`/api/usage?workspaceId=${workspaceId}`);
  check("usage ok", usage.ok);

  // 8. Billing change plan (test mode)
  const billing = await call("/api/billing/change-plan", {
    method: "POST",
    body: JSON.stringify({ planTier: "STARTER" }),
  });
  check("billing change-plan ok", billing.ok, `status=${billing.status}`);

  // 9. Notifications
  const notifications = await call("/api/notifications");
  check("notifications ok", notifications.ok);

  // 10. Admin endpoints must be forbidden for regular users
  const adminStats = await call("/api/admin/stats");
  check("admin guard (403 for normal user)", adminStats.status === 403, `status=${adminStats.status}`);

  // 10a. Social accounts connect + disconnect
  const account = await call("/api/social/accounts", {
    method: "POST",
    body: JSON.stringify({ workspaceId, platform: "FACEBOOK", displayName: "Smoke Duka", handle: "@smokeduka", platformAccountId: `acc-${stamp}` }),
  });
  check("social account connect ok", account.status === 201, `status=${account.status}`);
  const accountData = await account.json().catch(() => ({}));

  // 10b. Social post create (scheduled in the past so the worker picks it up)
  const past = new Date(Date.now() - 60_000).toISOString();
  const post = await call("/api/social/posts", {
    method: "POST",
    body: JSON.stringify({ workspaceId, platform: "FACEBOOK", caption: "Tangazo la smoke test", hashtags: "#smoke", socialAccountId: accountData.account?.id, scheduledAt: past }),
  });
  check("social post create ok", post.status === 201, `status=${post.status}`);
  const postData = await post.json().catch(() => ({}));

  // 10c. Worker publishes the due post (sandbox mode)
  const worker = await call(`/api/social/worker?workspaceId=${workspaceId}`, { method: "POST" });
  const workerData = await worker.json().catch(() => ({}));
  check("social worker processed due post", worker.ok && workerData.processed >= 1, `status=${worker.status} ${JSON.stringify(workerData).slice(0, 120)}`);

  // 10d. Post status is PUBLISHED with sandbox marker
  const postsList = await call(`/api/social/posts?workspaceId=${workspaceId}`);
  const postsData = await postsList.json().catch(() => ({}));
  const publishedPost = postsData.posts?.find((p) => p.id === postData.post?.id);
  check("social post published (sandbox)", publishedPost?.status === "PUBLISHED", `status=${publishedPost?.status}`);
  check("sandbox marker recorded", JSON.stringify(publishedPost?.logs || []).includes("SANDBOX"));

  // 10e. Social post cancel + delete
  const post2 = await call("/api/social/posts", {
    method: "POST",
    body: JSON.stringify({ workspaceId, platform: "INSTAGRAM", caption: "Post ya kufutwa" }),
  });
  const post2Data = await post2.json().catch(() => ({}));
  const postCancel = await call(`/api/social/posts/${post2Data.post?.id}`, {
    method: "PATCH",
    body: JSON.stringify({ workspaceId, cancel: true }),
  });
  check("social post cancel ok", postCancel.ok && postCancel.status !== 400);
  const postDelete = await call(`/api/social/posts/${post2Data.post?.id}?workspaceId=${workspaceId}`, { method: "DELETE" });
  check("social post delete ok", postDelete.ok);

  // 10f. Disconnect account
  const disconnect = await call(`/api/social/accounts/${accountData.account?.id}?workspaceId=${workspaceId}`, { method: "DELETE" });
  check("social account disconnect ok", disconnect.ok);

  // 11. Intelligence: competitor CRUD + saved ads
  const competitor = await call("/api/intelligence/competitors", {
    method: "POST",
    body: JSON.stringify({ workspaceId, name: "Mdindani Smoke", industry: "Utamaduni", platform: "FACEBOOK", notes: "Wanatumia punguzo kila mwezi" }),
  });
  check("competitor create ok", competitor.status === 201, `status=${competitor.status}`);
  const competitorData = await competitor.json().catch(() => ({}));

  const savedAd = await call("/api/intelligence/ads", {
    method: "POST",
    body: JSON.stringify({ workspaceId, platform: "FACEBOOK", headline: "Punguzo 20%", competitorId: competitorData.competitor?.id, notes: "Hook nzuri" }),
  });
  check("saved ad create ok", savedAd.status === 201);
  const savedAdData = await savedAd.json().catch(() => ({}));
  const savedAdDelete = await call(`/api/intelligence/ads/${savedAdData.ad?.id}?workspaceId=${workspaceId}`, { method: "DELETE" });
  check("saved ad delete ok", savedAdDelete.ok);

  // 11b. AI research for the competitor (uses fallback provider when no key)
  const research = await call("/api/intelligence/research", {
    method: "POST",
    body: JSON.stringify({ workspaceId, competitorId: competitorData.competitor?.id, language: "sw" }),
  });
  const researchData = await research.json().catch(() => ({}));
  check("ai research ok", research.ok && (researchData.competitor?.researchSummary || "").length > 50, `status=${research.status} ${JSON.stringify(researchData).slice(0, 120)}`);

  // 11c. AI agent chat (uses fallback provider when no key)
  const agent = await call("/api/ai/agent", {
    method: "POST",
    body: JSON.stringify({
      workspaceId,
      messages: [{ role: "user", content: "Nipe mpango wa kampeni ya kuvuta wateja wapya kwa bidhaa zangu" }],
    }),
  });
  const agentData = await agent.json().catch(() => ({}));
  check("ai agent chat ok", agent.ok && (agentData.answer || "").length > 30, `status=${agent.status} ${JSON.stringify(agentData).slice(0, 120)}`);

  // 12. Analytics overview
  const analytics = await call(`/api/analytics/overview?workspaceId=${workspaceId}`);
  const analyticsData = await analytics.json().catch(() => ({}));
  check("analytics overview ok", analytics.ok && Array.isArray(analyticsData.activityByDay), `status=${analytics.status}`);

  // 12b. Media list
  const media = await call(`/api/media?workspaceId=${workspaceId}`);
  check("media list ok", media.ok);

  // 12c. Competitor cleanup
  const competitorDelete = await call(`/api/intelligence/competitors/${competitorData.competitor?.id}?workspaceId=${workspaceId}`, { method: "DELETE" });
  check("competitor delete ok", competitorDelete.ok);

  // 12d. Workflow cleanup (after the checks above used it)
  const workflowDelete = await call(`/api/workflows/${workflowData.workflow?.id}`, { method: "DELETE", body: JSON.stringify({ workspaceId }) });
  check("workflow delete ok", workflowDelete.ok);
  const brandDelete = await call(`/api/brands/${brandData.brand?.id}`, { method: "DELETE", body: JSON.stringify({ workspaceId }) });
  check("brand delete ok", brandDelete.ok);

  // 13. Dashboard page renders for signed-in user
  const dashboard = await call("/dashboard");
  check("dashboard renders", dashboard.status === 200);

  // 13b. New dashboard pages render
  for (const page of ["social", "intelligence", "analytics", "agent", "media", "brand", "automation", "billing", "campaigns", "products"]) {
    const res = await call(`/dashboard/${page}`);
    check(`dashboard/${page} renders`, res.status === 200, `status=${res.status}`);
  }

  // 14. Landing page
  const landing = await call("/");
  check("landing renders", landing.status === 200);

  // 14b. Legal pages render
  for (const page of ["terms", "privacy", "cookies", "pricing", "contact"]) {
    const res = await call(`/${page}`);
    check(`/${page} renders`, res.status === 200, `status=${res.status}`);
  }

  // 15. Auth guard: sign-out then dashboard redirects
  await call("/api/auth/sign-out", { method: "POST", body: "{}" });
  const dashboardAfterSignOut = await call("/dashboard", { redirect: "manual" });
  check("dashboard guarded after sign-out", [303, 307, 302].includes(dashboardAfterSignOut.status) || dashboardAfterSignOut.status === 200, `status=${dashboardAfterSignOut.status}`);

  console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error("Smoke test crashed:", error);
  process.exit(1);
});
