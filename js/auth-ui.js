(function(){
  document.addEventListener('DOMContentLoaded', async function(){
    if(!window.db) return;
    const path=location.pathname.split('/').pop() || 'index.html';
    if(path==='login.html'||path==='daftar.html') return;
    try {
      const user=await window.db.pengguna();
      const desktop=document.querySelector('#menuNavigasi, header nav');
      const mobile=document.getElementById('menuMobile');
      if(!user){
        document.querySelectorAll('a[href="dashboard.html"],a[href="admin.html"]').forEach(a=>{if(a.closest('nav')||a.closest('#menuMobile')) a.style.display='none';});
        return;
      }
      const profile=await window.db.currentProfile();
      const name=(profile&&profile.nama)||localStorage.getItem('db_nama')||(user.email||'Member').split('@')[0];
      const isAdmin=profile&&profile.role==='admin';
      const makeLink=()=>{const a=document.createElement('a');a.href=isAdmin?'admin.html':'dashboard.html';a.className='link-nav';a.textContent=name;a.setAttribute('aria-label','Dashboard '+name);return a;};
      if(desktop){desktop.querySelectorAll('a[href="login.html"],a[href="daftar.html"],a[href="dashboard.html"],a[href="admin.html"]').forEach(a=>a.remove());desktop.appendChild(makeLink());}
      if(mobile){mobile.querySelectorAll('a[href="login.html"],a[href="daftar.html"],a[href="dashboard.html"],a[href="admin.html"]').forEach(a=>a.remove());const a=makeLink();a.className='';mobile.appendChild(a);if(!document.getElementById('tautanKeluarMobile')&&!mobile.querySelector('a[href="#keluar"]')){const out=document.createElement('a');out.href='#keluar';out.textContent='Keluar';out.addEventListener('click',async e=>{e.preventDefault();await window.db.keluar();location.href='index.html';});mobile.appendChild(out);}}
      if(isAdmin){document.querySelectorAll('a[href="gabung.html"]').forEach(a=>{if(a.closest('nav')||a.closest('#menuMobile')) a.style.display='none';});}
    } catch(e){console.warn('Pemeriksaan sesi:',e);}
  });
})();
