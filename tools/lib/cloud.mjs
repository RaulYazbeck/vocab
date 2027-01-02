// A pretend cloud: the Firebase SDK replaced by one signed-in user whose
// Firestore reads and writes go to a plain object in the test (`cloud`:
// doc id → JSON). One page context = one device.
//   await joinCloud(ctx, cloud, dev)
//     dev.offline / dev.failReads   the network is down / reads fail
//     dev.delay (ms), dev.hang (n)  slow answers / the next n reads never answer
//     dev.writes                    the ids written, if it is an array
const SDK = `(function(){
  const user = { uid: "u1", displayName: "Test", getIdToken: async () => "t" };
  const auth = { currentUser: user, onAuthStateChanged(cb){ setTimeout(() => cb(user), 30); }, signOut(){}, signInWithPopup(){} };
  const snapOf = (id, d) => ({ id, exists: d != null, data: () => d == null ? undefined : JSON.parse(JSON.stringify(d)) });
  const apps = {
    doc: id => ({ id, get: async () => snapOf(id, await window.__fs("get", id)) }),
    get: async () => { const all = await window.__fs("all"); return { forEach(fn){ Object.entries(all).forEach(([id, d]) => fn(snapOf(id, d))); } }; },
  };
  const db = { collection: () => ({ doc: () => ({ collection: () => apps }) }),
    batch(){ const ops = []; return { set(ref, data){ ops.push([ref.id, JSON.parse(JSON.stringify(data))]); }, commit: () => window.__fs("commit", ops) }; } };
  window.firebase = { initializeApp(){}, firestore: () => db, auth: () => auth };
  window.firebase.auth.GoogleAuthProvider = function(){};
})();`;
export async function joinCloud(ctx, cloud, dev = {}) {
  await ctx.exposeFunction("__fs", async (op, arg) => {
    if (dev.offline) throw new Error("offline");
    if (op !== "commit") {
      if (dev.hang > 0) { dev.hang--; await new Promise(() => {}); }
      if (dev.failReads) throw new Error("offline");
    }
    if (dev.delay) await new Promise(r => setTimeout(r, dev.delay));
    if (op === "get") return cloud[arg] ? JSON.parse(cloud[arg]) : null;
    if (op === "all") return Object.fromEntries(Object.entries(cloud).map(([k, v]) => [k, JSON.parse(v)]));
    if (op === "commit") { arg.forEach(([id, d]) => { cloud[id] = JSON.stringify(d); dev.writes?.push(id); }); return true; }
  });
  // (an address nobody can reach — browser.mjs cuts the network off — answered from here)
  await ctx.route(/firebase-app-compat/, r => r.fulfill({ contentType: "text/javascript", body: SDK }));
  return dev;
}
