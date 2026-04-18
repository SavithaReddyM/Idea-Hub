// =====================================================
// AUTH
// =====================================================
const USERS = [
  { username: 'user1', password: 'pass123', role: 'user' },
  { username: 'user2', password: 'hello456', role: 'user' },
];
const ADMINS = [
  { username: 'admin1', password: 'admin@2024', role: 'admin' },
  { username: 'admin2', password: 'superadmin', role: 'admin' },
  { username: 'admin3', password: 'ideahub#99', role: 'admin' },
];

let currentUser = null;

// =====================================================
// SEED DATA
// =====================================================
const SEED_IDEAS = [
  { id:'idea-1', title:'AI-Powered Plant Doctor', desc:'A mobile app that uses computer vision to diagnose plant diseases from photos and suggest treatments, helping farmers and gardeners protect their crops.', category:'Tech', author:'user1', likes:34, likedBy:[], comments:[{user:'user2',text:'Amazing! Would love to see it for indoor plants too.'}], fileName:null },
  { id:'idea-2', title:'Community Skill Exchange', desc:'A hyperlocal platform where people trade skills — teach guitar lessons in exchange for cooking classes, no money needed. Build stronger communities through sharing.', category:'Social', author:'user2', likes:28, likedBy:[], comments:[], fileName:null },
  { id:'idea-3', title:'Smart Waste Sorting Bin', desc:'IoT-enabled dustbin with sensors and a small screen that identifies waste type and guides users to sort it correctly. Reduces recycling errors by 70%.', category:'Environment', author:'user1', likes:51, likedBy:[], comments:[{user:'user1',text:'Could partner with local municipalities!'}], fileName:null },
  { id:'idea-4', title:'Micro-Mentorship Marketplace', desc:'Book 30-minute video sessions with industry professionals for advice. Professionals earn extra income; learners get targeted, affordable guidance without long commitments.', category:'Business', author:'admin1', likes:42, likedBy:[], comments:[], fileName:null },
  { id:'idea-5', title:'Universal Sign Language Translator', desc:'Wearable gloves with flex sensors that translate sign language gestures into spoken words in real-time, enabling deaf and hearing people to communicate naturally.', category:'Health', author:'user2', likes:67, likedBy:[], comments:[{user:'admin1',text:'This could be life-changing for millions!'}], fileName:null },
  { id:'idea-6', title:'Gamified Financial Literacy for Kids', desc:'An interactive game that teaches children aged 7-14 about saving, budgeting, and investing through fun quests and rewards — building money skills early.', category:'Education', author:'user1', likes:23, likedBy:[], comments:[], fileName:null },
];

// =====================================================
// STATE
// =====================================================
let ideas = [];
let currentFilter = 'all';
let editingId = null;
let deletingId = null;
let commentingId = null;

// =====================================================
// LOCALSTORAGE
// =====================================================
function saveIdeas() { localStorage.setItem('ih_ideas', JSON.stringify(ideas)); }
function loadIdeas() {
  const raw = localStorage.getItem('ih_ideas');
  ideas = raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(SEED_IDEAS));
  if (!raw) saveIdeas();
}

// =====================================================
// AUTH LOGIC
// =====================================================
function doLogin() {
  const u = document.getElementById('loginUsername').value.trim();
  const p = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.classList.add('hidden');

  const match = [...USERS, ...ADMINS].find(a => a.username === u && a.password === p);
  if (!match) { errEl.classList.remove('hidden'); return; }

  currentUser = { username: match.username, role: match.role };
  document.getElementById('loginModal').classList.add('hidden');
  document.getElementById('userLabel').textContent = currentUser.username;
  document.getElementById('adminBadge').classList.toggle('hidden', currentUser.role !== 'admin');
  renderIdeas();
  renderTrending();
}

function doLogout() {
  currentUser = null;
  document.getElementById('loginModal').classList.remove('hidden');
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('loginError').classList.add('hidden');
  document.getElementById('userLabel').textContent = 'Guest';
  document.getElementById('adminBadge').classList.add('hidden');
}

function togglePass() {
  const inp = document.getElementById('loginPassword');
  const icon = document.querySelector('.toggle-pass i');
  inp.type = inp.type === 'password' ? 'text' : 'password';
  icon.className = inp.type === 'password' ? 'fa fa-eye' : 'fa fa-eye-slash';
}

