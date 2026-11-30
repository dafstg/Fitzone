(function () {
  function header(token) {
    let h = { apikey: window.DB_KEY, "Content-Type": "application/json" };
    if (token) h.Authorization = "Bearer " + token;
    return h;
  }

  function token() {
    return localStorage.getItem("db_token") || "";
  }

  function simpanSesi(data) {
    localStorage.setItem("db_token", data.access_token || "");
    localStorage.setItem("db_email", (data.user && data.user.email) || "");
  }

  function hapusSesi() {
    localStorage.removeItem("db_token");
    localStorage.removeItem("db_email");
  }

  async function permintaan(path, opsi) {
    let respons = await fetch(window.DB_URL + path, opsi);
    let teks = await respons.text();
    let isi = null;
    try { isi = teks ? JSON.parse(teks) : null; } catch (e) { isi = teks; }
    if (!respons.ok) {
      let pesan = (isi && (isi.msg || isi.message || isi.error_description)) || ("Gagal " + respons.status);
      throw new Error(pesan);
    }
    return isi;
  }

  async function daftar(nama, email, password) {
    let isi = await permintaan("/auth/v1/signup", {
      method: "POST",
      headers: header(""),
      body: JSON.stringify({ email: email, password: password, data: { nama: nama } })
    });
    if (isi && isi.access_token) simpanSesi(isi);
    return isi;
  }

  async function masuk(email, password) {
    let isi = await permintaan("/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: header(""),
      body: JSON.stringify({ email: email, password: password })
    });
    simpanSesi(isi);
    return isi;
  }

  async function keluar() {
    try {
      await permintaan("/auth/v1/logout", { method: "POST", headers: header(token()) });
    } catch (e) {}
    hapusSesi();
  }

  async function pengguna() {
    if (!token()) return null;
    try {
      return await permintaan("/auth/v1/user", { headers: header(token()) });
    } catch (e) {
      hapusSesi();
      return null;
    }
  }

  async function profil(uid) {
    let isi = await permintaan("/rest/v1/profiles?id=eq." + uid + "&select=role,nama,nim", { headers: header(token()) });
    return isi && isi[0] ? isi[0] : null;
  }

  async function simpanProfil(uid, nama) {
    await permintaan("/rest/v1/profiles", {
      method: "POST",
      headers: Object.assign(header(token()), { Prefer: "resolution=merge-duplicates" }),
      body: JSON.stringify({ id: uid, nama: nama, role: "member" })
    });
  }

  async function admin() {
    let user = await pengguna();
    if (!user) return false;
    let p = await profil(user.id);
    return !!(p && p.role === "admin");
  }

  async function daftarPendaftaran() {
    let user = await pengguna();
    if (!user) return [];
    let ada = await admin();
    let path = "/rest/v1/pendaftaran?select=*&order=created_at.desc";
    if (!ada) path += "&user_id=eq." + user.id;
    return await permintaan(path, { headers: header(token()) });
  }

  async function tambahPendaftaran(data) {
    let user = await pengguna();
    if (!user) throw new Error("Silakan masuk terlebih dahulu");
    await simpanProfil(user.id, data.nama);
    let isi = await permintaan("/rest/v1/pendaftaran", {
      method: "POST",
      headers: Object.assign(header(token()), { Prefer: "return=representation" }),
      body: JSON.stringify(Object.assign({}, data, { user_id: user.id }))
    });
    return isi && isi[0] ? isi[0] : null;
  }

  async function ubahPendaftaran(id, data) {
    return await permintaan("/rest/v1/pendaftaran?id=eq." + id, {
      method: "PATCH",
      headers: Object.assign(header(token()), { Prefer: "return=representation" }),
      body: JSON.stringify(data)
    });
  }

  async function hapusPendaftaran(id) {
    return await permintaan("/rest/v1/pendaftaran?id=eq." + id, {
      method: "DELETE",
      headers: header(token())
    });
  }

  window.db = {
    daftar: daftar,
    masuk: masuk,
    keluar: keluar,
    pengguna: pengguna,
    admin: admin,
    daftarPendaftaran: daftarPendaftaran,
    tambahPendaftaran: tambahPendaftaran,
    ubahPendaftaran: ubahPendaftaran,
    hapusPendaftaran: hapusPendaftaran,
    token: token
  };
})();
