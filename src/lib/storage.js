// localStorage/sessionStorage ba'zi brauzerlarda (maxfiy rejim, in-app brauzerlar) xato beradi.
// Bu yordamchilar hech qachon istisno tashlamaydi.
function store(kind) {
  try {
    return typeof window !== 'undefined' ? window[kind] : null;
  } catch {
    return null;
  }
}

export function readJSON(key, kind = 'localStorage') {
  try {
    const raw = store(kind)?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeJSON(key, value, kind = 'localStorage') {
  try {
    store(kind)?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
