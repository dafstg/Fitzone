(function () {
  function aman(nilai) {
    return String(nilai == null ? '' : nilai)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  window.renderPendaftaran = async function (idWadah) {
    let wadah = document.getElementById(idWadah);
    if (!wadah) return;
    wadah.innerHTML = '<p class="text-sm text-gray-500">Memuat data...</p>';
    try {
      let data = await window.db.daftarPendaftaran();
      if (!data.length) {
        wadah.innerHTML = '<p class="text-sm text-gray-500">Belum ada pendaftaran.</p>';
        return;
      }
      let html = '<div class="overflow-x-auto"><table class="w-full text-sm text-left border-collapse"><thead><tr class="border-b border-gray-200"><th class="py-2 pr-3 font-semibold">Nama</th><th class="py-2 pr-3 font-semibold">Email</th><th class="py-2 pr-3 font-semibold">Paket</th><th class="py-2 pr-3 font-semibold">Program</th><th class="py-2 pr-3 font-semibold">Status</th><th class="py-2 font-semibold">Aksi</th></tr></thead><tbody>';
      let statuses = ['Menunggu', 'Diproses', 'Disetujui', 'Ditolak'];
      data.forEach(function (d) {
        let opsi = statuses.map(function (s) {
          return '<option value="' + s + '"' + (d.status === s ? ' selected' : '') + '>' + s + '</option>';
        }).join('');
        html += '<tr class="border-b border-gray-100">'
          + '<td class="py-2 pr-3 whitespace-nowrap">' + aman(d.nama) + '</td>'
          + '<td class="py-2 pr-3">' + aman(d.email) + '</td>'
          + '<td class="py-2 pr-3"><input class="input-form !py-1" data-id="' + aman(d.id) + '" data-kolom="paket" value="' + aman(d.paket) + '"></td>'
          + '<td class="py-2 pr-3"><input class="input-form !py-1" data-id="' + aman(d.id) + '" data-kolom="program" value="' + aman(d.program) + '"></td>'
          + '<td class="py-2 pr-3"><select class="input-form !py-1 min-w-[9rem]" data-id="' + aman(d.id) + '" data-kolom="status">' + opsi + '</select></td>'
          + '<td class="py-2 whitespace-nowrap"><button type="button" class="simpan text-biru font-semibold mr-3" data-id="' + aman(d.id) + '">Simpan</button><button type="button" class="hapus text-red-600 font-semibold" data-id="' + aman(d.id) + '">Hapus</button></td>'
          + '</tr>';
      });
      html += '</tbody></table></div>';
      wadah.innerHTML = html;

      wadah.querySelectorAll('.simpan').forEach(function (tombol) {
        tombol.addEventListener('click', function () {
          let id = tombol.getAttribute('data-id');
          let paket = wadah.querySelector('[data-id="' + id + '"][data-kolom="paket"]').value;
          let program = wadah.querySelector('[data-id="' + id + '"][data-kolom="program"]').value;
          let status = wadah.querySelector('[data-id="' + id + '"][data-kolom="status"]').value;
          window.db.ubahPendaftaran(id, { paket: paket, program: program, status: status })
            .then(function () {
              tampilNotifikasi('Perubahan tersimpan');
              window.renderPendaftaran(idWadah);
            })
            .catch(function (err) {
              tampilNotifikasi(err.message || 'Gagal menyimpan');
            });
        });
      });

      wadah.querySelectorAll('.hapus').forEach(function (tombol) {
        tombol.addEventListener('click', function () {
          if (!window.confirm('Hapus pendaftaran ini?')) return;
          window.db.hapusPendaftaran(tombol.getAttribute('data-id'))
            .then(function () {
              tampilNotifikasi('Pendaftaran dihapus');
              window.renderPendaftaran(idWadah);
            })
            .catch(function (err) {
              tampilNotifikasi(err.message || 'Gagal menghapus');
            });
        });
      });
    } catch (err) {
      wadah.innerHTML = '<p class="text-sm text-red-600">Gagal memuat data.</p>';
      tampilNotifikasi(err.message || 'Gagal memuat data');
    }
  };
})();
