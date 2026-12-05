import { createClient } from "npm:@supabase/supabase-js@2";

// v7: "automations" = the automations the visitor CONFIRMED (ticked in Step 3).
//     "not_confirmed" = on their list but unticked. "industry" = industries they picked from.
// Run this once in the Supabase SQL editor BEFORE deploying this version:
//   alter table public.checklist_submissions add column if not exists industry text;
//   alter table public.checklist_submissions add column if not exists not_confirmed text[];

// CORS lets the checklist page read the reply and tell the client the truth:
// "Thank you" only when the row was really saved.
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
};
const text = (msg: string, status = 200) =>
  new Response(msg, { status, headers: { ...cors, "content-type": "text/plain; charset=utf-8" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const d = new URL(req.url).searchParams.get("d");
  if (!d) return text("Nothing to submit.", 400);

  let p: any;
  try {
    let b64 = d.replace(/-/g, "+").replace(/_/g, "/");
    b64 += "===".slice((b64.length + 3) % 4);
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    p = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return text("This link is not valid.", 400);
  }

  const visitor = String(p.sid ?? "").slice(0, 40);
  const automations = Array.isArray(p.titles)
    ? p.titles.filter((x: unknown) => typeof x === "string").slice(0, 200).map((x: string) => x.slice(0, 120))
    : [];
  const notConfirmed = Array.isArray(p.not_confirmed)
    ? p.not_confirmed.filter((x: unknown) => typeof x === "string").slice(0, 200).map((x: string) => x.slice(0, 120))
    : [];
  const industry = typeof p.industry === "string" && p.industry.trim() ? p.industry.slice(0, 200) : null;
  const other = typeof p.extra === "string" && p.extra.trim() ? p.extra.slice(0, 1500) : null;
  if (!visitor || (!automations.length && !other)) return text("Nothing to submit.", 400);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await sb.from("checklist_submissions").upsert(
    { visitor_id: visitor, industry, automations, not_confirmed: notConfirmed, other_processes: other, submitted_at: new Date().toISOString() },
    { onConflict: "visitor_id" },
  );
  if (error) return text("Sorry, something went wrong. Please try again.", 500);

  return text("Thank you. Your checklist has been received.");
});
