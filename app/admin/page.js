"use client";
import ImportExport from "./import-export";
import { useEffect, useState, useRef } from "react";
import { db } from "../../lib/db";
export default function Admin() {
  const ref = useRef(null),
    [session, S] = useState(null),
    [c, C] = useState(null),
    [rows, R] = useState([]),
    [msg, M] = useState(""),
    [kind, K] = useState("income"),
    [ready, Y] = useState(false);
  async function load(s) {
    const a = await s.from("campaign").select("*").eq("id", 1).single();
    const b = await s
      .from("transactions")
      .select("*")
      .order("date", { ascending: false });
    C(a.data);
    R(b.data || []);
    if (a.error || b.error) M(a.error?.message || b.error?.message);
  }
  useEffect(() => {
    try {
      const s = db();
      ref.current = s;
      s.auth.getSession().then(({ data }) => {
        S(data.session);
        Y(true);
        if (data.session) load(s);
      });
      const { data } = s.auth.onAuthStateChange((_, session) => {
        S(session);
        if (session) setTimeout(() => load(s), 0);
      });
      return () => data.subscription.unsubscribe();
    } catch (e) {
      M(e.message);
      Y(true);
    }
  }, []);
  async function login(e) {
    e.preventDefault();
    const d = new FormData(e.target);
    const { error } = await ref.current.auth.signInWithPassword({
      email: d.get("email"),
      password: d.get("password"),
    });
    M(error ? error.message : "Signed in");
  }
  async function save(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const { error } = await ref.current
      .from("campaign")
      .update({ ...d, target: Number(d.target) })
      .eq("id", 1);
    M(error ? error.message : "Campaign updated");
    if (!error) load(ref.current);
  }
  async function add(e) {
    e.preventDefault();
    const form = e.currentTarget,
      d = Object.fromEntries(new FormData(form));
    const { error } = await ref.current
      .from("transactions")
      .insert({ ...d, amount: Number(d.amount) });
    M(error ? error.message : "Transaction published");
    if (!error) {
      form.reset();
      load(ref.current);
    }
  }
  async function importRows(imported) {
    const { error } = await ref.current.from("transactions").insert(imported);
    if (error) throw error;
    M(`${imported.length} transactions imported.`);
    load(ref.current);
  }
  return (
    <>
      <h1>Admin CMS</h1>
      <p role="status">{msg}</p>
      {!ready ? (
        <p>Loading…</p>
      ) : !session ? (
        <section>
          <h2>Administrator login</h2>
          <form onSubmit={login}>
            <label>
              Email
              <input name="email" type="email" required />
            </label>
            <label>
              Password
              <input name="password" type="password" required />
            </label>
            <button disabled={!ref.current}>Sign in</button>
          </form>
        </section>
      ) : (
        <>
          <button onClick={() => ref.current.auth.signOut()}>Sign out</button>
          {c && (
            <section>
              <h2>Campaign settings</h2>
              <form key={JSON.stringify(c)} onSubmit={save}>
                {[
                  ["title", "Campaign title"],
                  ["event_date", "Event date (BS or AD)"],
                  ["location", "Location"],
                  ["target", "Fundraising target (NPR)"],
                ].map(([k, v]) => (
                  <label key={k}>
                    {v}
                    <input
                      name={k}
                      defaultValue={c[k]}
                      type={k === "target" ? "number" : "text"}
                      min={k === "target" ? 0 : undefined}
                      required
                    />
                  </label>
                ))}
                <label>
                  Why are we raising funds?
                  <textarea name="purpose" defaultValue={c.purpose} required />
                </label>
                <label>
                  Where will funds be spent?
                  <textarea
                    name="spending"
                    defaultValue={c.spending}
                    required
                  />
                </label>
                <button>Save campaign</button>
              </form>
            </section>
          )}
          <section>
            <h2>Publish transaction</h2>
            <form onSubmit={add}>
              <label>
                Type
                <select
                  name="kind"
                  value={kind}
                  onChange={(e) => K(e.target.value)}
                >
                  <option value="income">Collected amount</option>
                  <option value="expense">Expense</option>
                </select>
              </label>
              <label>
                Public donor / payee name
                <input name="name" required />
              </label>
              <label>
                Title / purpose
                <input name="title" required />
              </label>
              <label>
                Category
                <input
                  name="category"
                  key={kind}
                  defaultValue={kind === "income" ? "Donation" : ""}
                  required
                />
              </label>
              <label>
                Date (AD)
                <input name="date" type="date" required />
              </label>
              <label>
                Amount (NPR)
                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                />
              </label>
              <p>
                Publish only names with consent. Do not enter private bank or
                contact details.
              </p>
              <button>Publish transaction</button>
            </form>
          </section>
          <ImportExport rows={rows} onImported={importRows} />
          <section>
            <h2>Published ledger</h2>
            {rows.map((r) => (
              <p key={r.id}>
                {r.date} · {r.name} · {r.title} · {r.kind} · NPR {r.amount}
              </p>
            ))}
            <small>
              Records are append-only. Contact the database administrator for
              documented corrections.
            </small>
          </section>
        </>
      )}
    </>
  );
}
