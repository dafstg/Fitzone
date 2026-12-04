(function () {
  function safe(v) { return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  window.renderPendaftaran = async function (containerId, mode) {
    const wrap=document.getElementById(containerId); if(!wrap)return;
    wrap.innerHTML='<p class="text-sm text-gray-500">Memuat data...</p>';
    try {
      const rows=await window.db.daftarPendaftaran();
      if(!rows.length){wrap.innerHTML='<p class="text-sm text-gray-500">Belum ada pendaftaran membership.</p>';return;}
      const adminMode=mode==='admin';
      let html='<div class="overflow-x-auto"><table class="w-full text-sm text-left border-collapse"><thead><tr class="border-b border-gray-200">';
      html+='<th class="py-3 pr-3">Tanggal</th><th class="py-3 pr-3">Nama</th><th class="py-3 pr-3">Email</th><th class="py-3 pr-3">Paket</th><th class="py-3 pr-3">Program</th><th class="py-3 pr-3">Status</th>';
      if(adminMode)html+='<th class="py-3">Aksi</th>';
      html+='</tr></thead><tbody>';
      rows.forEach(d=>{
        const id=safe(d.id); const statuses=['Pending','Approved','Rejected'];
        html+='<tr class="border-b border-gray-100 align-top">';
        const tanggal=d.created_at?new Date(d.created_at).toLocaleDateString('id-ID'):'-';
        html+='<td class="py-3 pr-3 whitespace-nowrap">'+safe(tanggal)+'</td>';
        html+='<td class="py-3 pr-3 min-w-36">'+(adminMode?'<input class="input-form !py-1" data-id="'+id+'" data-field="nama" value="'+safe(d.nama)+'">':safe(d.nama))+'</td>';
        html+='<td class="py-3 pr-3">'+safe(d.email)+'</td>';
        html+='<td class="py-3 pr-3">'+(adminMode?'<input class="input-form !py-1 min-w-24" data-id="'+id+'" data-field="paket" value="'+safe(d.paket)+'">':safe(d.paket))+'</td>';
        html+='<td class="py-3 pr-3">'+(adminMode?'<input class="input-form !py-1 min-w-28" data-id="'+id+'" data-field="program" value="'+safe(d.program)+'">':safe(d.program))+'</td>';
        if(adminMode){html+='<td class="py-3 pr-3"><select class="input-form !py-1 min-w-28" data-id="'+id+'" data-field="status">'+statuses.map(s=>'<option value="'+s+'"'+(d.status===s?' selected':'')+'>'+s+'</option>').join('')+'</select></td>';}
        else {html+='<td class="py-3 pr-3"><span class="inline-block rounded-full px-3 py-1 text-xs font-semibold '+(d.status==='Approved'?'bg-green-100 text-green-700':d.status==='Rejected'?'bg-red-100 text-red-700':'bg-yellow-100 text-yellow-800')+'">'+safe(d.status||'Pending')+'</span></td>';}
        if(adminMode)html+='<td class="py-3 whitespace-nowrap"><button type="button" class="simpan text-biru font-semibold mr-3" data-id="'+id+'">Simpan</button><button type="button" class="hapus text-red-600 font-semibold" data-id="'+id+'">Hapus</button></td>';
        html+='</tr>';
      });
      html+='</tbody></table></div>'; wrap.innerHTML=html;
      if(!adminMode)return;
      wrap.querySelectorAll('.simpan').forEach(btn=>btn.addEventListener('click',async()=>{
        const id=btn.dataset.id; const data={};
        wrap.querySelectorAll('[data-id="'+CSS.escape(id)+'"][data-field]').forEach(el=>data[el.dataset.field]=el.value.trim());
        try{await window.db.ubahPendaftaran(id,data);tampilNotifikasi('Perubahan pendaftaran berhasil disimpan');window.renderPendaftaran(containerId,'admin');}
        catch(e){tampilNotifikasi(e.message||'Gagal menyimpan perubahan');}
      }));
      wrap.querySelectorAll('.hapus').forEach(btn=>btn.addEventListener('click',async()=>{
        if(!confirm('Yakin ingin menghapus pesanan membership ini?'))return;
        try{await window.db.hapusPendaftaran(btn.dataset.id);tampilNotifikasi('Pesanan berhasil dihapus');window.renderPendaftaran(containerId,'admin');}
        catch(e){tampilNotifikasi(e.message||'Gagal menghapus pesanan');}
      }));
    } catch(e){wrap.innerHTML='<p class="text-sm text-red-600">Gagal memuat data pendaftaran.</p>';tampilNotifikasi(e.message||'Gagal memuat data');}
  };
})();
