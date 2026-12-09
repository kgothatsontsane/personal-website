// Storage can throw in private mode / embedded WebViews — failures degrade to defaults.
function get(kind, key) {
  try { return globalThis[kind]?.getItem(key) ?? null } catch { return null }
}

function set(kind, key, value) {
  try { globalThis[kind]?.setItem(key, value) } catch { /* no storage, no crash */ }
}

export const storage = {
  get: (key) => get('localStorage', key),
  set: (key, value) => set('localStorage', key, value),
  getSession: (key) => get('sessionStorage', key),
  setSession: (key, value) => set('sessionStorage', key, value),
}
