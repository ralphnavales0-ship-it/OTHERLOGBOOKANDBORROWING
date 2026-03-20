// ================================================================
//  STI College Naga Library System — script.js (clean rebuild)
// ================================================================

/* ── DATA STORE ── */
const DB = {
  get: k       => JSON.parse(localStorage.getItem('sti_' + k) || '[]'),
  set: (k, v)  => localStorage.setItem('sti_' + k, JSON.stringify(v)),
};

/* ── HELPERS ── */
const $   = id  => document.getElementById(id);
const val = id  => ($( id )?.value || '').trim();
const esc = s   => String(s).replace(/'/g, "\\'");
const today = () => new Date().toISOString().split('T')[0];
const nowTime = () => new Date().toLocaleTimeString('en-PH', { hour:'2-digit', minute:'2-digit', hour12:true });
const isOverdue = d => d ? new Date(d) < new Date(today()) : false;
const initials  = n => n.trim().split(' ').map(w => w[0] || '').join('').substring(0,2).toUpperCase();

/* ── SEED DATA ── */
function seedData() {
  if (DB.get('seeded').length) return;
  DB.set('books', [
    { id:'B001', title:'Introduction to Programming',     author:'John Zelle',        category:'Technology',  copies:3, borrowed:1 },
    { id:'B002', title:'Discrete Mathematics',            author:'Kenneth Rosen',     category:'Mathematics', copies:2, borrowed:0 },
    { id:'B003', title:'Data Structures and Algorithms',  author:'Thomas Cormen',     category:'Technology',  copies:4, borrowed:2 },
    { id:'B004', title:'Philippine History',              author:'Teodoro Agoncillo', category:'History',     copies:3, borrowed:1 },
    { id:'B005', title:'Noli Me Tangere',                 author:'José Rizal',        category:'Literature',  copies:5, borrowed:0 },
    { id:'B006', title:'General Chemistry',               author:'Zumdahl & Zumdahl',category:'Science',     copies:2, borrowed:1 },
    { id:'B007', title:'El Filibusterismo',               author:'José Rizal',        category:'Literature',  copies:4, borrowed:0 },
    { id:'B008', title:'Calculus: Early Transcendentals', author:'James Stewart',     category:'Mathematics', copies:3, borrowed:1 },
    { id:'B009', title:'Web Development with JavaScript', author:'Jon Duckett',       category:'Technology',  copies:2, borrowed:0 },
    { id:'B010', title:'Fundamentals of Nursing',         author:'Potter & Perry',    category:'Science',     copies:3, borrowed:2 },
  ]);
  DB.set('students', [
    { id:'S001', sid:'2024-00101', name:'Maria Santos',     course:'BSIT', sec:'2A' },
    { id:'S002', sid:'2024-00102', name:'Juan Reyes',       course:'BSCS', sec:'3B' },
    { id:'S003', sid:'2024-00103', name:'Ana Cruz',         course:'BSBA', sec:'1C' },
    { id:'S004', sid:'2024-00104', name:'Carlo Dela Torre', course:'BSN',  sec:'2B' },
    { id:'S005', sid:'2024-00105', name:'Lisa Mendoza',     course:'BSIT', sec:'1A' },
    { id:'S006', sid:'2024-00106', name:'Mark Aquino',      course:'BSCS', sec:'2A' },
    { id:'S007', sid:'2024-00107', name:'Rhea Villanueva',  course:'BSBA', sec:'3A' },
    { id:'S008', sid:'2024-00108', name:'Nico Bautista',    course:'BSIT', sec:'1B' },
  ]);
  const t = today();
  DB.set('borrows', [
    { id:'BR001', sid:'2024-00101', sname:'Maria Santos',     title:'Introduction to Programming',    author:'John Zelle',        bdate:'2025-03-10', due:t,            ret:null, fee:0 },
    { id:'BR002', sid:'2024-00102', sname:'Juan Reyes',       title:'Data Structures and Algorithms', author:'Thomas Cormen',     bdate:'2025-03-05', due:'2025-03-12', ret:null, fee:0 },
    { id:'BR003', sid:'2024-00103', sname:'Ana Cruz',         title:'Philippine History',             author:'Teodoro Agoncillo', bdate:'2025-03-08', due:'2025-03-15', ret:null, fee:0 },
    { id:'BR004', sid:'2024-00104', sname:'Carlo Dela Torre', title:'General Chemistry',              author:'Zumdahl & Zumdahl', bdate:'2025-03-14', due:'2025-03-21', ret:null, fee:0 },
    { id:'BR005', sid:'2024-00105', sname:'Lisa Mendoza',     title:'Calculus: Early Transcendentals',author:'James Stewart',     bdate:'2025-03-12', due:'2025-03-19', ret:null, fee:0 },
  ]);
  DB.set('log', [
    { id:'L001', sid:'2024-00101', name:'Maria Santos', course:'BSIT', sec:'2A', purpose:'Study / Review', tin:'08:15 AM', tout:'10:30 AM', date:t },
    { id:'L002', sid:'2024-00102', name:'Juan Reyes',   course:'BSCS', sec:'3B', purpose:'Research',       tin:'09:00 AM', tout:'',         date:t },
  ]);
  DB.set('returns', []);
  DB.set('seeded', ['yes']);
}

/* ── TOAST ── */
function toast(msg, type='info', icon='fa-info-circle') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<div class="t-ico"><i class="fas ${icon}"></i></div><span>${msg}</span>`;
  $('toasts').appendChild(el);
  setTimeout(() => { el.style.cssText = 'opacity:0;transform:translateX(20px);transition:.3s'; setTimeout(() => el.remove(), 300); }, 3500);
}

/* ── STATS ── */
function updateStats() {
  const books = DB.get('books');
  const log   = DB.get('log');
  const bors  = DB.get('borrows');
  const t     = today();
  $('stat-books').textContent    = books.reduce((s,b) => s + Math.max(0, b.copies - (b.borrowed||0)), 0);
  $('stat-visits').textContent   = log.filter(l => l.date === t).length;
  $('stat-borrowed').textContent = bors.filter(b => !b.ret).length;
  $('stat-overdue').textContent  = bors.filter(b => !b.ret && isOverdue(b.due)).length;
}

/* ── CLOCK ── */
function startClock() {
  function tick() {
    const now = new Date();
    const ts  = now.toLocaleTimeString('en-PH',  { hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true });
    const ds  = now.toLocaleDateString('en-PH',  { weekday:'long', year:'numeric', month:'long', day:'numeric' });
    if ($('clock-time')) $('clock-time').textContent = ts;
    if ($('clock-date')) $('clock-date').textContent = ds;
    if ($('tp-in'))  $('tp-in').textContent  = ts;
    if ($('tp-out')) $('tp-out').textContent = ts;
  }
  tick();
  setInterval(tick, 1000);
}

/* ── PAGE NAV ── */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.drawer-item').forEach(n => n.classList.remove('active'));
  $('page-' + id).classList.add('active');
  if ($('nav-' + id)) $('nav-' + id).classList.add('active');
  if ($('dnav-' + id)) $('dnav-' + id).classList.add('active');
  window.scrollTo(0, 0);
  if (id === 'logbook') { renderLogToday(); refreshDateBadge(); }
  if (id === 'borrow')  { renderActiveBorrows(); setDefaultDates(); }
  if (id === 'return')  { renderReturnHistory(); $('ret-date').value = today(); }
}

/* ── DRAWER ── */
function toggleDrawer() {
  $('drawer').classList.toggle('open');
  $('drawer-bg').classList.toggle('open');
}

/* ══════════════════════════════════════════
   LOGBOOK — TIME IN / OUT
══════════════════════════════════════════ */

function refreshDateBadge() {
  if ($('logbook-date')) $('logbook-date').textContent =
    new Date().toLocaleDateString('en-PH', { month:'short', day:'numeric', year:'numeric' });
}

/* Switch between Time In and Time Out tabs */
function switchLogTab(tab) {
  const panIn  = $('panel-in');
  const panOut = $('panel-out');
  const tIn    = $('tab-in');
  const tOut   = $('tab-out');
  if (tab === 'in') {
    tIn.classList.add('active');
    tOut.classList.remove('active');
    panIn.classList.remove('hidden');
    panOut.classList.add('hidden');
    closeAC('in-drop');
  } else {
    tOut.classList.add('active');
    tIn.classList.remove('active');
    panOut.classList.remove('hidden');
    panIn.classList.add('hidden');
    renderInsideGrid();
    closeAC('in-drop');
  }
}

/* ── Autocomplete helpers ── */
function closeAC(dropId) {
  const d = $(dropId);
  if (d) d.classList.remove('open');
}

document.addEventListener('click', e => {
  if (!e.target.closest('.ac-wrap')) {
    document.querySelectorAll('.ac-drop').forEach(d => d.classList.remove('open'));
  }
});

function buildAcItem(s, onclick) {
  return `<div class="ac-item" onclick="${onclick}">
    <div class="ac-av">${initials(s.name)}</div>
    <div><div class="ac-name">${s.name}</div><div class="ac-sub">${s.sid} &nbsp;|&nbsp; ${s.course} ${s.sec||''}</div></div>
  </div>`;
}

/* ── Search students for Time In ── */
function searchForTimeIn(q) {
  const drop = $('in-drop');
  if (!q.trim()) { drop.classList.remove('open'); return; }
  const fl = q.toLowerCase();
  const matches = DB.get('students').filter(s =>
    s.name.toLowerCase().includes(fl) || s.sid.toLowerCase().includes(fl)
  );
  if (!matches.length) {
    drop.innerHTML = `<div class="ac-none">No student found for "${q}"</div>`;
  } else {
    drop.innerHTML = matches.map(s =>
      buildAcItem(s, `pickStudentForIn('${esc(s.sid)}','${esc(s.name)}','${esc(s.course)}','${esc(s.sec||'')}')`)
    ).join('');
  }
  drop.classList.add('open');
}

function pickStudentForIn(sid, name, course, sec) {
  $('in-id').value      = sid;
  $('in-name').value    = name;
  $('in-course').value  = course;
  $('in-section').value = sec;
  $('in-search').value  = `${name} (${sid})`;
  closeAC('in-drop');
  $('in-purpose').focus();
  toast('Student found! Select purpose and tap Log Time In.', 'info', 'fa-user-check');
}

/* ── Do Time In ── */
function doTimeIn() {
  const sid     = val('in-id');
  const name    = val('in-name');
  const purpose = val('in-purpose');

  if (!sid || !name || !purpose) {
    toast('Please fill in Student ID, Full Name and Purpose.', 'error', 'fa-exclamation-circle');
    return;
  }

  const log   = DB.get('log');
  const t     = today();
  if (log.find(l => l.sid === sid && l.date === t && !l.tout)) {
    toast(`${name} is already inside. Use Time Out tab to log them out.`, 'error', 'fa-exclamation-circle');
    return;
  }

  const tin = nowTime();
  log.unshift({ id: 'L' + Date.now(), sid, name, course: val('in-course'), sec: val('in-section'), purpose, tin, tout: '', date: t });
  DB.set('log', log);

  // Auto-register student if new
  autoRegister(sid, name, val('in-course'), val('in-section'));

  // Clear form
  ['in-id','in-name','in-course','in-section'].forEach(id => $(id).value = '');
  $('in-purpose').value  = '';
  $('in-search').value   = '';

  renderLogToday();
  updateStats();

  // If time out tab is open, refresh it too
  if (!$('panel-out').classList.contains('hidden')) renderInsideGrid();

  toast(`${name} — Time In at ${tin}`, 'success', 'fa-sign-in-alt');
}

/* ── Render "Currently Inside" cards ── */
function renderInsideGrid() {
  const grid   = $('inside-grid');
  const empty  = $('inside-empty');
  const t      = today();
  const inside = DB.get('log').filter(l => l.date === t && !l.tout);

  if (!inside.length) {
    grid.innerHTML = '';
    grid.classList.add('hidden');
    empty.classList.remove('hidden');
    return;
  }

  grid.classList.remove('hidden');
  empty.classList.add('hidden');

  grid.innerHTML = inside.map(l => `
    <div class="ic" id="ic-${l.id}" onclick="tapOut('${esc(l.id)}','${esc(l.name)}')">
      <div class="ic-av">${initials(l.name)}</div>
      <div class="ic-info">
        <div class="ic-name">${l.name}</div>
        <div class="ic-id">${l.sid}</div>
        <div class="ic-course">${l.course||''} ${l.sec||''}</div>
        <div class="ic-timein"><i class="fas fa-sign-in-alt"></i> ${l.tin}</div>
      </div>
      <i class="fas fa-sign-out-alt ic-logout"></i>
    </div>`
  ).join('');
}

/* ── Tap a card to log out ── */
function tapOut(logId, name) {
  const log   = DB.get('log');
  const entry = log.find(l => l.id === logId);
  if (!entry || entry.tout) return;

  const tout = nowTime();
  entry.tout = tout;
  DB.set('log', log);

  // Animate card out
  const card = $('ic-' + logId);
  if (card) {
    card.classList.add('leaving');
    setTimeout(() => renderInsideGrid(), 420);
  } else {
    renderInsideGrid();
  }

  renderLogToday();
  updateStats();
  toast(`${name} — Time Out at ${tout}`, 'success', 'fa-sign-out-alt');
}

/* ── Render today's log table ── */
function renderLogToday(filter = '') {
  const tbody = $('tb-log-today');
  const t     = today();
  let rows    = DB.get('log').filter(l => l.date === t);
  if (filter) {
    const f = filter.toLowerCase();
    rows = rows.filter(l => l.name.toLowerCase().includes(f) || l.sid.toLowerCase().includes(f));
  }
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="7"><div class="empty"><i class="fas fa-clipboard"></i><span>No entries today.</span></div></td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(l => `
    <tr>
      <td><span class="tag">${l.sid}</span></td>
      <td><strong>${l.name}</strong></td>
      <td>${l.course||'—'} ${l.sec||''}</td>
      <td>${l.purpose}</td>
      <td>${l.tin}</td>
      <td>${l.tout || '<span style="color:var(--g400)">—</span>'}</td>
      <td>${l.tout
        ? '<span class="badge badge-gray"><i class="fas fa-door-open"></i> Out</span>'
        : '<span class="badge badge-blue"><i class="fas fa-circle"></i> In</span>'}</td>
    </tr>`
  ).join('');
}
function filterLog(v) { renderLogToday(v); }

function autoRegister(sid, name, course, sec) {
  const students = DB.get('students');
  if (!students.find(s => s.sid === sid)) {
    students.push({ id:'S'+Date.now(), sid, name, course: course||'', sec: sec||'' });
    DB.set('students', students);
  }
}

/* ══════════════════════════════════════════
   BORROW
══════════════════════════════════════════ */

/* Search students for borrow page */
function searchForBorrow(q) {
  const drop = $('bor-drop');
  if (!q.trim()) { drop.classList.remove('open'); return; }
  const fl = q.toLowerCase();
  const matches = DB.get('students').filter(s =>
    s.name.toLowerCase().includes(fl) || s.sid.toLowerCase().includes(fl)
  );
  if (!matches.length) {
    drop.innerHTML = `<div class="ac-none">No student found</div>`;
  } else {
    drop.innerHTML = matches.map(s =>
      buildAcItem(s, `pickStudentForBorrow('${esc(s.sid)}','${esc(s.name)}')`)
    ).join('');
  }
  drop.classList.add('open');
}

function pickStudentForBorrow(sid, name) {
  $('bor-sid').value    = sid;
  $('bor-name').value   = name;
  $('bor-search').value = `${name} (${sid})`;
  closeAC('bor-drop');
  $('bor-title').focus();
}

/* Live availability check */
function checkBookAvail(title) {
  const el = $('avail-box');
  if (!title.trim()) { el.innerHTML = ''; return; }
  const book = DB.get('books').find(b => b.title.toLowerCase() === title.toLowerCase().trim());
  if (!book) {
    el.innerHTML = `<div class="avail-unk"><i class="fas fa-pen"></i> Custom title — will be recorded as typed</div>`;
  } else if (book.borrowed >= book.copies) {
    el.innerHTML = `<div class="avail-no"><i class="fas fa-times-circle"></i> All ${book.copies} copies are currently borrowed</div>`;
  } else {
    el.innerHTML = `<div class="avail-yes"><i class="fas fa-check-circle"></i> Available — ${book.copies - book.borrowed} of ${book.copies} copies on shelf</div>`;
  }
}

function setDefaultDates() {
  const t  = today();
  const nw = new Date(); nw.setDate(nw.getDate() + 7);
  $('bor-date').value   = t;
  $('bor-return').value = nw.toISOString().split('T')[0];
}

function doBorrow() {
  const sid    = val('bor-sid');
  const sname  = val('bor-name');
  const title  = val('bor-title');
  const due    = val('bor-return');
  const bdate  = val('bor-date');

  if (!sid || !sname || !title || !due) {
    toast('Fill in Student ID, Name, Book Title and Return Date.', 'error', 'fa-exclamation-circle');
    return;
  }

  const bors = DB.get('borrows');
  if (bors.find(b => b.sid === sid && b.title.toLowerCase() === title.toLowerCase() && !b.ret)) {
    toast('This student already has that book borrowed.', 'error', 'fa-exclamation-circle');
    return;
  }

  const books = DB.get('books');
  const book  = books.find(b => b.title.toLowerCase() === title.toLowerCase().trim());
  if (book && book.borrowed >= book.copies) {
    toast('All copies of this book are currently borrowed.', 'error', 'fa-times-circle');
    return;
  }

  bors.unshift({ id:'BR'+Date.now(), sid, sname, title, author: val('bor-author'), bdate: bdate||today(), due, ret:null, fee:0 });
  DB.set('borrows', bors);
  if (book) { book.borrowed = (book.borrowed||0) + 1; DB.set('books', books); }

  autoRegister(sid, sname, '', '');
  ['bor-sid','bor-name','bor-title','bor-author'].forEach(id => $(id).value = '');
  $('bor-search').value  = '';
  $('avail-box').innerHTML = '';
  setDefaultDates();
  renderActiveBorrows();
  updateStats();
  toast(`"${title}" borrowed by ${sname}!`, 'success', 'fa-check-circle');
}

function renderActiveBorrows(filter = '') {
  const tbody = $('tb-active-borrows');
  let rows    = DB.get('borrows').filter(b => !b.ret);
  if (filter) { const f = filter.toLowerCase(); rows = rows.filter(b => b.sname.toLowerCase().includes(f) || b.title.toLowerCase().includes(f)); }
  if (!rows.length) { tbody.innerHTML = `<tr><td colspan="5"><div class="empty"><i class="fas fa-book"></i><span>No active borrows.</span></div></td></tr>`; return; }
  tbody.innerHTML = rows.map(b => {
    const ov = isOverdue(b.due);
    return `<tr class="${ov?'overdue-row':''}">
      <td><span class="tag">${b.sid}</span><br><small style="color:var(--g500)">${b.sname}</small></td>
      <td><strong>${b.title}</strong>${b.author?`<br><small style="color:var(--g400)">${b.author}</small>`:''}</td>
      <td>${b.bdate}</td><td>${b.due}</td>
      <td>${ov?'<span class="badge badge-red"><i class="fas fa-exclamation-triangle"></i> Overdue</span>':'<span class="badge badge-green"><i class="fas fa-check"></i> Active</span>'}</td>
    </tr>`;
  }).join('');
}
function filterActiveBorrows(v) { renderActiveBorrows(v); }

/* ══════════════════════════════════════════
   RETURN
══════════════════════════════════════════ */

function lookupStudentBorrows(sid) {
  const sel  = $('ret-book');
  const rows = DB.get('borrows').filter(b => b.sid === sid && !b.ret);
  sel.innerHTML = rows.length
    ? '<option value="">— Select book —</option>' + rows.map(b => `<option value="${b.id}">${b.title} (Due: ${b.due})</option>`).join('')
    : '<option value="">— No active borrows for this ID —</option>';
  $('fee-box').innerHTML = '';
}

function calcLateFee() {
  const bid = val('ret-book');
  const rd  = val('ret-date');
  if (!bid || !rd) { $('fee-box').innerHTML = ''; return; }
  const rec  = DB.get('borrows').find(b => b.id === bid);
  if (!rec) return;
  const days = Math.max(0, Math.floor((new Date(rd) - new Date(rec.due)) / 86400000));
  const fee  = days * 5;
  $('fee-box').innerHTML = fee > 0
    ? `<div class="fee-late"><div class="fee-lbl"><i class="fas fa-calculator"></i> Late Fee</div><div class="fee-big">₱${fee}.00</div><div class="fee-sub">${days} day(s) overdue × ₱5/day</div></div>`
    : `<div class="fee-ok"><div class="fee-lbl"><i class="fas fa-check-circle"></i> Fee Status</div><div class="fee-big"><i class="fas fa-check"></i> No Late Fee</div><div class="fee-sub">Returned on time — thank you!</div></div>`;
}

function doReturn() {
  const bid = val('ret-book');
  const rd  = val('ret-date');
  if (!bid || !rd) { toast('Fill in all fields.', 'error', 'fa-exclamation-circle'); return; }
  const bors = DB.get('borrows');
  const rec  = bors.find(b => b.id === bid);
  if (!rec) return;
  const days = Math.max(0, Math.floor((new Date(rd) - new Date(rec.due)) / 86400000));
  const fee  = days * 5;
  rec.ret = rd; rec.fee = fee;
  DB.set('borrows', bors);
  const books = DB.get('books');
  const book  = books.find(b => b.title.toLowerCase() === rec.title.toLowerCase());
  if (book && book.borrowed > 0) { book.borrowed--; DB.set('books', books); }
  const rets = DB.get('returns');
  rets.unshift({ ...rec });
  DB.set('returns', rets);
  renderReturnHistory();
  renderActiveBorrows();
  updateStats();
  $('fee-box').innerHTML = '';
  $('ret-book').innerHTML = '<option>— Enter Student ID first —</option>';
  $('ret-sid').value  = '';
  $('ret-date').value = today();
  toast(fee > 0 ? `Book returned. Late fee: ₱${fee}.` : 'Book returned! No late fee.', fee > 0 ? 'error' : 'success', fee > 0 ? 'fa-exclamation-triangle' : 'fa-check-circle');
}

function renderReturnHistory() {
  const tbody = $('tb-returns');
  const rets  = DB.get('returns');
  if (!rets.length) { tbody.innerHTML = `<tr><td colspan="5"><div class="empty"><i class="fas fa-history"></i><span>No returns yet.</span></div></td></tr>`; return; }
  tbody.innerHTML = rets.map(r => `
    <tr>
      <td><span class="tag">${r.sid}</span><br><small style="color:var(--g500)">${r.sname}</small></td>
      <td>${r.title}</td><td>${r.due}</td><td>${r.ret}</td>
      <td>${r.fee > 0 ? `<span class="badge badge-red">₱${r.fee}</span>` : '<span class="badge badge-green">₱0</span>'}</td>
    </tr>`).join('');
}

/* ══════════════════════════════════════════
   ADMIN LOGIN
══════════════════════════════════════════ */
const CREDS_KEY = 'sti_admin_creds';
function getCreds() {
  const s = localStorage.getItem(CREDS_KEY);
  return s ? JSON.parse(s) : { user:'admin', pass:'sti2024' };
}

function openAdminLogin() {
  if (sessionStorage.getItem('sti_admin') === 'yes') { enterAdmin(); return; }
  $('l-user').value = ''; $('l-pass').value = '';
  $('login-err').classList.add('hidden');
  openOverlay('modal-login');
  setTimeout(() => $('l-user').focus(), 200);
}

function doLogin() {
  const user = $('l-user').value.trim();
  const pass = $('l-pass').value;
  const c    = getCreds();
  if (!user || !pass) { showLoginErr('Enter username and password.'); return; }
  if (user === c.user && pass === c.pass) {
    closeOverlay('modal-login');
    sessionStorage.setItem('sti_admin', 'yes');
    sessionStorage.setItem('sti_admin_user', user);
    enterAdmin();
    toast(`Welcome, ${user}!`, 'success', 'fa-shield-alt');
  } else {
    showLoginErr('Incorrect username or password.');
    $('l-pass').value = '';
    const modal = document.querySelector('#modal-login .modal');
    modal.style.animation = 'none';
    modal.offsetHeight;
    modal.style.animation = 'shake .4s ease';
  }
}

function showLoginErr(msg) {
  $('login-err-msg').textContent = msg;
  $('login-err').classList.remove('hidden');
}

function toggleEye() {
  const inp = $('l-pass');
  const ic  = $('eye-btn').querySelector('i');
  inp.type  = inp.type === 'password' ? 'text' : 'password';
  ic.className = inp.type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
}

function enterAdmin() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
  const shell = $('admin-shell');
  shell.classList.remove('hidden');
  shell.classList.add('visible');
  $('admin-uname').textContent = sessionStorage.getItem('sti_admin_user') || 'admin';
  showPanel('overview');
  window.scrollTo(0, 0);
}

function adminLogout() {
  if (!confirm('Log out of Admin Dashboard?')) return;
  sessionStorage.removeItem('sti_admin');
  sessionStorage.removeItem('sti_admin_user');
  const shell = $('admin-shell');
  shell.classList.remove('visible');
  shell.classList.add('hidden');
  showPage('home');
  toast('Logged out.', 'info', 'fa-sign-out-alt');
}

function changePassword() {
  const cur = $('cp-cur').value;
  const nw  = $('cp-new').value;
  const con = $('cp-con').value;
  const c   = getCreds();
  if (!cur || !nw || !con)    { toast('Fill in all password fields.', 'error', 'fa-exclamation-circle'); return; }
  if (cur !== c.pass)         { toast('Current password is incorrect.', 'error', 'fa-times-circle'); return; }
  if (nw.length < 6)          { toast('New password must be at least 6 characters.', 'error', 'fa-exclamation-circle'); return; }
  if (nw !== con)             { toast('New passwords do not match.', 'error', 'fa-times-circle'); return; }
  localStorage.setItem(CREDS_KEY, JSON.stringify({ user: c.user, pass: nw }));
  ['cp-cur','cp-new','cp-con'].forEach(id => $(id).value = '');
  toast('Password updated!', 'success', 'fa-key');
}

/* ══════════════════════════════════════════
   ADMIN PANELS
══════════════════════════════════════════ */
function showPanel(id) {
  document.querySelectorAll('.a-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.s-item').forEach(m => m.classList.remove('active'));
  document.querySelectorAll('.a-tab').forEach(t => t.classList.remove('active'));
  $('apanel-' + id).classList.add('active');
  if ($('amenu-' + id))  $('amenu-' + id).classList.add('active');
  if ($('atab-'  + id))  $('atab-'  + id).classList.add('active');
  if (id === 'overview')       renderOverview();
  if (id === 'books')          renderAdminBooks();
  if (id === 'students')       renderAdminStudents();
  if (id === 'logbook-view')   renderAdminLog();
  if (id === 'borrow-history') renderAdminBorrows();
}

function renderOverview() {
  const books = DB.get('books');
  const log   = DB.get('log');
  const bors  = DB.get('borrows');
  const t     = today();
  const tv    = log.filter(l => l.date === t).length;
  const ab    = bors.filter(b => !b.ret).length;
  const ov    = bors.filter(b => !b.ret && isOverdue(b.due)).length;
  const tb    = books.reduce((s,b) => s + b.copies, 0);
  $('overview-stats').innerHTML = [
    { n:tb,  l:'Total Books',      i:'fa-book',                 bg:'var(--blue-bg)',  c:'var(--blue)'  },
    { n:tv,  l:"Today's Visitors", i:'fa-users',                bg:'var(--green-bg)', c:'var(--green)' },
    { n:ab,  l:'Active Borrows',   i:'fa-bookmark',             bg:'var(--amber-bg)', c:'var(--amber)' },
    { n:ov,  l:'Overdue',          i:'fa-exclamation-triangle', bg:'var(--red-bg)',   c:'var(--red)'   },
  ].map(s => `<div class="sc"><div class="sc-top"><div class="sc-ico" style="background:${s.bg};color:${s.c}"><i class="fas ${s.i}"></i></div></div><div class="sc-num" style="color:${s.c}">${s.n}</div><div class="sc-lbl">${s.l}</div></div>`).join('');
  const recent = [
    ...log.slice(0,3).map(l  => ({ t:'Visit',  b:'badge-blue',  s:l.name,   d:l.purpose,  tm:l.tin })),
    ...bors.slice(0,3).map(b => ({ t:'Borrow', b:'badge-amber', s:b.sname,  d:b.title,    tm:b.bdate })),
  ];
  $('tb-activity').innerHTML = recent.length
    ? recent.map(r => `<tr><td><span class="badge ${r.b}">${r.t}</span></td><td>${r.s}</td><td>${r.d}</td><td>${r.tm}</td></tr>`).join('')
    : `<tr><td colspan="4"><div class="empty"><i class="fas fa-inbox"></i><span>No recent activity.</span></div></td></tr>`;
}

function renderAdminBooks(filter = '') {
  const tbody = $('tb-books');
  let books   = DB.get('books');
  if (filter) { const f = filter.toLowerCase(); books = books.filter(b => b.title.toLowerCase().includes(f) || b.author.toLowerCase().includes(f)); }
  if (!books.length) { tbody.innerHTML = `<tr><td colspan="7"><div class="empty"><i class="fas fa-book"></i><span>No books.</span></div></td></tr>`; return; }
  tbody.innerHTML = books.map(b => {
    const av = b.copies - (b.borrowed||0);
    return `<tr>
      <td><strong>${b.title}</strong></td><td>${b.author}</td><td><span class="tag">${b.category}</span></td>
      <td>${b.copies}</td><td>${av}</td>
      <td>${av>0?'<span class="badge badge-green"><i class="fas fa-check"></i> Available</span>':'<span class="badge badge-red"><i class="fas fa-times"></i> Borrowed</span>'}</td>
      <td style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn btn-outline btn-sm" style="height:28px;padding:0 10px;font-size:11px" onclick="openEditBook('${b.id}')"><i class="fas fa-edit"></i></button>
        <button class="btn btn-danger  btn-sm" style="height:28px;padding:0 10px;font-size:11px" onclick="deleteBook('${b.id}')"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`;
  }).join('');
}
function filterBooks(v) { renderAdminBooks(v); }

function openAddBook() {
  $('book-modal-title').textContent = 'Add New Book';
  $('edit-book-id').value = '';
  ['mb-title','mb-author'].forEach(id => $(id).value = '');
  $('mb-copies').value = 1; $('mb-cat').value = 'General';
  openOverlay('modal-book');
}
function openEditBook(id) {
  const b = DB.get('books').find(x => x.id === id); if (!b) return;
  $('book-modal-title').textContent = 'Edit Book';
  $('edit-book-id').value = id;
  $('mb-title').value  = b.title;
  $('mb-author').value = b.author;
  $('mb-cat').value    = b.category;
  $('mb-copies').value = b.copies;
  openOverlay('modal-book');
}
function saveBook() {
  const title = val('mb-title'), author = val('mb-author');
  if (!title || !author) { toast('Title and author required.', 'error', 'fa-exclamation-circle'); return; }
  const books = DB.get('books'), eid = val('edit-book-id');
  if (eid) {
    const b = books.find(x => x.id === eid);
    if (b) { b.title = title; b.author = author; b.category = val('mb-cat'); b.copies = parseInt(val('mb-copies'))||1; }
    toast('Book updated!', 'success', 'fa-save');
  } else {
    books.push({ id:'B'+Date.now(), title, author, category: val('mb-cat'), copies: parseInt(val('mb-copies'))||1, borrowed:0 });
    toast(`"${title}" added!`, 'success', 'fa-plus');
  }
  DB.set('books', books); closeOverlay('modal-book'); renderAdminBooks(); updateStats();
}
function deleteBook(id) {
  if (!confirm('Delete this book?')) return;
  DB.set('books', DB.get('books').filter(b => b.id !== id));
  renderAdminBooks(); updateStats(); toast('Book removed.', 'info', 'fa-trash');
}

function renderAdminStudents(filter = '') {
  const tbody = $('tb-students');
  let ss      = DB.get('students');
  if (filter) { const f = filter.toLowerCase(); ss = ss.filter(s => s.name.toLowerCase().includes(f) || s.sid.toLowerCase().includes(f)); }
  if (!ss.length) { tbody.innerHTML = `<tr><td colspan="5"><div class="empty"><i class="fas fa-users"></i><span>No students yet.</span></div></td></tr>`; return; }
  tbody.innerHTML = ss.map(s => `<tr>
    <td><span class="tag">${s.sid}</span></td><td><strong>${s.name}</strong></td><td>${s.course||'—'}</td><td>${s.sec||'—'}</td>
    <td style="display:flex;gap:6px;flex-wrap:wrap">
      <button class="btn btn-outline btn-sm" style="height:28px;padding:0 10px;font-size:11px" onclick="openEditStudent('${s.id}')"><i class="fas fa-edit"></i></button>
      <button class="btn btn-danger  btn-sm" style="height:28px;padding:0 10px;font-size:11px" onclick="deleteStudent('${s.id}')"><i class="fas fa-trash"></i></button>
    </td>
  </tr>`).join('');
}
function filterStudents(v) { renderAdminStudents(v); }

function openAddStudent() {
  $('student-modal-title').textContent = 'Add New Student';
  $('edit-student-id').value = '';
  ['ms-id','ms-name','ms-course','ms-section'].forEach(id => $(id).value = '');
  openOverlay('modal-student');
}
function openEditStudent(id) {
  const s = DB.get('students').find(x => x.id === id); if (!s) return;
  $('student-modal-title').textContent = 'Edit Student';
  $('edit-student-id').value = id;
  $('ms-id').value      = s.sid;
  $('ms-name').value    = s.name;
  $('ms-course').value  = s.course;
  $('ms-section').value = s.sec||'';
  openOverlay('modal-student');
}
function saveStudent() {
  const sid = val('ms-id'), name = val('ms-name'), course = val('ms-course');
  if (!sid || !name) { toast('Student ID and Name required.', 'error', 'fa-exclamation-circle'); return; }
  const ss  = DB.get('students'), eid = val('edit-student-id');
  if (eid) {
    const s = ss.find(x => x.id === eid);
    if (s) { s.sid = sid; s.name = name; s.course = course; s.sec = val('ms-section'); }
    toast('Student updated!', 'success', 'fa-save');
  } else {
    if (ss.find(s => s.sid === sid)) { toast('Student ID already exists.', 'error', 'fa-exclamation-circle'); return; }
    ss.push({ id:'S'+Date.now(), sid, name, course, sec: val('ms-section') });
    toast(`${name} registered!`, 'success', 'fa-user-plus');
  }
  DB.set('students', ss); closeOverlay('modal-student'); renderAdminStudents();
}
function deleteStudent(id) {
  if (!confirm('Remove this student?')) return;
  DB.set('students', DB.get('students').filter(s => s.id !== id));
  renderAdminStudents(); toast('Student removed.', 'info', 'fa-trash');
}

function renderAdminLog(filter = '') {
  const tbody = $('tb-log');
  let rows    = DB.get('log');
  if (filter) { const f = filter.toLowerCase(); rows = rows.filter(l => l.name.toLowerCase().includes(f) || l.sid.toLowerCase().includes(f)); }
  if (!rows.length) { tbody.innerHTML = `<tr><td colspan="7"><div class="empty"><i class="fas fa-clipboard"></i><span>No entries.</span></div></td></tr>`; return; }
  tbody.innerHTML = rows.map(l => `<tr>
    <td>${l.date}</td><td><span class="tag">${l.sid}</span></td><td>${l.name}</td>
    <td>${l.course||'—'} ${l.sec||''}</td><td>${l.purpose}</td><td>${l.tin}</td>
    <td>${l.tout||'<span style="color:var(--g400)">—</span>'}</td>
  </tr>`).join('');
}
function filterAdminLog(v) { renderAdminLog(v); }

function renderAdminBorrows(filter = '') {
  const tbody = $('tb-borrows');
  let rows    = DB.get('borrows');
  if (filter) { const f = filter.toLowerCase(); rows = rows.filter(b => b.sname.toLowerCase().includes(f) || b.title.toLowerCase().includes(f) || b.sid.toLowerCase().includes(f)); }
  if (!rows.length) { tbody.innerHTML = `<tr><td colspan="9"><div class="empty"><i class="fas fa-exchange-alt"></i><span>No records.</span></div></td></tr>`; return; }
  tbody.innerHTML = rows.map(b => {
    const ov = !b.ret && isOverdue(b.due);
    return `<tr class="${ov?'overdue-row':''}">
      <td><span class="tag">${b.sid}</span></td><td>${b.sname}</td><td>${b.title}</td><td>${b.author||'—'}</td>
      <td>${b.bdate}</td><td>${b.due}</td>
      <td>${b.ret||'<span style="color:var(--g400)">—</span>'}</td>
      <td>${b.fee>0?`<span class="badge badge-red">₱${b.fee}</span>`:'<span class="badge badge-green">₱0</span>'}</td>
      <td>${b.ret?'<span class="badge badge-gray"><i class="fas fa-check"></i> Returned</span>':ov?'<span class="badge badge-red"><i class="fas fa-exclamation-triangle"></i> Overdue</span>':'<span class="badge badge-green"><i class="fas fa-clock"></i> Active</span>'}</td>
    </tr>`;
  }).join('');
}
function filterBorrowHistory(v) { renderAdminBorrows(v); }

function genReport(type) {
  const t    = today();
  const log  = DB.get('log');
  const bors = DB.get('borrows');
  const books= DB.get('books');
  const out  = $('rpt-out');
  if (type === 'daily') {
    const tl = log.filter(l => l.date === t);
    out.innerHTML = `<div class="tbl-wrap"><div class="tbl-bar"><h3><i class="fas fa-calendar-day"></i> Daily Visitors — ${t}</h3><span class="badge badge-blue">${tl.length} visitors</span></div><div class="tbl-scroll"><table><thead><tr><th>ID</th><th>Name</th><th>Course</th><th>Purpose</th><th>Time In</th><th>Time Out</th></tr></thead><tbody>${tl.length?tl.map(l=>`<tr><td><span class="tag">${l.sid}</span></td><td>${l.name}</td><td>${l.course||'—'}</td><td>${l.purpose}</td><td>${l.tin}</td><td>${l.tout||'—'}</td></tr>`).join(''):`<tr><td colspan="6"><div class="empty"><i class="fas fa-inbox"></i><span>No visitors today.</span></div></td></tr>`}</tbody></table></div></div>`;
  } else if (type === 'borrowed') {
    const ac = bors.filter(b => !b.ret);
    out.innerHTML = `<div class="tbl-wrap"><div class="tbl-bar"><h3><i class="fas fa-book"></i> Currently Borrowed</h3><span class="badge badge-amber">${ac.length} books</span></div><div class="tbl-scroll"><table><thead><tr><th>Student</th><th>Book Title</th><th>Borrowed</th><th>Due</th><th>Status</th></tr></thead><tbody>${ac.length?ac.map(b=>{const ov=isOverdue(b.due);return`<tr class="${ov?'overdue-row':''}"><td>${b.sname}<br><span class="tag">${b.sid}</span></td><td>${b.title}</td><td>${b.bdate}</td><td>${b.due}</td><td>${ov?'<span class="badge badge-red">Overdue</span>':'<span class="badge badge-green">Active</span>'}</td></tr>`}).join(''):`<tr><td colspan="5"><div class="empty"><i class="fas fa-book"></i><span>No active borrows.</span></div></td></tr>`}</tbody></table></div></div>`;
  } else if (type === 'overdue') {
    const ov = bors.filter(b => !b.ret && isOverdue(b.due));
    out.innerHTML = `<div class="tbl-wrap"><div class="tbl-bar"><h3><i class="fas fa-exclamation-triangle"></i> Overdue Books</h3><span class="badge badge-red">${ov.length} overdue</span></div><div class="tbl-scroll"><table><thead><tr><th>Student</th><th>Book Title</th><th>Due Date</th><th>Days</th><th>Est. Fee</th></tr></thead><tbody>${ov.length?ov.map(b=>{const d=Math.floor((new Date()-new Date(b.due))/86400000);return`<tr class="overdue-row"><td>${b.sname}<br><span class="tag">${b.sid}</span></td><td>${b.title}</td><td>${b.due}</td><td><span class="badge badge-red">${d} days</span></td><td><span class="badge badge-red">₱${d*5}</span></td></tr>`}).join(''):`<tr><td colspan="5"><div class="empty"><i class="fas fa-check-circle" style="color:var(--green)"></i><span style="color:var(--green)">No overdue books!</span></div></td></tr>`}</tbody></table></div></div>`;
  } else {
    const students = DB.get('students');
    out.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:16px">
      ${[{n:students.length,l:'Registered Students'},{n:log.length,l:'Total Visits'},{n:bors.length,l:'Total Borrows'},{n:bors.filter(b=>b.ret).length,l:'Returned'},{n:bors.filter(b=>!b.ret&&isOverdue(b.due)).length,l:'Overdue',c:'var(--red)'},{n:'₱'+bors.reduce((s,b)=>s+(b.fee||0),0),l:'Fees Collected'}]
        .map(s=>`<div class="tbl-wrap" style="padding:16px;text-align:center"><div style="font-size:26px;font-weight:700;color:${s.c||'var(--blue)'};">${s.n}</div><div style="font-size:11px;font-weight:600;text-transform:uppercase;color:var(--g500);margin-top:4px">${s.l}</div></div>`).join('')}
    </div><p style="font-size:12px;color:var(--g400);text-align:center">Generated on ${new Date().toLocaleString('en-PH')}</p>`;
  }
  toast('Report generated!', 'success', 'fa-file-alt');
}

/* ── OVERLAY / MODAL ── */
function openOverlay(id)  { $(id).classList.add('open'); }
function closeOverlay(id) { $(id).classList.remove('open'); }
document.addEventListener('click', e => {
  if (e.target.classList.contains('overlay')) closeOverlay(e.target.id);
});

/* ── ADD SHAKE STYLE ── */
const shakeCSS = document.createElement('style');
shakeCSS.textContent = '@keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}';
document.head.appendChild(shakeCSS);

/* ── INIT ── */
seedData();
updateStats();
refreshDateBadge();
setDefaultDates();
startClock();

// Restore admin session on reload
if (sessionStorage.getItem('sti_admin') === 'yes') {
  window.addEventListener('DOMContentLoaded', () => setTimeout(enterAdmin, 100));
}