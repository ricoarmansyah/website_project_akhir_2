/* app.js - client-side logic: simpan aduan di localStorage, lacak, admin demo */
function(){
  const STORAGE_KEY = 'samas_reports_v1';

  // Helpers
  function loadReports(){ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  function saveReports(arr){ localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); }
  function generateTicket(){
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth()+1).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');
    const rnd = Math.floor(Math.random()*900+100);
    return SAMAS-${y}${m}${day}-${rnd};
  }

  // Initialize data demo if empty (optional)
  if(loadReports().length === 0){
    const demo = [
      {ticket: generateTicket(), name:'Anonim', contact:'', category:'kebersihan', description:'Sampah di selokan depan pasar', location:'Jl. Merdeka', priority:'normal', status:'Diproses', created: Date.now()},
      {ticket: generateTicket(), name:'Ibu Ani', contact:'08123456', category:'infrastruktur', description:'PJU mati di jalan X', location:'RT 03/RW 02', priority:'urgent', status:'Selesai', created: Date.now()-86400000}
    ];
    saveReports(demo);
  }

  // UI binding for index.html
  document.addEventListener('DOMContentLoaded', ()=>{
    // set years
    const yEl = document.getElementById('year');
    if(yEl) yEl.textContent = new Date().getFullYear();

    const reports = loadReports();
    const total = reports.length;
    const done = reports.filter(r => r.status === 'Selesai').length;
    const statTotal = document.getElementById('statTotal');
    const statDone = document.getElementById('statDone');
    if(statTotal) statTotal.textContent = total;
    if(statDone) statDone.textContent = done;

    // recent list
    const recentList = document.getElementById('recentList');
    if(recentList){
      recentList.innerHTML = '';
      const sorted = reports.slice().sort((a,b)=> b.created - a.created).slice(0,6);
      if(sorted.length === 0) recentList.textContent = 'Belum ada aduan.';
      else{
        const ul = document.createElement('ul');
        ul.className = 'small';
        sorted.forEach<r=>{
          const li = document.createElement('li');
          li.innerHTML = <strong>${r.ticket}</strong> — ${r.category} — <em>${r.status}</em><br><small>${r.description.slice(0,80)}</small>;
          ul.appendChild(li);
        </br>;
        recentList.appendChild(ul);
      }
    }

    // quick track
    const qBtn = document.getElementById('quickTrackBtn');
    if(qBtn){
      qBtn.addEventListener('click', ()=>{
        const q = document.getElementById('quickTicket').value.trim();
        const out = document.getElementById('quickTrackResult');
        if(!q){ out.textContent = 'Masukkan nomor tiket terlebih dahulu.'; return; }
        const found = reports.find(r => r.ticket.toLowerCase() === q.toLowerCase());
        if(!found) out.textContent = 'Tiket tidak ditemukan (demo).';
        else out.innerHTML = Status: <strong>${found.status}</strong> • Terakhir: <small>${new Date(found.created).toLocaleString()}</small>;
      });
    }

    // Admin modal
    const adminBtn = document.getElementById('openAdmin');
    const adminModal = document.getElementById('adminModal');
    const closeAdmin = document.getElementById('closeAdmin');
    if(adminBtn && adminModal){
      adminBtn.addEventListener('click', (e)=>{ e.preventDefault(); adminModal.classList.remove('hidden'); renderAdminList(); });
      if(closeAdmin) closeAdmin.addEventListener('click', ()=> adminModal.classList.add('hidden'));
      const clearBtn = document.getElementById('clearData');
      if(clearBtn) clearBtn.addEventListener('click', ()=> { if(confirm('Hapus semua data demo?')){ localStorage.removeItem(STORAGE_KEY); location.reload(); }});
    }
    function renderAdminList(){
      const adminList = document.getElementById('adminList');
      if(!adminList) return;
      const data = loadReports();
      adminList.innerHTML = '';
      if(data.length === 0) { adminList.textContent = 'Tidak ada aduan.'; return; }
      data.forEach(r=>{
        const div = document.createElement('div');
        div.style.borderBottom = '1px solid #eef6ff';
        div.style.padding = '8px 6px';
        div.innerHTML = `<strong>${r.ticket}</strong> • ${r.category} • <em>${r.priority}</em><br>
          <small>${r.name || 'Anonim'} • ${r.location || '-'} • ${new Date(r.created).toLocaleString()}</small>
          <div style="margin-top:6px">
            <button data-ticket="${r.ticket}" class="btn smallBtn">Toggle Status</button>
            <button data-ticket="${r.ticket}" class="btn ghost smallBtn" style="margin-left:6px">Hapus</button>
          </div>`;
        adminList.appendChild(div);
      });
      // attach handlers
      adminList.querySelectorAll('.smallBtn').forEach(btn=>{
        btn.addEventListener('click', (e)=>{
          const t = btn.getAttribute('data-ticket');
          const data = loadReports();
          const idx = data.findIndex(x => x.ticket === t);
          if(idx === -1) return;
          if(btn.textContent.includes('Toggle')){
            data[idx].status = (data[idx].status === 'Selesai') ? 'Diproses' : 'Selesai';
            saveReports(data);
            renderAdminList();
          } else {
            // delete
            if(confirm('Hapus aduan ' + t + '?')){
              data.splice(idx,1);
              saveReports(data);
              renderAdminList();
            }
          }
        });
      });
    }

    // --- Report page bindings ---
    const complaintForm = document.getElementById('complaintForm');
    if(complaintForm){
      // show year
      const y3 = document.getElementById('year3');
      if(y3) y3.textContent = new Date().getFullYear();

      const photo = document.getElementById('photo');
      const preview = document.getElementById('filePreview');
      const useGeo = document.getElementById('useGeo');
      const priorityBtns = document.querySelectorAll('[data-priority]');
      let priority = 'normal';
      priorityBtns.forEach(b=>{
        b.addEventListener('click', ()=> {
          priority = b.getAttribute('data-priority');
          priorityBtns.forEach(x=> x.classList.remove('active'));
          b.classList.add('active');
        });
      });

      if(photo){
        photo.addEventListener('change', (e)=>{
          const f = e.target.files[0];
          if(!f){ preview.textContent = 'Tidak ada foto'; return; }
          const img = document.createElement('img');
          img.src = URL.createObjectURL(f);
          img.onload = ()=> URL.revokeObjectURL(img.src);
          img.style.maxWidth = '100%'; img.style.maxHeight = '120px';
          preview.innerHTML = ''; preview.appendChild(img);
        });
      }

      if(useGeo){
        useGeo.addEventListener('click', ()=>{
          if(!navigator.geolocation) return alert('Geolocation tidak didukung browser ini.');
          useGeo.textContent = 'Mencari lokasi...';
          navigator.geolocation.getCurrentPosition(pos=>{
            const lat = pos.coords.latitude.toFixed(6);
            const lon = pos.coords.longitude.toFixed(6);
            const locEl = document.getElementById('location');
            if(locEl) locEl.value = Lat:${lat}, Lon:${lon};
            useGeo.textContent = 'Gunakan Lokasi Saya';
          }, err=>{
            useGeo.textContent = 'Gunakan Lokasi Saya';
            alert('Gagal mendapatkan lokasi: ' + err.message);
          }, {timeout:10000});
        });
      }

      const submitBtn = document.getElementById('submitBtn');
      submitBtn.addEventListener('click', (ev)=>{
        ev.preventDefault();
        const name = (document.getElementById('name')||{}).value || '';
        const contact = (document.getElementById('contact')||{}).value || '';
        const category = (document.getElementById('category')||{}).value || '';
        const description = (document.getElementById('description')||{}).value || '';
        const location = (document.getElementById('location')||{}).value || '';
        if(!description.trim()){ alert('Mohon isi deskripsi masalah.'); return; }
        const ticket = generateTicket();
        const payload = {
          ticket, name, contact, category, description,
          location, priority, status:'Diproses', created: Date.now()
        };
        // For demo: if file present, we ignore upload and store without image.
        const data = loadReports();
        data.push(payload);
        saveReports(data);
        // show result
        const res = document.getElementById('formResult');
        if(res) res.innerHTML = <div style="padding:10px;border-radius:8px;background:#f0f9ff;border:1px solid #dbeeff;color:var(--accent);font-weight:700">Aduan terkirim! Nomor tiket: ${ticket}</div>;
        // reset form
        (document.getElementById('complaintForm')||{}).reset && (document.getElementById('complaintForm').reset());
        if(preview) preview.innerHTML = 'Tidak ada foto';
      });
    }

  });
})();