// =====================================================
// DARK MODE
// =====================================================
function toggleDark() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  html.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('darkIcon').className = isDark ? 'fa fa-moon' : 'fa fa-sun';
  localStorage.setItem('ih_theme', isDark ? 'light' : 'dark');
}
function initTheme() {
  if (localStorage.getItem('ih_theme') === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.getElementById('darkIcon').className = 'fa fa-sun';
  }
}

// =====================================================
// NAVBAR
// =====================================================
function toggleMenu() { document.getElementById('navLinks').classList.toggle('open'); }
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
  updateActiveLink();
});
function updateActiveLink() {
  ['home','explore','add-idea','trending','about','contact'].forEach(id => {
    const el = document.getElementById(id);
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (!el || !link) return;
    const scrollY = window.scrollY + 100;
    link.classList.toggle('active', el.offsetTop <= scrollY && el.offsetTop + el.offsetHeight > scrollY);
  });
}
document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', () => document.getElementById('navLinks').classList.remove('open')));

// =====================================================
// RENDER IDEAS
// =====================================================
function getCategoryEmoji(cat) {
  return { Tech:'⚙️', Business:'💼', Social:'🌍', Health:'🏥', Education:'📚', Environment:'🌱' }[cat] || '💡';
}

function renderIdeas() {
  const grid = document.getElementById('ideasGrid');
  const empty = document.getElementById('emptyState');
  const filtered = currentFilter === 'all' ? ideas : ideas.filter(i => i.category === currentFilter);
  grid.innerHTML = '';
  if (filtered.length === 0) { empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  filtered.forEach((idea, idx) => {
    const card = buildCard(idea);
    card.style.animationDelay = `${idx * 0.05}s`;
    grid.appendChild(card);
  });
}

function buildCard(idea) {
  const isOwner = currentUser && currentUser.username === idea.author;
  const isAdmin = currentUser && currentUser.role === 'admin';
  const hasLiked = currentUser && idea.likedBy.includes(currentUser.username);
  const canEdit = isOwner || isAdmin;

  const card = document.createElement('div');
  card.className = 'idea-card';
  card.dataset.id = idea.id;
  card.innerHTML = `
    <div class="card-top">
      <span class="card-category">${getCategoryEmoji(idea.category)} ${idea.category}</span>
      <span class="card-author">by ${escHtml(idea.author)}</span>
    </div>
    <h3>${escHtml(idea.title)}</h3>
    <p>${escHtml(idea.desc)}</p>
    ${idea.fileName ? `<a class="card-file-link" href="#"><i class="fa fa-paperclip"></i> ${escHtml(idea.fileName)}</a>` : ''}
    <div class="card-actions">
      <button class="action-btn ${hasLiked ? 'liked' : ''}" onclick="toggleLike('${idea.id}')">
        ❤️ <span class="like-count">${idea.likes}</span>
      </button>
      <button class="action-btn" onclick="openComments('${idea.id}')">💬 <span>${idea.comments.length}</span></button>
      <div class="spacer"></div>
      ${canEdit ? `<button class="action-btn edit-btn" onclick="openEdit('${idea.id}')"><i class="fa fa-pen"></i></button>` : ''}
      ${canEdit ? `<button class="action-btn del-btn" onclick="openDelete('${idea.id}')"><i class="fa fa-trash"></i></button>` : ''}
    </div>
  `;
  return card;
}

// =====================================================
// LIKE (one per user)
// =====================================================
function toggleLike(id) {
  if (!currentUser) { alert('Please log in to like ideas!'); return; }
  const idea = ideas.find(i => i.id === id);
  if (!idea) return;
  if (idea.likedBy.includes(currentUser.username)) {
    idea.likes--;
    idea.likedBy = idea.likedBy.filter(u => u !== currentUser.username);
  } else {
    idea.likes++;
    idea.likedBy.push(currentUser.username);
  }
  saveIdeas(); renderIdeas(); renderTrending();
}

// =====================================================
// FILTER
// =====================================================
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderIdeas();
  });
});

// =====================================================
// ADD IDEA
// =====================================================
let attachedFileName = null;

