(function () {
  function header(accessToken) {
    const h = { apikey: window.DB_KEY, "Content-Type": "application/json" };
    if (accessToken) h.Authorization = "Bearer " + accessToken;
    return h;
  }
  function token() { return localStorage.getItem("db_token") || ""; }
  function saveSession(data) {
    localStorage.setItem("db_token", data.access_token || "");
    localStorage.setItem("db_email", (data.user && data.user.email) || "");
  }
  function clearSession() {
    ["db_token", "db_email", "db_nama", "db_role"].forEach(k => localStorage.removeItem(k));
  }
  async function request(path, options) {
    const response = await fetch(window.DB_URL + path, options);
    const raw = await response.text(); let body = null;
    try { body = raw ? JSON.parse(raw) : null; } catch (_) { body = raw; }
    if (!response.ok) throw new Error((body && (body.msg || body.message || body.error_description)) || ("Gagal " + response.status));
    return body;
  }
  async function daftar(nama, email, password) {
    const result = await request("/auth/v1/signup", { method:"POST", headers:header(""), body:JSON.stringify({email,password,data:{nama}}) });
    if (result && result.access_token) { saveSession(result); await ensureProfile(result.user, nama); }
    return result;
  }
  async function masuk(email, password) {
    const result = await request("/auth/v1/token?grant_type=password", { method:"POST", headers:header(""), body:JSON.stringify({email,password}) });
    saveSession(result);
    await ensureProfile(result.user, result.user && result.user.user_metadata && result.user.user_metadata.nama);
    return result;
  }
  async function keluar() {
    try { if (token()) await request("/auth/v1/logout", {method:"POST",headers:header(token())}); } catch (_) {}
    clearSession();
  }
  async function pengguna() {
    if (!token()) return null;
    try { return await request("/auth/v1/user", {headers:header(token())}); }
    catch (_) { clearSession(); return null; }
  }
  async function profil(uid) {
    const rows = await request("/rest/v1/profiles?id=eq."+encodeURIComponent(uid)+"&select=id,role,nama", {headers:header(token())});
    return rows && rows[0] ? rows[0] : null;
  }
  async function ensureProfile(user, nama) {
    if (!user) return null;
    let p = await profil(user.id);
    if (!p) {
      await request("/rest/v1/profiles", {method:"POST",headers:Object.assign(header(token()),{Prefer:"return=representation"}),body:JSON.stringify({id:user.id,nama:nama || (user.user_metadata && user.user_metadata.nama) || (user.email||"").split("@")[0],role:"member"})});
      p = await profil(user.id);
    }
    if (p) { localStorage.setItem("db_nama",p.nama || nama || "Member"); localStorage.setItem("db_role",p.role || "member"); }
    return p;
  }
  async function currentProfile() { const u=await pengguna(); return u ? await ensureProfile(u) : null; }
  async function admin() { const p=await currentProfile(); return !!(p && p.role === "admin"); }
  async function daftarPendaftaran() {
    const u=await pengguna(); if(!u) throw new Error("Silakan masuk terlebih dahulu");
    const isAdmin=await admin();
    let path="/rest/v1/pendaftaran?select=*&order=created_at.desc";
    if(!isAdmin) path += "&user_id=eq."+encodeURIComponent(u.id);
    return await request(path,{headers:header(token())});
  }
  async function tambahPendaftaran(data) {
    const u=await pengguna(); if(!u) throw new Error("Silakan masuk terlebih dahulu");
    const p=await ensureProfile(u,data.nama);
    const rows=await request("/rest/v1/pendaftaran",{method:"POST",headers:Object.assign(header(token()),{Prefer:"return=representation"}),body:JSON.stringify(Object.assign({},data,{user_id:u.id,status:"Pending"}))});
    return rows && rows[0] ? rows[0] : null;
  }
  async function ubahPendaftaran(id,data) {
    if (!(await admin())) throw new Error("Hanya admin yang dapat mengubah pendaftaran");
    return await request("/rest/v1/pendaftaran?id=eq."+encodeURIComponent(id),{method:"PATCH",headers:Object.assign(header(token()),{Prefer:"return=representation"}),body:JSON.stringify(data)});
  }
  async function hapusPendaftaran(id) {
    if (!(await admin())) throw new Error("Hanya admin yang dapat menghapus pendaftaran");
    return await request("/rest/v1/pendaftaran?id=eq."+encodeURIComponent(id),{method:"DELETE",headers:header(token())});
  }
  window.db={daftar,masuk,keluar,pengguna,profil,currentProfile,admin,daftarPendaftaran,tambahPendaftaran,ubahPendaftaran,hapusPendaftaran,token};
})();
