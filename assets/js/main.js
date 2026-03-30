// assets/js/main.js  — Labour Bridge (enhanced)

const LS_KEYS = {
  USERS:        "lb_users",
  JOBS:         "lb_jobs",
  NOTIFS:       "lb_notifs",
  CURRENT_USER: "lb_current_user",
  SEEDED:       "lb_seeded",
};

/* ─── Storage helpers ───────────────────────────────── */
function getJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function setJSON(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function uid(prefix = "") {
  return prefix + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

/* ─── Toast ─────────────────────────────────────────── */
function showToast(message, type = "info") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.style.borderColor = type === "error"
    ? "rgba(185,28,28,0.35)"
    : "rgba(200,144,42,0.3)";
  toast.classList.remove("hidden");
  toast.classList.add("visible");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove("visible");
    setTimeout(() => toast.classList.add("hidden"), 300);
  }, 2800);
}

/* ─── Particles ─────────────────────────────────────── */
function initParticles() {
  const container = document.createElement("div");
  container.className = "lb-particles";
  document.body.prepend(container);

  const count = 25;
  const emojis = [];

  for (let i = 0; i < count; i++) {
    const span = document.createElement("span");
    const size = Math.random() * 2 + 1;
    span.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${size}px;
      height: ${size}px;
      animation-duration: ${10 + Math.random() * 20}s;
      animation-delay: ${-Math.random() * 20}s;
      opacity: ${0.2 + Math.random() * 0.5};
    `;
    container.appendChild(span);
  }
}

/* ─── Scroll-aware header ───────────────────────────── */
function initScrollHeader() {
  const header = document.querySelector(".lb-header");
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 20);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ─── Animated counter ──────────────────────────────── */
function animateCounter(el, target, duration = 1200) {
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function initHeroCounters() {
  const counters = document.querySelectorAll("[data-counter]");
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target, parseInt(e.target.dataset.counter));
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => obs.observe(el));
}

/* ─── Card entrance animations ──────────────────────── */
function initScrollReveal() {
  const els = document.querySelectorAll(
    ".card-list-item, .step-card, .dashboard-card, .profile-card, .role-card"
  );
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          e.target.style.animationDelay = (i * 0.04) + "s";
          e.target.style.animationPlayState = "running";
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  els.forEach(el => {
    el.style.animationPlayState = "paused";
    obs.observe(el);
  });
}

/* ─── Ripple effect on buttons ──────────────────────── */
function initRipple() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".lb-btn");
    if (!btn || btn.classList.contains("small")) return;

    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height) * 2;

    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      width: ${size}px;
      height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top - size / 2}px;
      background: rgba(255, 255, 255, 0.3);
      transform: scale(0);
      animation: rippleEffect 0.5s ease-out forwards;
      pointer-events: none;
    `;

    if (!document.getElementById("rippleStyle")) {
      const style = document.createElement("style");
      style.id = "rippleStyle";
      style.textContent = `
        @keyframes rippleEffect {
          to { transform: scale(1); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    btn.style.position = "relative";
    btn.style.overflow = "hidden";
    btn.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });
}

/* ─── Floating background icons (home page) ─────────── */
function initHomeBackgroundIcons() {
  const hero = document.querySelector(".home-main");
  if (!hero) return;

  const wrapper = document.createElement("div");
  wrapper.className = "home-bg-icons";

  const icons = ["🏗", "🔧", "🪚", "⚒", "🧱", "🔩", "🪜", "🛠", "⚙️", "🏚"];
  icons.forEach((icon, i) => {
    const span = document.createElement("span");
    span.textContent = icon;
    span.style.cssText = `
      left: ${8 + Math.random() * 84}%;
      top: ${5 + Math.random() * 90}%;
      animation-delay: ${-i * 1.1}s;
      animation-duration: ${6 + Math.random() * 6}s;
      font-size: ${1.5 + Math.random() * 1.5}rem;
    `;
    wrapper.appendChild(span);
  });

  hero.prepend(wrapper);
}

/* ─── Browser notifications ─────────────────────────── */
function requestNotificationPermission() {
  if (!("Notification" in window)) return;
  if (Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
}

function showBrowserNotification(title, body) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try { new Notification(title, { body }); } catch {}
}

/* ─── Haversine ─────────────────────────────────────── */
function distanceKm(lat1, lon1, lat2, lon2) {
  if ([lat1, lon1, lat2, lon2].some(v => typeof v !== "number")) return null;
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

/* ─── Data helpers ──────────────────────────────────── */
const getUsers = ()  => getJSON(LS_KEYS.USERS,  []);
const saveUsers = u  => setJSON(LS_KEYS.USERS,  u);
const getJobs   = () => getJSON(LS_KEYS.JOBS,   []);
const saveJobs  = j  => setJSON(LS_KEYS.JOBS,   j);
const getNotifs = () => getJSON(LS_KEYS.NOTIFS, []);
const saveNotifs= n  => setJSON(LS_KEYS.NOTIFS, n);

function setCurrentUser(user) {
  if (!user) localStorage.removeItem(LS_KEYS.CURRENT_USER);
  else localStorage.setItem(LS_KEYS.CURRENT_USER, user.id);
}

function getCurrentUser() {
  const id = localStorage.getItem(LS_KEYS.CURRENT_USER);
  if (!id) return null;
  return getUsers().find(u => u.id === id) || null;
}

function requireAuth(role, redirectTo) {
  const u = getCurrentUser();
  if (!u || u.role !== role) {
    if (redirectTo) window.location.href = redirectTo;
    return null;
  }
  return u;
}

/* ─── Seed demo data ────────────────────────────────── */
function seedDemoData() {
  if (localStorage.getItem(LS_KEYS.SEEDED)) return;
  const users = [
    {
      id: uid("worker_"), role: "worker", name: "Ravi Kumar",
      email: "ravi@example.com", password: "123456",
      location: "Koramangala, Bengaluru", lat: 12.9352, lng: 77.6245,
      skills: ["masonry", "general-labour"], experience: 3, rating: 4.3,
    },
    {
      id: uid("worker_"), role: "worker", name: "Salma Begum",
      email: "salma@example.com", password: "123456",
      location: "Whitefield, Bengaluru", lat: 12.9698, lng: 77.7500,
      skills: ["painting", "general-labour"], experience: 4, rating: 4.7,
    },
    {
      id: uid("worker_"), role: "worker", name: "Manoj Singh",
      email: "manoj@example.com", password: "123456",
      location: "Yeshwanthpur, Bengaluru", lat: 13.0185, lng: 77.5540,
      skills: ["electrician"], experience: 2, rating: 4.1,
    },
    {
      id: uid("provider_"), role: "provider", name: "Skyline Constructions",
      email: "skyline@example.com", password: "123456",
      location: "Koramangala, Bengaluru", lat: 12.9352, lng: 77.6245,
    },
  ];
  const providerId = users.find(u => u.role === "provider").id;
  const jobs = [
    {
      id: uid("job_"), title: "Residential painting work",
      description: "Painting 2BHK flat interiors, including walls and doors.",
      skillRequired: "painting", wage: 900,
      location: "Whitefield, Bengaluru", lat: 12.9698, lng: 77.7500,
      providerId, createdAt: Date.now() - 1000*60*60*8,
    },
    {
      id: uid("job_"), title: "Electrical wiring support",
      description: "Assist senior electrician with wiring and fixtures in a new apartment block.",
      skillRequired: "electrician", wage: 1000,
      location: "Yeshwanthpur, Bengaluru", lat: 13.0185, lng: 77.5540,
      providerId, createdAt: Date.now() - 1000*60*60*4,
    },
    {
      id: uid("job_"), title: "Masonry work – compound wall",
      description: "Construct compound wall for an independent house site.",
      skillRequired: "masonry", wage: 1100,
      location: "Koramangala, Bengaluru", lat: 12.9352, lng: 77.6245,
      providerId, createdAt: Date.now() - 1000*60*60*24,
    },
  ];
  setJSON(LS_KEYS.USERS, users);
  setJSON(LS_KEYS.JOBS, jobs);
  setJSON(LS_KEYS.NOTIFS, []);
  localStorage.setItem(LS_KEYS.SEEDED, "1");
}

/* ─── Voice search ──────────────────────────────────── */
function setupVoiceSearch(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(btnId);
  if (!input || !btn) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { btn.disabled = true; btn.title = "Voice search not supported"; return; }
  const recognition = new SR();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  let listening = false;
  recognition.addEventListener("start", () => { listening = true;  btn.textContent = "🎙"; btn.classList.add("active"); });
  recognition.addEventListener("end",   () => { listening = false; btn.textContent = "🎤"; btn.classList.remove("active"); });
  recognition.addEventListener("result", e => {
    const t = e.results[0][0].transcript;
    input.value = t;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    showToast(`Heard: "${t}"`);
  });
  btn.addEventListener("click", () => {
    if (listening) recognition.stop();
    else try { recognition.start(); } catch {}
  });
}

/* ─── Auth ──────────────────────────────────────────── */
function initAuth(role) {
  const formId = role === "worker" ? "workerRegisterForm" : "providerRegisterForm";
  const loginId = role === "worker" ? "workerLoginForm" : "providerLoginForm";
  const registerForm = document.getElementById(formId);
  const loginForm    = document.getElementById(loginId);

  if (registerForm) {
    registerForm.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(registerForm);
      const name     = fd.get("name")?.trim();
      const email    = fd.get("email")?.trim().toLowerCase();
      const password = fd.get("password")?.trim();
      const location = fd.get("location")?.trim();
      if (!name || !email || !password || !location) {
        showToast("Please fill all required fields.", "error"); return;
      }
      const users = getUsers();
      if (users.find(u => u.email === email && u.role === role)) {
        showToast("User with this email already exists.", "error"); return;
      }
      const user = { id: uid(role + "_"), role, name, email, password, location };
      if (role === "worker") {
        user.experience = parseFloat(fd.get("experience") || "0") || 0;
        user.skills = fd.getAll("skills");
        user.rating = 4.0 + Math.random();
      }
      users.push(user);
      saveUsers(users);
      showToast("Registration successful! You can now log in.");
      registerForm.reset();
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", e => {
      e.preventDefault();
      const fd = new FormData(loginForm);
      const email    = fd.get("email")?.trim().toLowerCase();
      const password = fd.get("password")?.trim();
      const user = getUsers().find(u => u.email === email && u.password === password && u.role === role);
      if (!user) { showToast("Invalid email or password.", "error"); return; }
      setCurrentUser(user);
      showToast("Welcome back!");
      const btn = loginForm.querySelector('button[type="submit"]');
      if (btn) { btn.textContent = "Logging in…"; btn.disabled = true; }
      setTimeout(() => {
        window.location.href = role === "worker" ? "worker-dashboard.html" : "provider-dashboard.html";
      }, 700);
    });
  }
}

/* ─── Home page ─────────────────────────────────────── */
function initHomePage() {
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
  initHomeBackgroundIcons();
  initHeroCounters();
  initParallax(); 
}

function initHowItWorksPage() {
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
}

/* ─── Worker dashboard ──────────────────────────────── */
let jobModalCurrentJob = null;
let jobModalCurrentDistance = null;

function initWorkerDashboard() {
  const user = requireAuth("worker", "worker-login.html");
  if (!user) return;

  const welcome = document.getElementById("workerWelcome");
  if (welcome) {
    welcome.textContent = `Hi, ${user.name}`;
    welcome.style.animation = "slideDown 0.4s var(--ease-out) both";
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      setCurrentUser(null);
      window.location.href = "index.html";
    });
  }

  const bell       = document.getElementById("notificationBell");
  const panel      = document.getElementById("notificationPanel");
  const closePanel = document.getElementById("closeNotificationPanel");

  if (bell && panel) {
    bell.addEventListener("click", () => {
      const isHidden = panel.classList.contains("hidden");
      panel.classList.toggle("hidden");
      if (isHidden) renderWorkerNotifs(user);
    });
  }
  if (closePanel && panel) {
    closePanel.addEventListener("click", () => panel.classList.add("hidden"));
  }

  // Geolocation
  if (user.lat == null || user.lng == null) {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const users = getUsers();
          const idx = users.findIndex(u => u.id === user.id);
          if (idx >= 0) {
            users[idx].lat = pos.coords.latitude;
            users[idx].lng = pos.coords.longitude;
            saveUsers(users);
          }
          renderJobsForWorker(users[idx] || user);
        },
        () => renderJobsForWorker(user),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      renderJobsForWorker(user);
    }
  } else {
    renderJobsForWorker(user);
  }

  setupVoiceSearch("jobSearchInput", "jobVoiceBtn");
  const jobSearchInput = document.getElementById("jobSearchInput");
  if (jobSearchInput) {
    jobSearchInput.addEventListener("input", () => {
      const u = getCurrentUser() || user;
      renderJobsForWorker(u, jobSearchInput.value);
    });
  }

  initJobModal();
  updateWorkerNotifBadge(user);
}

function renderJobsForWorker(worker, searchTerm = "") {
  const container = document.getElementById("jobsList");
  if (!container) return;

  const jobs = getJobs();
  const term = searchTerm.toLowerCase();
  const workerSkills = Array.isArray(worker.skills) ? worker.skills : [];

  let enriched = jobs.map(job => {
    const matchesSkill  = !workerSkills.length || workerSkills.includes(job.skillRequired);
    const haystack = (job.title + " " + job.description + " " + job.location).toLowerCase();
    const matchesSearch = !term || haystack.includes(term);
    const dist = (worker.lat != null && job.lat != null)
      ? distanceKm(worker.lat, worker.lng, job.lat, job.lng)
      : null;
    return { job, matchesSkill, matchesSearch, distance: dist };
  });

  let filtered = enriched.filter(x => x.matchesSkill && x.matchesSearch);
  filtered.sort((a, b) => {
    if (a.distance == null && b.distance == null) return b.job.createdAt - a.job.createdAt;
    if (a.distance == null) return 1;
    if (b.distance == null) return -1;
    return a.distance - b.distance;
  });

  if (!filtered.length) {
    container.innerHTML = `<p style="color:var(--text-muted);padding:16px 0;">No matching jobs found. Try adjusting your search or updating your skills.</p>`;
    return;
  }

  const users = getUsers();
  container.innerHTML = "";

  filtered.forEach(({ job, distance }, idx) => {
    const provider = users.find(u => u.id === job.providerId);
    const providerName = provider ? provider.name : "Job provider";
    const distLabel = typeof distance === "number" ? distance.toFixed(1) + " km away" : "Distance N/A";
    const hoursAgo = Math.max(1, Math.round((Date.now() - job.createdAt) / (1000 * 60 * 60)));

    const card = document.createElement("article");
    card.className = "card-list-item";
    card.style.animationDelay = (idx * 0.05) + "s";
    card.innerHTML = `
      <div>
        <h3>${job.title}</h3>
        <p>${job.description}</p>
        <div class="tag-row">
          <span class="tag blue">${job.location}</span>
          <span class="tag orange">₹${job.wage} / day</span>
          <span class="tag">Skill: ${job.skillRequired.replace(/-/g, " ")}</span>
          <span class="tag green">${distLabel}</span>
        </div>
      </div>
      <div class="card-actions">
        <div style="display:flex;flex-direction:column;gap:6px;">
          <button class="lb-btn tertiary small" data-view-job="${job.id}">View details</button>
          <button class="lb-btn primary small" data-apply-job="${job.id}">Apply now</button>
        </div>
        <div class="card-meta">
          ${hoursAgo}h ago · ${providerName}
        </div>
      </div>
    `;
    container.appendChild(card);

    card.querySelector("[data-view-job]")?.addEventListener("click", () => {
      jobModalCurrentJob = job;
      jobModalCurrentDistance = distance;
      openJobModal(job, provider, distance);
    });
    card.querySelector("[data-apply-job]")?.addEventListener("click", () => {
      applyForJob(worker, job.id);
      // Visual feedback on the card
      card.style.borderColor = "rgba(29,122,82,0.5)";
      setTimeout(() => card.style.borderColor = "", 1500);
    });
  });

  initScrollReveal();
}

function applyForJob(worker, jobId) {
  const job = getJobs().find(j => j.id === jobId);
  if (!job) { showToast("Job not found.", "error"); return; }
  const notifs = getNotifs();
  notifs.push({
    id: uid("notif_"), type: "job_application",
    toUserId: job.providerId, fromUserId: worker.id,
    jobId: job.id, status: "pending",
    message: `${worker.name} applied for "${job.title}".`,
    createdAt: Date.now(),
  });
  saveNotifs(notifs);
  showToast("Application sent! Provider will be notified.");
  showBrowserNotification("LabourBridge", `You applied for "${job.title}".`);
}

function renderWorkerNotifs(worker) {
  const container = document.getElementById("notificationList");
  if (!container) return;
  const notifs = getNotifs()
    .filter(n => n.toUserId === worker.id && n.type === "job_request")
    .sort((a, b) => b.createdAt - a.createdAt);
  const users = getUsers();
  const jobs = getJobs();

  if (!notifs.length) {
    container.innerHTML = "<p style='color:var(--text-muted)'>No new requests yet.</p>";
    return;
  }

  container.innerHTML = "";
  notifs.forEach(n => {
    const fromUser = users.find(u => u.id === n.fromUserId);
    const job = jobs.find(j => j.id === n.jobId);
    const org = fromUser ? fromUser.name : "Job provider";
    const statusText = { accepted: "Accepted ✓", rejected: "Rejected", pending: "Pending…" }[n.status] || n.status;

    const item = document.createElement("div");
    item.className = "notification-item";
    item.innerHTML = `
      <div>${n.message}</div>
      <div class="notification-meta">
        From: ${org}${job ? ` · ${job.title}` : ""} · <strong>${statusText}</strong>
      </div>
      ${n.status === "pending" ? `
      <div class="notification-actions">
        <button class="lb-btn primary small" data-action="accept" data-id="${n.id}">Accept</button>
        <button class="lb-btn tertiary small" data-action="reject" data-id="${n.id}">Decline</button>
      </div>` : ""}
    `;
    container.appendChild(item);
  });

  container.querySelectorAll("button[data-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      updateWorkerNotifStatus(worker, btn.dataset.id, btn.dataset.action);
    });
  });
}

function updateWorkerNotifStatus(worker, notifId, action) {
  const notifs = getNotifs();
  const notif = notifs.find(n => n.id === notifId);
  if (!notif) return;
  notif.status = action === "accept" ? "accepted" : "rejected";
  saveNotifs(notifs);
  renderWorkerNotifs(worker);
  updateWorkerNotifBadge(worker);
  const jobs = getJobs();
  const job = jobs.find(j => j.id === notif.jobId);
  const label = notif.status === "accepted" ? "accepted" : "declined";
  showToast(`You ${label} the request.`);
  if (job) showBrowserNotification("LabourBridge", `You ${label} "${job.title}".`);
}

function updateWorkerNotifBadge(worker) {
  const badge = document.getElementById("notificationCount");
  if (!badge) return;
  const pending = getNotifs().filter(
    n => n.toUserId === worker.id && n.type === "job_request" && n.status === "pending"
  ).length;
  badge.classList.toggle("hidden", !pending);
  if (pending) badge.textContent = pending;
}

/* ─── Job modal ─────────────────────────────────────── */
function initJobModal() {
  const backdrop = document.getElementById("jobModalBackdrop");
  const closeBtn = document.getElementById("jobModalClose");
  const cancelBtn= document.getElementById("jobModalCancelBtn");
  const applyBtn = document.getElementById("jobModalApplyBtn");

  function close() {
    if (backdrop) backdrop.classList.add("hidden");
    jobModalCurrentJob = null;
    jobModalCurrentDistance = null;
  }

  closeBtn?.addEventListener("click",  close);
  cancelBtn?.addEventListener("click", close);
  backdrop?.addEventListener("click",  e => { if (e.target === backdrop) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  applyBtn?.addEventListener("click", () => {
    const worker = getCurrentUser();
    if (!worker || worker.role !== "worker" || !jobModalCurrentJob) { close(); return; }
    applyForJob(worker, jobModalCurrentJob.id);
    close();
  });
}

function openJobModal(job, provider, distance) {
  const backdrop = document.getElementById("jobModalBackdrop");
  const titleEl  = document.getElementById("jobModalTitle");
  const bodyEl   = document.getElementById("jobModalBody");
  if (!backdrop || !titleEl || !bodyEl) return;

  const distLabel = typeof distance === "number"
    ? distance.toFixed(1) + " km from your location"
    : "Distance not available";

  titleEl.textContent = job.title;
  bodyEl.innerHTML = `
    <p><strong>Description</strong><br>${job.description}</p>
    <p><strong>Location</strong><br>${job.location}</p>
    <p><strong>Expected wages</strong><br>₹${job.wage} per day</p>
    <p><strong>Required skill</strong><br>${job.skillRequired.replace(/-/g, " ")}</p>
    <p><strong>Distance</strong><br>${distLabel}</p>
    <p><strong>Posted by</strong><br>${provider ? provider.name : "N/A"}</p>
    ${provider ? `<p><strong>Contact (demo)</strong><br>${provider.email}</p>` : ""}
  `;
  backdrop.classList.remove("hidden");
}

/* ─── Worker profile ────────────────────────────────── */
function initWorkerProfile() {
  const user = requireAuth("worker", "worker-login.html");
  if (!user) return;

  const welcome = document.getElementById("workerProfileWelcome");
  if (welcome) welcome.textContent = `Hi, ${user.name}`;

  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    setCurrentUser(null);
    window.location.href = "index.html";
  });

  const summary = document.getElementById("workerProfileSummary");
  if (summary) {
    summary.innerHTML = `
      <p><strong>Name</strong> ${user.name}</p>
      <p><strong>Email</strong> ${user.email}</p>
      <p><strong>Location</strong> ${user.location || "Not set"}</p>
      <p><strong>Experience</strong> ${user.experience || 0} years</p>
      <p><strong>Skills</strong> ${
        Array.isArray(user.skills) && user.skills.length
          ? user.skills.join(", ").replace(/-/g, " ")
          : "Not set"
      }</p>
      <p><strong>Rating</strong> ⭐ ${(user.rating || 4.0).toFixed(1)}</p>
    `;
  }

  const skillsForm   = document.getElementById("workerSkillsForm");
  const skillsSelect = document.getElementById("skillsSelect");
  if (skillsSelect && Array.isArray(user.skills)) {
    Array.from(skillsSelect.options).forEach(opt => {
      opt.selected = user.skills.includes(opt.value);
    });
  }
  skillsForm?.addEventListener("submit", e => {
    e.preventDefault();
    const selected = Array.from(skillsSelect.selectedOptions).map(o => o.value);
    const users = getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) { users[idx].skills = selected; saveUsers(users); }
    showToast("Skills updated.");
    setTimeout(() => window.location.reload(), 800);
  });

  const locForm = document.getElementById("workerLocationForm");
  const locInput= document.getElementById("workerLocationText");
  const locBtn  = document.getElementById("workerUseLocationBtn");
  const locInfo = document.getElementById("workerLocationInfo");

  if (locInput && user.location) locInput.value = user.location;
  if (locInfo) {
    locInfo.textContent = (user.lat != null && user.lng != null)
      ? "GPS coordinates saved — jobs sorted by distance."
      : "No GPS yet. Use 'Use my current location' or save an area name.";
  }

  locBtn?.addEventListener("click", () => {
    if (!("geolocation" in navigator)) {
      showToast("Location not supported on this device.", "error"); return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const users = getUsers();
        const idx = users.findIndex(u => u.id === user.id);
        if (idx >= 0) {
          users[idx].lat = pos.coords.latitude;
          users[idx].lng = pos.coords.longitude;
          saveUsers(users);
        }
        if (locInfo) locInfo.textContent = "GPS coordinates saved ✓";
        showToast("Location updated.");
      },
      () => showToast("Unable to fetch location.", "error"),
      { enableHighAccuracy: true, timeout: 7000 }
    );
  });

  locForm?.addEventListener("submit", e => {
    e.preventDefault();
    const text = locInput ? locInput.value.trim() : "";
    const users = getUsers();
    const idx = users.findIndex(u => u.id === user.id);
    if (idx >= 0) {
      users[idx].location = text || users[idx].location;
      saveUsers(users);
    }
    showToast("Location saved.");
    setTimeout(() => window.location.reload(), 800);
  });
}

/* ─── Provider dashboard ────────────────────────────── */
let workerModalCurrentWorker = null;

function initProviderDashboard() {
  const user = requireAuth("provider", "provider-login.html");
  if (!user) return;

  const welcome = document.getElementById("providerWelcome");
  if (welcome) welcome.textContent = `Hi, ${user.name}`;

  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    setCurrentUser(null);
    window.location.href = "index.html";
  });

  const jobForm          = document.getElementById("jobForm");
  const jobUseLocationBtn= document.getElementById("jobUseLocationBtn");

  jobUseLocationBtn?.addEventListener("click", () => {
    if (!("geolocation" in navigator)) {
      showToast("Location not supported.", "error"); return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        if (!jobForm) return;
        jobForm.elements.lat.value = pos.coords.latitude;
        jobForm.elements.lng.value = pos.coords.longitude;
        showToast("Job location set from GPS.");
      },
      () => showToast("Unable to fetch location.", "error"),
      { enableHighAccuracy: true, timeout: 7000 }
    );
  });

  jobForm?.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(jobForm);
    const title       = fd.get("title")?.trim();
    const description = fd.get("description")?.trim();
    const skill       = fd.get("skill")?.trim();
    const wage        = parseFloat(fd.get("wage") || "0") || 0;
    const location    = fd.get("location")?.trim();
    const lat         = parseFloat(fd.get("lat")) || null;
    const lng         = parseFloat(fd.get("lng")) || null;

    if (!title || !description || !skill || !location) {
      showToast("Please fill all required fields.", "error"); return;
    }

    const jobs = getJobs();
    jobs.push({ id: uid("job_"), title, description, skillRequired: skill, wage, location, lat, lng, providerId: user.id, createdAt: Date.now() });
    saveJobs(jobs);
    showToast("Job published successfully!");
    jobForm.reset();
    populateProviderJobs(user);
    renderWorkersForProvider(user);
  });

  populateProviderJobs(user);
  setupVoiceSearch("workerSearchInput", "workerVoiceBtn");

  const workerSearchInput = document.getElementById("workerSearchInput");
  workerSearchInput?.addEventListener("input", () => {
    renderWorkersForProvider(user, workerSearchInput.value);
  });

  renderWorkersForProvider(user);
  initWorkerModal(user);

  if (user.lat == null || user.lng == null) {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const users = getUsers();
          const idx = users.findIndex(u => u.id === user.id);
          if (idx >= 0) { users[idx].lat = pos.coords.latitude; users[idx].lng = pos.coords.longitude; saveUsers(users); }
        },
        () => {},
        { enableHighAccuracy: true, timeout: 5000 }
      );
    }
  }
}

function populateProviderJobs(provider) {
  const select = document.getElementById("providerJobSelect");
  if (!select) return;
  const jobs = getJobs().filter(j => j.providerId === provider.id);
  select.innerHTML = '<option value="">Select a job to send worker requests</option>';
  jobs.forEach(job => {
    const opt = document.createElement("option");
    opt.value = job.id;
    opt.textContent = `${job.title} – ₹${job.wage}/day (${job.location})`;
    select.appendChild(opt);
  });
}

function renderWorkersForProvider(provider, searchTerm = "") {
  const container = document.getElementById("workersList");
  if (!container) return;

  const workers = getUsers().filter(u => u.role === "worker");
  const term = searchTerm.toLowerCase();
  const jobs = getJobs().filter(j => j.providerId === provider.id);
  const jobSelect = document.getElementById("providerJobSelect");
  const selectedJobId = jobSelect ? jobSelect.value : "";
  const selectedJob = jobs.find(j => j.id === selectedJobId) || null;

  let enriched = workers.map(w => {
    const haystack = (w.name + " " + (w.location||"") + " " + (w.skills||[]).join(" ")).toLowerCase();
    const matchesSearch = !term || haystack.includes(term);
    let dist = null;
    if (selectedJob && w.lat != null && selectedJob.lat != null) {
      dist = distanceKm(w.lat, w.lng, selectedJob.lat, selectedJob.lng);
    } else if (!selectedJob && provider.lat != null && w.lat != null) {
      dist = distanceKm(w.lat, w.lng, provider.lat, provider.lng);
    }
    return { worker: w, matchesSearch, distance: dist };
  }).filter(x => x.matchesSearch);

  enriched.sort((a, b) => {
    if (a.distance == null && b.distance == null) return 0;
    if (a.distance == null) return 1;
    if (b.distance == null) return -1;
    return a.distance - b.distance;
  });

  if (!enriched.length) {
    container.innerHTML = `<p style="color:var(--text-muted);padding:16px 0;">No workers found matching this search.</p>`;
    return;
  }

  container.innerHTML = "";
  enriched.forEach(({ worker: w, distance }, idx) => {
    const skills = Array.isArray(w.skills) ? w.skills : [];
    const distLabel = typeof distance === "number" ? distance.toFixed(1) + " km" : "Distance N/A";

    const card = document.createElement("article");
    card.className = "card-list-item";
    card.style.animationDelay = (idx * 0.05) + "s";
    card.innerHTML = `
      <div>
        <h3>${w.name}</h3>
        <p>${w.location || "Location not set"}</p>
        <div class="tag-row">
          <span class="tag blue">Skills: ${skills.length ? skills.join(", ").replace(/-/g, " ") : "Not set"}</span>
          <span class="tag">Exp: ${w.experience || 0} yrs</span>
          <span class="tag green">⭐ ${(w.rating || 4.0).toFixed(1)}</span>
          <span class="tag">${distLabel}</span>
        </div>
      </div>
      <div class="card-actions">
        <div style="display:flex;flex-direction:column;gap:6px;">
          <button class="lb-btn tertiary small" data-view-worker="${w.id}">View profile</button>
          <button class="lb-btn primary small" data-request-worker="${w.id}">Send request</button>
        </div>
        <div class="card-meta">${w.email}</div>
      </div>
    `;
    container.appendChild(card);

    card.querySelector("[data-view-worker]")?.addEventListener("click", () => {
      workerModalCurrentWorker = { worker: w, distance };
      openWorkerModal(w, distance, selectedJob);
    });
    card.querySelector("[data-request-worker]")?.addEventListener("click", () => {
      if (!selectedJobId) {
        showToast("Select a job above before sending a request.", "error"); return;
      }
      sendRequestToWorker(provider, w.id, selectedJobId);
    });
  });

  initScrollReveal();
}

function sendRequestToWorker(provider, workerId, jobId) {
  const job    = getJobs().find(j => j.id === jobId);
  const worker = getUsers().find(u => u.id === workerId);
  if (!job || !worker) { showToast("Unable to send request.", "error"); return; }
  const notifs = getNotifs();
  notifs.push({
    id: uid("notif_"), type: "job_request",
    toUserId: worker.id, fromUserId: provider.id,
    jobId: job.id, status: "pending",
    message: `${provider.name} requested you for "${job.title}" at ₹${job.wage}/day in ${job.location}.`,
    createdAt: Date.now(),
  });
  saveNotifs(notifs);
  showToast(`Request sent to ${worker.name}.`);
  showBrowserNotification("LabourBridge", `You requested ${worker.name} for "${job.title}".`);
}

/* ─── Worker modal ──────────────────────────────────── */
function initWorkerModal(provider) {
  const backdrop  = document.getElementById("workerModalBackdrop");
  const closeBtn  = document.getElementById("workerModalClose");
  const cancelBtn = document.getElementById("workerModalCancelBtn");
  const requestBtn= document.getElementById("workerModalRequestBtn");

  function close() {
    if (backdrop) backdrop.classList.add("hidden");
    workerModalCurrentWorker = null;
  }

  closeBtn?.addEventListener("click",  close);
  cancelBtn?.addEventListener("click", close);
  backdrop?.addEventListener("click",  e => { if (e.target === backdrop) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  requestBtn?.addEventListener("click", () => {
    if (!workerModalCurrentWorker) { close(); return; }
    const jobId = document.getElementById("providerJobSelect")?.value;
    if (!jobId) { showToast("Select a job above before requesting.", "error"); return; }
    sendRequestToWorker(provider, workerModalCurrentWorker.worker.id, jobId);
    close();
  });
}
function initParallax() {
  window.addEventListener("scroll", () => {
    const offset = window.scrollY;
    document.body.style.backgroundPositionY = offset * 0.3 + "px";
  });
} 

function openWorkerModal(worker, distance, job) {
  const backdrop = document.getElementById("workerModalBackdrop");
  const titleEl  = document.getElementById("workerModalTitle");
  const bodyEl   = document.getElementById("workerModalBody");
  if (!backdrop || !titleEl || !bodyEl) return;

  const distLabel = typeof distance === "number" ? distance.toFixed(1) + " km" : "Distance N/A";

  titleEl.textContent = worker.name;
  bodyEl.innerHTML = `
    <p><strong>Location</strong><br>${worker.location || "Not set"}</p>
    <p><strong>Skills</strong><br>${(worker.skills||[]).join(", ").replace(/-/g, " ") || "Not set"}</p>
    <p><strong>Experience</strong><br>${worker.experience || 0} years</p>
    <p><strong>Rating</strong><br>⭐ ${(worker.rating || 4.0).toFixed(1)}</p>
    <p><strong>Distance</strong><br>${distLabel}</p>
    <p><strong>Email (demo)</strong><br>${worker.email}</p>
    ${job ? `<p><strong>For job</strong><br>${job.title} · ₹${job.wage}/day · ${job.location}</p>` : ""}
  `;
  backdrop.classList.remove("hidden");
}

/* ─── Bootstrap ─────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  seedDemoData();
  requestNotificationPermission();

  // Global enhancements
  initParticles();
  initScrollHeader();
  initRipple();
  initScrollReveal();

  const body = document.body;
  const page = body.getAttribute("data-page") || "";

  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  switch (page) {
    case "home":            initHomePage();         break;
    case "how-it-works":    initHowItWorksPage();   break;
    case "worker-register":
    case "worker-login":    initAuth("worker");     break;
    case "provider-register":
    case "provider-login":  initAuth("provider");   break;
    case "worker-dashboard":initWorkerDashboard();  break;
    case "worker-profile":  initWorkerProfile();    break;
    case "provider-dashboard": initProviderDashboard(); break;
  }
});
function initMouseGradient() {
  document.addEventListener("mousemove", (e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;

    document.body.style.setProperty('--mouse-x', x + '%');
    document.body.style.setProperty('--mouse-y', y + '%');
  });
}