document.getElementById('ideaTitle').addEventListener('input', function() { document.getElementById('titleCount').textContent = `${this.value.length}/80`; });
document.getElementById('ideaDesc').addEventListener('input', function() { document.getElementById('descCount').textContent = `${this.value.length}/500`; });

const fileDrop = document.getElementById('fileDrop');
fileDrop.addEventListener('dragover', e => { e.preventDefault(); fileDrop.style.borderColor = 'var(--accent)'; });
fileDrop.addEventListener('dragleave', () => { fileDrop.style.borderColor = ''; });
fileDrop.addEventListener('drop', e => { e.preventDefault(); fileDrop.style.borderColor = ''; if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); });

function handleFile(input) { if (input.files[0]) setFile(input.files[0]); }
function setFile(file) {
  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!['.pdf','.doc','.docx','.ppt','.pptx'].includes(ext)) { alert('Only PDF, DOC, DOCX, PPT, PPTX files allowed.'); return; }
  attachedFileName = file.name;
  document.getElementById('fileLabel').textContent = `📎 ${file.name}`;
}

function submitIdea() {
  if (!currentUser) { alert('Please log in to share an idea!'); return; }
  const title = document.getElementById('ideaTitle').value.trim();
  const desc = document.getElementById('ideaDesc').value.trim();
  const category = document.getElementById('ideaCategory').value;
  const errEl = document.getElementById('formError');
  errEl.classList.add('hidden');

  if (!title || title.length < 5) { showFormError('Title must be at least 5 characters.'); return; }
  if (!desc || desc.length < 20) { showFormError('Description must be at least 20 characters.'); return; }
  if (!category) { showFormError('Please select a category.'); return; }

  ideas.unshift({ id:'idea-'+Date.now(), title, desc, category, author:currentUser.username, likes:0, likedBy:[], comments:[], fileName:attachedFileName });
  saveIdeas(); renderIdeas(); renderTrending();

  document.getElementById('ideaTitle').value = '';
  document.getElementById('ideaDesc').value = '';
  document.getElementById('ideaCategory').value = '';
  document.getElementById('fileLabel').textContent = 'Click or drag a file here';
  document.getElementById('titleCount').textContent = '0/80';
  document.getElementById('descCount').textContent = '0/500';
  attachedFileName = null;

  const alertEl = document.getElementById('successAlert');
  alertEl.classList.remove('hidden');
  setTimeout(() => alertEl.classList.add('hidden'), 3500);
}

function showFormError(msg) {
  const el = document.getElementById('formError');
  el.textContent = msg;
  el.classList.remove('hidden');
}

// =====================================================
// EDIT
// =====================================================
function openEdit(id) {
  const idea = ideas.find(i => i.id === id);
  if (!idea || !canUserEdit(idea)) { alert('No permission to edit this idea.'); return; }
  editingId = id;
  document.getElementById('editTitle').value = idea.title;
  document.getElementById('editDesc').value = idea.desc;
  document.getElementById('editCategory').value = idea.category;
  document.getElementById('editError').classList.add('hidden');
  document.getElementById('editModal').classList.remove('hidden');
}
function canUserEdit(idea) {
  if (!currentUser) return false;
  return currentUser.role === 'admin' || currentUser.username === idea.author;
}
function closeEditModal() { editingId = null; document.getElementById('editModal').classList.add('hidden'); }
function saveEdit() {
  const title = document.getElementById('editTitle').value.trim();
  const desc = document.getElementById('editDesc').value.trim();
  const category = document.getElementById('editCategory').value;
  const errEl = document.getElementById('editError');
  errEl.classList.add('hidden');
  if (!title || title.length < 5) { errEl.textContent = 'Title must be at least 5 characters.'; errEl.classList.remove('hidden'); return; }
  if (!desc || desc.length < 20) { errEl.textContent = 'Description must be at least 20 characters.'; errEl.classList.remove('hidden'); return; }
  const idea = ideas.find(i => i.id === editingId);
  if (idea) { idea.title = title; idea.desc = desc; idea.category = category; saveIdeas(); renderIdeas(); renderTrending(); }
  closeEditModal();
}

// =====================================================
// DELETE
// =====================================================
function openDelete(id) {
  const idea = ideas.find(i => i.id === id);
  if (!idea || !canUserEdit(idea)) { alert('No permission to delete this idea.'); return; }
  deletingId = id;
  document.getElementById('deleteModal').classList.remove('hidden');
}
function closeDeleteModal() { deletingId = null; document.getElementById('deleteModal').classList.add('hidden'); }
function confirmDelete() {
  ideas = ideas.filter(i => i.id !== deletingId);
  saveIdeas(); renderIdeas(); renderTrending(); closeDeleteModal();
}

// =====================================================
// COMMENTS
// =====================================================
function openComments(id) {
  if (!currentUser) { alert('Please log in to view comments!'); return; }
  commentingId = id;
  renderComments();
  document.getElementById('commentModal').classList.remove('hidden');
  document.getElementById('commentInput').value = '';
}
function closeCommentModal() { commentingId = null; document.getElementById('commentModal').classList.add('hidden'); }
function renderComments() {
  const idea = ideas.find(i => i.id === commentingId);
  const list = document.getElementById('commentsList');
  if (!idea || idea.comments.length === 0) { list.innerHTML = '<div class="no-comments">No comments yet. Be the first! 🎉</div>'; return; }
  list.innerHTML = idea.comments.map(c => `
    <div class="comment-item">
      <div class="comment-author">${escHtml(c.user)}</div>
      <div class="comment-text">${escHtml(c.text)}</div>
    </div>
  `).join('');
  list.scrollTop = list.scrollHeight;
}
function addComment() {
  if (!currentUser) return;
  const input = document.getElementById('commentInput');
  const text = input.value.trim();
  if (!text) return;
  const idea = ideas.find(i => i.id === commentingId);
  if (idea) { idea.comments.push({ user: currentUser.username, text }); saveIdeas(); renderComments(); renderIdeas(); input.value = ''; }
}

// =====================================================
// TRENDING
// =====================================================
function renderTrending() {
  const grid = document.getElementById('trendingGrid');
  const top = [...ideas].sort((a, b) => b.likes - a.likes).slice(0, 6);
  grid.innerHTML = top.map((idea, i) => `
    <div class="trending-card">
      <div class="trending-rank">#${i + 1}</div>
      <h3>${escHtml(idea.title)}</h3>
      <p>${escHtml(idea.desc)}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <span class="trending-likes">❤️ ${idea.likes} likes</span>
        <span class="card-category">${getCategoryEmoji(idea.category)} ${idea.category}</span>
      </div>
    </div>
  `).join('');
}

// =====================================================
// CONTACT
// =====================================================
function sendContact() {
  const name = document.getElementById('cName').value.trim();
  const email = document.getElementById('cEmail').value.trim();
  const msg = document.getElementById('cMessage').value.trim();
  if (!name || !email || !msg) { alert('Please fill in all fields.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert('Please enter a valid email.'); return; }
  document.getElementById('contactSuccess').classList.remove('hidden');
  document.getElementById('cName').value = '';
  document.getElementById('cEmail').value = '';
  document.getElementById('cMessage').value = '';
  setTimeout(() => document.getElementById('contactSuccess').classList.add('hidden'), 4000);
}

// =====================================================
// COUNTERS
// =====================================================
function animateCounter(el) {
  const target = +el.dataset.target;
  const step = target / (2000 / 16);
  let current = 0;
  const t = setInterval(() => {
    current += step;
    if (current >= target) { el.textContent = target; clearInterval(t); }
    else el.textContent = Math.floor(current);
  }, 16);
}

// =====================================================
// SCROLL REVEAL
// =====================================================
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.counter').forEach(animateCounter);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// =====================================================
// UTILITY
// =====================================================
function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

// =====================================================
// INIT
// =====================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadIdeas();
  initScrollReveal();

  document.getElementById('loginPassword').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  document.getElementById('loginUsername').addEventListener('keydown', e => { if (e.key === 'Enter') document.getElementById('loginPassword').focus(); });

  document.getElementById('editModal').addEventListener('click', function(e) { if (e.target === this) closeEditModal(); });
  document.getElementById('commentModal').addEventListener('click', function(e) { if (e.target === this) closeCommentModal(); });
  document.getElementById('deleteModal').addEventListener('click', function(e) { if (e.target === this) closeDeleteModal(); });
});