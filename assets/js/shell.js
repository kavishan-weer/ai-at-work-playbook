// =============================================================================
// AI at Work — Book 1: Luxury Offline Studio Reader Shell (v2.5)
// Frosted Obsidian Top Bar, Reading Progress Rail, Collapsible Module Accordions,
// Spotlight Command Palette, Bookmarks, Canvas Zoom, Practice Files & Backup Hub.
// =============================================================================

(function () {
  const STORAGE_PREFIX = 'aiAtWork_global_v2_';
  const SESSION_OPEN_MODS_KEY = 'aiAtWork_global_studio_openMods';

  const MODULE_HEX = {
    front:  '#10B981',
    mod00:  '#14B8A6',
    mod01:  '#6366F1',
    mod02:  '#059669',
    mod03:  '#0EA5E9',
    mod04:  '#F59E0B',
    mod05:  '#8B5CF6',
    mod06:  '#3B82F6',
    mod07:  '#06B6D4',
    mod08:  '#10B981',
    bridge: '#D97706',
    mod09:  '#4F46E5',
    mod10:  '#F43F5E',
    back:   '#E11D48'
  };

  // ---------------------------------------------------------------------------
  // 1. Storage Helpers (Auto-persist checkboxes, inputs, bookmarks & studio prefs)
  // ---------------------------------------------------------------------------
  window.EbookStore = {
    get(key, fallback = null) {
      try {
        const raw = localStorage.getItem(STORAGE_PREFIX + key);
        return raw !== null ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
      } catch {}
    },
    remove(key) {
      try {
        localStorage.removeItem(STORAGE_PREFIX + key);
      } catch {}
    },
    getRoadmapCount() {
      let done = 0;
      for (let d = 1; d <= 14; d++) {
        if (this.get('roadmap_day_' + d, false)) done++;
      }
      return done;
    },
    getSavedEntryCount() {
      let count = 0;
      const ignore = new Set([
        STORAGE_PREFIX + 'visited_pages',
        STORAGE_PREFIX + 'last_visited_page',
        STORAGE_PREFIX + 'studio_sidebar_collapsed',
        STORAGE_PREFIX + 'studio_zoom'
      ]);
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(STORAGE_PREFIX) && !ignore.has(k)) count++;
        }
      } catch {}
      return count;
    },
    getBookmarks() {
      const list = this.get('bookmarked_pages', []);
      return Array.isArray(list) ? list : [];
    },
    isBookmarked(pageNum) {
      return this.getBookmarks().includes(pageNum);
    },
    toggleBookmark(pageNum) {
      const list = this.getBookmarks();
      const idx = list.indexOf(pageNum);
      let added = false;
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(pageNum);
        list.sort((a, b) => a - b);
        added = true;
      }
      this.set('bookmarked_pages', list);
      return added;
    },
    markVisited(pageNum) {
      const list = this.get('visited_pages', []);
      const arr = Array.isArray(list) ? list : [];
      if (!arr.includes(pageNum)) {
        arr.push(pageNum);
        this.set('visited_pages', arr);
      }
      if (pageNum > 1) {
        this.set('last_visited_page', pageNum);
      }
      return arr;
    },
    getVisited() {
      const list = this.get('visited_pages', []);
      return Array.isArray(list) ? list : [];
    }
  };

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    const q = (query || '').trim();
    if (!q || q.length < 2) return safe;
    const escQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(`(${escQ})`, 'ig'), '<mark class="studio-cmd-mark">$1</mark>');
  }

  function isInteractivePage(num, p) {
    if (!p) return false;
    const t = p.title.toLowerCase();
    return (
      t.includes('interactive') ||
      t.includes('deliverable') ||
      t.includes('checkpoint') ||
      t.includes('quiz') ||
      t.includes('challenge') ||
      t.includes('scorecard') ||
      t.includes('roadmap') ||
      t.includes('problem finder') ||
      t.includes('task ') ||
      t.includes('rubric') ||
      t.includes('certificate') ||
      t.includes('workflow card') ||
      num === 9 || num === 11 || num === 12
    );
  }

  function isPromptPage(num, p) {
    if (!p) return false;
    const t = p.title.toLowerCase();
    return p.tag === 'PROMPTS' || t.includes('prompt') || num === 28 || num === 33 || num === 34 || num === 35;
  }

  function getPageBadge(num, p) {
    if (!p) return '';
    const t = p.title.toLowerCase();
    if (p.tag === 'PROMPTS') return { text: 'BANK', color: '#FDA4AF', bg: 'rgba(244,63,94,0.14)' };
    if (p.tag === 'ANSWERS') return { text: 'KEY', color: '#FCD34D', bg: 'rgba(245,158,11,0.14)' };
    if (p.tag === 'CAPSTONE' && num >= 103 && num <= 107) return { text: 'TASK', color: '#FDA4AF', bg: 'rgba(244,63,94,0.14)' };
    if (t.includes('interactive') || t.includes('quiz') || t.includes('challenge')) return { text: 'LAB', color: '#6EE7B7', bg: 'rgba(16,185,129,0.15)' };
    if (t.includes('deliverable') || t.includes('scorecard') || t.includes('checkpoint')) return { text: 'TOOL', color: '#93C5FD', bg: 'rgba(59,130,246,0.15)' };
    if (p.tag === 'POSTER' || p.tag === 'ROADMAP' || p.tag === 'INDEX') return { text: p.tag, color: '#6EE7B7', bg: 'rgba(16,185,129,0.13)' };
    return null;
  }

  // ---------------------------------------------------------------------------
  // 2. Toast & Modal Utilities
  // ---------------------------------------------------------------------------
  let toastTimer = null;

  window.showToast = function (message) {
    const toast = document.getElementById('studio-toast');
    const msgEl = document.getElementById('studio-toast-msg');
    if (!toast || !msgEl) return;
    msgEl.textContent = message;
    toast.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
      toast.classList.remove('opacity-100', 'translate-y-0');
    }, 2500);
  };

  window.copyText = function (text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg || 'Copied to clipboard'),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  };

  function fallbackCopy(text, successMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(successMsg || 'Copied to clipboard');
    } catch {
      showToast('Please copy manually.');
    }
  }

  window.openStudioModal = function (badge, title, body, actionHtml = '') {
    if (body === undefined) {
      body = title;
      title = badge;
      badge = 'AI AT WORK';
    }
    const modal = document.getElementById('studio-modal');
    if (!modal) return;
    document.getElementById('studio-modal-badge').textContent = badge;
    document.getElementById('studio-modal-title').textContent = title;
    document.getElementById('studio-modal-body').innerHTML = body;
    document.getElementById('studio-modal-actions').innerHTML =
      actionHtml +
      `<button type="button" onclick="closeStudioModal()" class="px-4 py-2 rounded-lg bg-white text-slate-950 hover:bg-emerald-50 text-xs font-semibold transition">Close</button>`;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.closeStudioModal = function () {
    const modal = document.getElementById('studio-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  // ---------------------------------------------------------------------------
  // 2b. Studio Hub: Practice Files, Progress Backup (.json) & Full 120-Page PDF
  // ---------------------------------------------------------------------------
  window.exportEbookProgress = function () {
    const data = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) {
          data[k.slice(STORAGE_PREFIX.length)] = JSON.parse(localStorage.getItem(k));
        }
      }
    } catch {}
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), book: 'AI at Work v2.0', data }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AI_at_Work_My_Progress_Backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Progress backup exported (.json)');
  };

  window.importEbookProgress = function () {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'application/json,.json';
    inp.onchange = function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const parsed = JSON.parse(reader.result);
          const payload = parsed.data || parsed;
          let count = 0;
          Object.keys(payload).forEach(k => {
            window.EbookStore.set(k, payload[k]);
            count++;
          });
          showToast(`Restored ${count} saved entries — reloading...`);
          setTimeout(() => window.location.reload(), 650);
        } catch {
          showToast('Could not read backup file. Please choose a valid .json backup.');
        }
      };
      reader.readAsText(file);
    };
    inp.click();
  };

  window.openBackupAndPdfModal = function () {
    const savedCount = window.EbookStore.getSavedEntryCount();
    const visitedCount = window.EbookStore.getVisited().length;
    window.openStudioModal(
      'OFFLINE STUDIO HUB',
      'Resources, Progress Backup & Full 120-Page PDF',
      `<div class="space-y-4 text-xs text-slate-300 leading-relaxed">
        <!-- Full 120-Page Edition -->
        <div class="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-emerald-300 font-semibold">Complete 120-Page Edition</span>
            <span class="font-mono text-[9px] text-slate-400">A4 Portrait &middot; Offline Ready</span>
          </div>
          <p class="text-[11.5px] text-slate-300">Open all 120 pages in a continuous print-ready view or download the master PDF directly:</p>
          <div class="flex flex-wrap gap-2">
            <a href="../AI_at_Work_Practical_Playbook_Full_120_Pages.pdf" download class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#070B14] font-bold text-xs transition">
              Download Full 120-Page PDF &darr;
            </a>
            <a href="../print-all.html" target="_blank" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs transition">
              Open Continuous Print View &rarr;
            </a>
          </div>
        </div>

        <!-- Companion Offline Practice Files -->
        <div class="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-amber-300 font-semibold">Offline Practice Pack</span>
            <a href="../downloads/AI_at_Work_Complete_Practice_Pack.zip" download class="font-mono text-[10px] text-emerald-300 hover:underline">Download All (.zip) &darr;</a>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-0.5 text-[11px]">
            <a href="../downloads/Module04_Global_Sales_Practice.xlsx" download class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-slate-200 transition">
              <span class="truncate pr-2">Mod 04 &middot; Global Sales Sheet</span>
              <span class="font-mono text-[9px] text-emerald-300 shrink-0">.XLSX</span>
            </a>
            <a href="../downloads/Module05_Meeting_Notes_Practice.docx" download class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-slate-200 transition">
              <span class="truncate pr-2">Mod 05 &middot; Meeting Notes</span>
              <span class="font-mono text-[9px] text-sky-300 shrink-0">.DOCX</span>
            </a>
            <a href="../downloads/Module06_Docs_and_Slides_Pack.zip" download class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-slate-200 transition">
              <span class="truncate pr-2">Mod 06 &middot; Docs &amp; Slides</span>
              <span class="font-mono text-[9px] text-indigo-300 shrink-0">.ZIP</span>
            </a>
            <a href="../downloads/Module10_Harbour_Co_Capstone_Pack.zip" download class="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-slate-200 transition">
              <span class="truncate pr-2">Mod 10 &middot; Harbour Capstone</span>
              <span class="font-mono text-[9px] text-rose-300 shrink-0">.ZIP</span>
            </a>
          </div>
        </div>

        <!-- Local Progress Backup -->
        <div class="rounded-xl bg-white/[0.03] border border-white/10 p-3.5 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-300 font-semibold">Local Progress Backup</span>
            <span class="font-mono text-[9.5px] text-emerald-400">${visitedCount}/120 read &middot; ${savedCount} saved notes</span>
          </div>
          <p class="text-[11px] text-slate-400">All checkboxes, notes, and bookmarks stay 100% private on your device. Export a portable backup anytime:</p>
          <div class="flex flex-wrap gap-2 pt-0.5">
            <button type="button" onclick="window.exportEbookProgress()" class="px-3 py-1.5 rounded-lg bg-white text-slate-950 hover:bg-emerald-50 font-semibold text-xs transition">Export Backup (.json)</button>
            <button type="button" onclick="window.importEbookProgress()" class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-xs transition">Restore Backup (.json)</button>
          </div>
        </div>
      </div>`
    );
  };

  window.openShortcutsModal = function () {
    const rows = [
      ['← / →', 'Previous / Next playbook page'],
      ['/  or  ⌘K', 'Open Spotlight Quick-Jump & Studio Commands'],
      ['[', 'Collapse / Expand outline sidebar (Focus Mode)'],
      ['N', 'Open / Close Personal Study Notes drawer'],
      ['B', 'Bookmark / Unbookmark current page'],
      ['+ / - / 0', 'Zoom A4 page stage in, out, or reset to 100%'],
      ['P', 'Print or export current A4 page as PDF'],
      ['ESC', 'Close active dialog, notes, or command palette']
    ];
    window.openStudioModal(
      'STUDIO SHORTCUTS',
      'Keyboard Navigation & Reader Controls',
      `<div class="studio-shortcuts-list text-xs">
        ${rows.map(([k, desc]) => `
          <div class="py-2.5 flex items-center justify-between gap-4">
            <span class="text-slate-300">${escapeHtml(desc)}</span>
            <kbd class="studio-kbd shrink-0">${escapeHtml(k)}</kbd>
          </div>
        `).join('')}
      </div>`
    );
  };

  window.openTeamLicenceModal = function () {
    const cfg = window.BOOK_CONFIG || {};
    const teamsEmail = cfg.teamsEmail || 'teams@aiatworkplaybook.com';
    const d14 = Number(window.EbookStore.get('day14_total', 0)) || 0;
    const d1 = Number(window.EbookStore.get('day1_baseline_total', 0)) || 0;
    const growthLine = (d14 > d1 && d1 > 0) ? ` My own confidence scorecard jumped from ${d1}/30 to ${d14}/30.` : '';
    const managerEmail = `Subject: Practical AI Training & Team Licence Proposal — AI at Work Playbook

Hi [Manager Name],

I have been working through "AI at Work — The Practical Playbook for Everyday Office Work" (a practical 14-day workplace playbook covering emails, Excel formulas, meeting actions, reports, fact-checking, and GDPR/global data-safety habits).${growthLine}

It takes 35–60 minutes a day, works 100% offline with realistic fictional office practice files, and finishes with a practical capstone and completion certificate — which also helps demonstrate staff AI literacy under corporate governance and EU AI Act expectations.

Would we consider a multi-seat team licence (5+ staff) or expensing copies for our team? Happy to share a 5-minute overview of the workflows I am already using.

Thanks,
[Your Name]`;

    window._cachedManagerEmail = managerEmail;
    window.openStudioModal(
      'TEAM LICENCES & EXPENSE APPROVAL',
      'Bring AI at Work to Your Department (5+ Seats)',
      `<div class="space-y-3 text-xs text-slate-300 leading-relaxed">
        <p>Rolling this playbook out across your organisation or operations team gives every staff member the same safe, repeatable AI habits — plus a documented capstone and completion certificate to support corporate AI training records and <strong class="text-white">EU AI Act Article 4 AI Literacy</strong> expectations.</p>
        <div class="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1.5">
          <div class="font-mono text-[9.5px] uppercase tracking-wider text-emerald-300">1-Click Manager Approval / Expense Email</div>
          <p class="text-[11px] text-slate-400">Copy this ready-to-send email to ask your manager to approve a team pack or expense your copy:</p>
          <button type="button" onclick="window.copyText(window._cachedManagerEmail, 'Copied Manager Approval Email!')"
            class="mt-1 px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#070B14] font-bold text-xs transition">
            Copy Manager Approval Email
          </button>
        </div>
        <p class="text-[11px] text-slate-400">Multi-seat enquiries: <strong class="text-white font-mono">${teamsEmail}</strong></p>
      </div>`
    );
  };

  // ---------------------------------------------------------------------------
  // 3. Smart Page Navigation (Zero 404s)
  // ---------------------------------------------------------------------------
  window.navigateToPage = function (pageNum) {
    const manifest = window.EBOOK_MANIFEST;
    const num = Math.max(1, Math.min(manifest.totalPages, parseInt(pageNum, 10) || 1));
    const pageMeta = manifest.pages[num];

    if (pageMeta && pageMeta.built) {
      window.location.href = window.getPageFileName(num);
      return;
    }

    const title = pageMeta ? pageMeta.title : `Page ${num}`;
    const mod = pageMeta
      ? manifest.modules.find(m => m.id === pageMeta.module)
      : manifest.modules.find(m => num >= m.range[0] && num <= m.range[1]);

    openStudioModal(
      `UPCOMING MODULE · PAGE ${num}`,
      `${title}`,
      `<p class="text-slate-300 leading-relaxed">This cross-reference links to <strong class="text-white">${mod ? mod.label : 'Book 1'}</strong> (<code class="font-mono text-emerald-300 text-[11px]">${window.getPageFileName(num)}</code>).</p>`
    );
  };

  // ---------------------------------------------------------------------------
  // 4. Shared A4 Interior Top Navigation Bar & Editorial Footer (UNCHANGED)
  // ---------------------------------------------------------------------------
  function injectPageChrome(currentPage, sectionLabel) {
    const navSlot = document.getElementById('a4-top-nav');
    if (navSlot) {
      const navItems = [
        { num: 3,   label: 'Home',        sub: 'P.3' },
        { num: 17,  label: '7 Tools',     sub: 'P.17' },
        { num: 5,   label: '5 Rules',     sub: 'P.5' },
        { num: 115, label: 'Prompt Bank', sub: 'P.115' },
        { num: 111, label: 'Answers',     sub: 'P.111' },
      ];

      navSlot.innerHTML = `
        <nav aria-label="Book quick navigation" class="px-5 sm:px-8 py-2.5 bg-[#0B1220] text-white flex items-center justify-between gap-2 border-b border-white/10">
          <a href="page-001.html" class="flex items-center gap-2 text-[10px] font-mono tracking-[0.18em] text-slate-300 hover:text-white shrink-0 transition" title="Return to Cover (Page 1)">
            <img src="../assets/img/logo-sm.png" alt="AI at Work" class="w-5 h-5 object-contain shrink-0" />
            <span class="hidden sm:inline font-semibold">AI AT WORK</span>
          </a>
          <div class="flex items-center gap-0.5 sm:gap-1 flex-wrap justify-end">
            ${navItems.map(item => {
              const isActive = item.num === currentPage;
              return `
                <button type="button" onclick="navigateToPage(${item.num})"
                  class="px-2.5 py-1 rounded-md text-[10px] font-medium transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40 font-semibold'
                      : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                  }">
                  <span>${item.label}</span>
                  <span class="font-mono text-[9px] ${isActive ? 'text-emerald-300/80' : 'text-slate-500'}">${item.sub}</span>
                </button>
              `;
            }).join('')}
          </div>
        </nav>
      `;
    }

    const footerSlot = document.getElementById('a4-footer');
    if (footerSlot) {
      const licensee = window.EbookStore.get('buyer_licence_name', '') || window.EbookStore.get('cert_full_name', '');
      const leftFooter = licensee
        ? `AI AT WORK &middot; LICENSED TO: ${String(licensee).replace(/[<>&"]/g, '')}`
        : `AI AT WORK &middot; PRACTICAL PLAYBOOK &middot; GLOBAL EDITION`;
      footerSlot.innerHTML = `
        <footer class="mt-auto px-6 sm:px-9 py-3.5 border-t border-[#E6E3DC] flex items-center justify-between text-[9.5px] font-mono tracking-wider text-slate-500 bg-paper">
          <span class="uppercase truncate max-w-[260px]">${leftFooter}</span>
          <span class="hidden sm:inline text-slate-400 uppercase">${sectionLabel || ''}</span>
          <span class="text-ink font-semibold">P. ${String(currentPage).padStart(2, '0')}</span>
        </footer>
      `;
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Luxury Offline Studio Top Bar, Accordion Sidebar, Stage Bar & Palette
  // ---------------------------------------------------------------------------
  function buildStudioShell(currentPage) {
    const manifest = window.EBOOK_MANIFEST;
    const builtNums = Object.keys(manifest.pages)
      .map(Number)
      .filter(n => manifest.pages[n].built)
      .sort((a, b) => a - b);

    const visitedPages = window.EbookStore.markVisited(currentPage);
    const lastVisited = Number(window.EbookStore.get('last_visited_page', 0)) || 0;

    const currentIdx = builtNums.indexOf(currentPage);
    const prevNum = currentIdx > 0 ? builtNums[currentIdx - 1] : null;
    const nextNum = currentIdx >= 0 && currentIdx < builtNums.length - 1 ? builtNums[currentIdx + 1] : null;

    const currentPageMeta = manifest.pages[currentPage] || { title: `Page ${currentPage}`, module: 'front', tag: 'PAGE' };
    const currentModule = manifest.modules.find(m => m.id === currentPageMeta.module) || manifest.modules[0];
    const currentModColor = MODULE_HEX[currentModule.id] || '#10B981';

    const roadmapDone = window.EbookStore.getRoadmapCount();
    const roadmapPct = Math.round((roadmapDone / 14) * 100);
    const ringRadius = 11;
    const ringCirc = 2 * Math.PI * ringRadius;
    const ringOffset = ringCirc * (1 - roadmapDone / 14);
    const bookPct = Math.max(1, Math.round((currentPage / manifest.totalPages) * 100));

    // Restore Sidebar Collapse & Zoom Preferences
    const savedCollapsed = Boolean(window.EbookStore.get('studio_sidebar_collapsed', false));
    if (savedCollapsed) {
      document.body.classList.add('studio-sidebar-collapsed');
    }
    let currentZoom = Number(window.EbookStore.get('studio_zoom', 100)) || 100;
    if (currentZoom < 80 || currentZoom > 125) currentZoom = 100;

    const isBookmarkedInit = window.EbookStore.isBookmarked(currentPage);
    const hasProblemSearchOnPage = Boolean(document.getElementById('problem-search'));
    const shortcutLabel = hasProblemSearchOnPage ? '/' : '⌘K';

    // -------------------------------------------------------------------------
    // A. Architectural Studio Top Bar
    // -------------------------------------------------------------------------
    const header = document.createElement('header');
    header.className = 'no-print studio-topbar';
    header.innerHTML = `
      <div class="studio-reading-track" aria-hidden="true">
        <div class="studio-reading-fill" style="width:${bookPct}%"></div>
      </div>

      <div class="max-w-[1440px] mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-3">

        <!-- Left: Sidebar Toggle, Brand Emblem & Resume Chip -->
        <div class="flex items-center gap-3 min-w-0">
          <button type="button" id="studio-sidebar-toggle" class="studio-icon-btn ${!savedCollapsed ? 'is-active' : ''}"
            title="Toggle Outline Sidebar ([)">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2.5"/>
              <line x1="9" y1="4" x2="9" y2="20"/>
            </svg>
          </button>

          <a href="page-001.html" class="group flex items-center gap-3 min-w-0" title="Return to Cover (Page 1)">
            <div class="relative w-9 h-9 rounded-xl bg-gradient-to-b from-slate-800 to-slate-950 border border-white/15 flex items-center justify-center group-hover:border-emerald-400/40 transition shrink-0 overflow-hidden p-0.5">
              <img src="../assets/img/logo-sm.png" alt="AI at Work Logo" class="w-full h-full" style="object-fit:contain" />
            </div>
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="flex flex-col leading-none min-w-0">
                <span class="font-serif font-semibold text-[17px] tracking-tight text-white group-hover:text-emerald-200 transition truncate">
                  AI at Work
                </span>
                <span class="font-mono text-[9px] uppercase tracking-[0.18em] text-emerald-400/90 mt-1 hidden sm:block">
                  Offline Studio &middot; v2.0
                </span>
              </div>
            </div>
          </a>

          ${currentPage === 1 && lastVisited > 1 && manifest.pages[lastVisited] ? `
            <a href="${window.getPageFileName(lastVisited)}" class="studio-only-md-flex studio-resume-chip" title="Continue where you left off: ${escapeHtml(manifest.pages[lastVisited].title)}">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>Resume P.${lastVisited} &rarr;</span>
            </a>
          ` : ''}
        </div>

        <!-- Center: Spotlight Search Trigger & 14-Day Mastery Ring -->
        <div class="flex items-center gap-2.5">
          <button type="button" id="studio-cmd-trigger" class="studio-search-trigger" title="Quick-Jump to any page, tool, or prompt (${shortcutLabel})">
            <svg class="w-3.5 h-3.5 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/>
            </svg>
            <span class="studio-only-md-inline text-slate-300/90">Jump to page, topic, prompt&hellip;</span>
            <span class="studio-only-mobile text-slate-300 text-[11px]">Search</span>
            <kbd class="hidden sm:inline-block studio-kbd">${shortcutLabel}</kbd>
          </button>

          <a href="page-004.html" id="toolbar-roadmap-pill"
            class="studio-only-xl-flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-emerald-400/30 transition group"
            title="Open Your 14-Day Visual Roadmap (Page 4)">
            <div class="relative w-7 h-7 flex items-center justify-center shrink-0">
              <svg class="w-7 h-7" viewBox="0 0 28 28">
                <circle cx="14" cy="14" r="${ringRadius}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="2.2"/>
                <circle id="toolbar-progress-ring" class="progress-ring-circle" cx="14" cy="14" r="${ringRadius}" fill="none"
                  stroke="#34D399" stroke-width="2.2" stroke-linecap="round"
                  stroke-dasharray="${ringCirc.toFixed(2)}" stroke-dashoffset="${ringOffset.toFixed(2)}"/>
              </svg>
              <span id="toolbar-roadmap-pct" class="absolute font-mono text-[8px] font-bold text-slate-200">${roadmapPct}%</span>
            </div>
            <div class="flex flex-col leading-tight pr-1">
              <span class="font-mono text-[8.5px] uppercase tracking-[0.16em] text-slate-400 group-hover:text-slate-300 transition">14-Day Plan</span>
              <div class="flex items-center gap-2 mt-0.5">
                <span id="toolbar-roadmap-count" class="text-[11px] font-semibold text-white">${roadmapDone}/14 days</span>
                <span class="w-10 h-1 rounded-full bg-white/10 overflow-hidden">
                  <span id="toolbar-roadmap-bar" class="block h-full bg-emerald-400 rounded-full transition-all duration-300" style="width:${roadmapPct}%"></span>
                </span>
              </div>
            </div>
          </a>
        </div>

        <!-- Right: Bookmark, Interactive Page Stepper, Studio Hub & Print -->
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" id="studio-top-bookmark" class="hidden sm:inline-flex studio-icon-btn ${isBookmarkedInit ? 'is-active' : ''}"
            title="Bookmark this page (B)">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="${isBookmarkedInit ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
            </svg>
          </button>

          <!-- Interactive Page Stepper -->
          <div class="studio-stepper">
            <button type="button" ${prevNum ? `onclick="navigateToPage(${prevNum})"` : 'disabled'} title="Previous Page (←)"
              class="w-7 h-7 rounded-md flex items-center justify-center transition ${prevNum ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 cursor-not-allowed'}">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <form id="studio-page-jump-form" class="flex items-center gap-0.5 px-1" style="margin:0" title="Click to type any page number (1–120) and press Enter">
              <input id="studio-page-jump-input" type="text" inputmode="numeric" value="${String(currentPage).padStart(2, '0')}"
                aria-label="Current page number" class="studio-stepper-input" />
              <span class="font-mono text-[10.5px] text-slate-500 select-none">/</span>
              <span class="font-mono text-[10.5px] text-slate-400 pr-1 select-none">${manifest.totalPages}</span>
            </form>
            <button type="button" ${nextNum ? `onclick="navigateToPage(${nextNum})"` : 'disabled'} title="Next Page (→)"
              class="w-7 h-7 rounded-md flex items-center justify-center transition ${nextNum ? 'text-slate-300 hover:text-white hover:bg-white/10' : 'text-slate-600 cursor-not-allowed'}">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>

          <!-- Studio Hub (Practice Files, Backup & Full PDF) -->
          <button type="button" onclick="openBackupAndPdfModal()" title="Practice Files, Progress Backup & Full 120-Page PDF"
            class="studio-pill-btn">
            <svg class="w-3.5 h-3.5 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span class="studio-only-lg-inline">Studio Hub</span>
          </button>

          <!-- Tactile Ivory Print Button -->
          <button type="button" onclick="window.print()" title="Print or Save Current Page as PDF (P)"
            class="studio-primary-btn">
            <svg class="w-3.5 h-3.5 text-slate-800 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 9V3h12v6"/>
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
              <rect x="6" y="14" width="12" height="7" rx="1"/>
            </svg>
            <span class="hidden sm:inline">Print Page</span>
          </button>
        </div>

      </div>
    `;

    // -------------------------------------------------------------------------
    // B. Collapsible Architectural Sidebar (Sticky Header + Accordions + Footer)
    // -------------------------------------------------------------------------
    const backdrop = document.createElement('div');
    backdrop.className = 'no-print studio-drawer-backdrop';
    backdrop.addEventListener('click', () => {
      document.body.classList.remove('studio-mobile-nav-open');
    });

    const sidebar = document.createElement('aside');
    sidebar.className = 'no-print studio-sidebar';
    sidebar.setAttribute('aria-label', 'Playbook table of contents');

    // Track which modules are open in sessionStorage (always include currentModule.id)
    let openMods = [];
    try {
      const raw = sessionStorage.getItem(SESSION_OPEN_MODS_KEY);
      if (raw) openMods = JSON.parse(raw);
    } catch {}
    if (!Array.isArray(openMods)) openMods = [];
    if (!openMods.includes(currentModule.id)) {
      openMods.push(currentModule.id);
    }

    function saveOpenMods() {
      try {
        sessionStorage.setItem(SESSION_OPEN_MODS_KEY, JSON.stringify(openMods));
      } catch {}
    }

    let sidebarFilterMode = 'all'; // 'all' | 'labs' | 'prompts' | 'saved'
    let sidebarQuery = '';

    sidebar.innerHTML = `
      <div class="studio-sidebar-head">
        <div class="flex items-center justify-between mb-2.5">
          <div class="flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span class="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-emerald-300">Playbook Index</span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="studio-locate-active-btn" class="font-mono text-[9.5px] text-slate-400 hover:text-emerald-300 transition" title="Scroll index to current page">
              Locate
            </button>
            <span class="text-slate-600 text-[9px]">&middot;</span>
            <button type="button" id="studio-expand-all-btn" class="font-mono text-[9.5px] text-slate-400 hover:text-white transition">
              Expand all
            </button>
            <button type="button" id="studio-mobile-close" class="studio-hide-lg p-1 rounded text-slate-400 hover:text-white">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>

        <div class="studio-sidebar-search">
          <svg class="w-3.5 h-3.5 text-slate-400 absolute pointer-events-none" style="left:10px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/>
          </svg>
          <input id="studio-sidebar-filter" type="text" autocomplete="off" placeholder="Filter 120 pages, tools, prompts…" />
          <button type="button" id="studio-sidebar-clear" class="hidden absolute right-2 text-slate-400 hover:text-white text-xs px-1" title="Clear filter">&times;</button>
        </div>

        <div class="studio-filter-tabs" role="tablist">
          <button type="button" data-sfilter="all" class="studio-filter-tab is-active">All</button>
          <button type="button" data-sfilter="labs" class="studio-filter-tab">Labs</button>
          <button type="button" data-sfilter="prompts" class="studio-filter-tab">Prompts</button>
          <button type="button" data-sfilter="saved" id="studio-tab-saved" class="studio-filter-tab">Saved</button>
        </div>
      </div>

      <div id="studio-sidebar-body" class="studio-sidebar-body studio-scroll"></div>

      <div class="studio-sidebar-foot">
        <div class="flex items-center justify-between text-[10px] font-mono mb-1.5">
          <span class="text-slate-400 uppercase tracking-wider">Pages Explored</span>
          <span id="studio-visited-readout" class="text-emerald-300 font-semibold">${visitedPages.length} / ${manifest.totalPages}</span>
        </div>
        <div class="w-full h-1 rounded-full bg-white/10 overflow-hidden mb-2.5">
          <div id="studio-visited-bar" class="studio-visited-fill"
            style="width:${Math.min(100, Math.round((visitedPages.length / manifest.totalPages) * 100))}%"></div>
        </div>
        <div class="flex items-center justify-between text-[10px] text-slate-400">
          <div class="flex items-center gap-1.5">
            <kbd class="studio-kbd">&larr;</kbd>
            <kbd class="studio-kbd">&rarr;</kbd>
            <span class="text-[10.5px] text-slate-400 ml-0.5">Turn pages</span>
          </div>
          <button type="button" onclick="openShortcutsModal()" class="font-mono text-[10px] text-slate-400 hover:text-emerald-300 transition">
            Shortcuts (?)
          </button>
        </div>
      </div>
    `;

    const sidebarBody = sidebar.querySelector('#studio-sidebar-body');
    const savedTabBtn = sidebar.querySelector('#studio-tab-saved');

    function updateSavedTabCount() {
      const bmCount = window.EbookStore.getBookmarks().length;
      savedTabBtn.textContent = bmCount > 0 ? `Saved (${bmCount})` : 'Saved';
    }

    function renderSidebarTree() {
      updateSavedTabCount();
      const q = sidebarQuery.trim().toLowerCase();
      const bookmarks = window.EbookStore.getBookmarks();
      const visited = window.EbookStore.getVisited();

      let totalMatches = 0;

      const html = manifest.modules.map(mod => {
        const modColor = MODULE_HEX[mod.id] || '#10B981';
        const modPages = builtNums.filter(n => n >= mod.range[0] && n <= mod.range[1]);
        const filteredPages = modPages.filter(num => {
          const p = manifest.pages[num];
          if (sidebarFilterMode === 'labs' && !isInteractivePage(num, p)) return false;
          if (sidebarFilterMode === 'prompts' && !isPromptPage(num, p)) return false;
          if (sidebarFilterMode === 'saved' && !bookmarks.includes(num)) return false;
          if (q) {
            const hay = `${num} p.${num} p${num} ${p.title} ${p.tag} ${mod.label}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        if (filteredPages.length === 0) return '';
        totalMatches += filteredPages.length;

        const forceOpen = q.length > 0 || sidebarFilterMode !== 'all';
        const isOpen = forceOpen || openMods.includes(mod.id);
        const isCurrentMod = mod.id === currentModule.id;
        const modVisitedCount = modPages.filter(n => visited.includes(n)).length;

        const pagesHtml = filteredPages.map(num => {
          const p = manifest.pages[num];
          const active = num === currentPage;
          const isVis = visited.includes(num);
          const isBm = bookmarks.includes(num);
          const badge = getPageBadge(num, p);

          return `
            <a href="${window.getPageFileName(num)}" ${active ? 'id="studio-active-page-item"' : ''}
              class="studio-page-link ${active ? 'is-active' : ''} ${isVis ? 'is-visited' : ''}">
              <span class="studio-page-num">${String(num).padStart(2, '0')}</span>
              <span class="flex-1 min-w-0 text-[11.5px] truncate ${active ? 'text-white font-semibold' : 'text-slate-300'}">${escapeHtml(p.title)}</span>
              ${isBm ? `<span class="text-emerald-400 text-[10px] shrink-0" title="Bookmarked">&#9733;</span>` : (
                badge ? `<span class="font-mono text-[8px] font-semibold px-1.5 py-0.5 rounded shrink-0" style="color:${badge.color};background:${badge.bg}">${badge.text}</span>` : ''
              )}
            </a>
          `;
        }).join('');

        const rangeText = mod.range[0] === mod.range[1] ? `P.${mod.range[0]}` : `${mod.range[0]}–${mod.range[1]}`;
        const modPct = modPages.length ? Math.round((modVisitedCount / modPages.length) * 100) : 0;

        return `
          <div class="studio-mod-group ${isOpen ? 'is-open' : ''} ${isCurrentMod ? 'is-current-mod' : ''}" data-mod-id="${mod.id}">
            <button type="button" class="studio-mod-header" data-mod-toggle="${mod.id}">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0" style="background:${modColor};box-shadow:0 0 8px ${modColor}80"></span>
                <span class="text-[11.5px] font-semibold truncate ${isCurrentMod ? 'text-white' : 'text-slate-200'}">${escapeHtml(mod.label)}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span class="studio-mod-progress" title="${modVisitedCount}/${modPages.length} pages explored">
                  <span class="studio-mod-progress-fill block" style="width:${modPct}%;background:${modColor}"></span>
                </span>
                <span class="font-mono text-[9px] ${modVisitedCount === modPages.length ? 'text-emerald-400' : 'text-slate-500'}">${rangeText}</span>
                <svg class="w-3.5 h-3.5 studio-mod-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
              </div>
            </button>
            <div class="studio-mod-pages">
              ${pagesHtml}
            </div>
          </div>
        `;
      }).join('');

      if (totalMatches === 0) {
        const emptyHint = sidebarFilterMode === 'saved'
          ? 'No bookmarked pages yet. Click the bookmark icon (or press B) on any page to pin it here.'
          : 'No matching pages found. Try a page number, tool name, or topic.';
        sidebarBody.innerHTML = `
          <div class="p-5 text-center rounded-xl bg-white/[0.025] border border-white/[0.07] mt-2">
            <p class="text-xs font-medium text-slate-300 mb-1">Nothing here yet</p>
            <p class="text-[11px] text-slate-500 leading-relaxed">${emptyHint}</p>
          </div>
        `;
      } else {
        sidebarBody.innerHTML = html;
      }
    }

    renderSidebarTree();

    // Delegate Accordion Clicks
    sidebarBody.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-mod-toggle]');
      if (!btn) return;
      const modId = btn.getAttribute('data-mod-toggle');
      const group = btn.closest('.studio-mod-group');
      if (!group) return;
      const nowOpen = !group.classList.contains('is-open');
      group.classList.toggle('is-open', nowOpen);
      if (nowOpen) {
        if (!openMods.includes(modId)) openMods.push(modId);
      } else {
        openMods = openMods.filter(id => id !== modId);
      }
      saveOpenMods();
    });

    // Expand / Collapse All & Locate Active Page
    const expandAllBtn = sidebar.querySelector('#studio-expand-all-btn');
    expandAllBtn.addEventListener('click', function () {
      const allIds = manifest.modules.map(m => m.id);
      const allCurrentlyOpen = openMods.length >= allIds.length;
      if (allCurrentlyOpen) {
        openMods = [currentModule.id];
        expandAllBtn.textContent = 'Expand all';
      } else {
        openMods = allIds;
        expandAllBtn.textContent = 'Collapse';
      }
      saveOpenMods();
      renderSidebarTree();
    });

    function centerActiveInSidebar(smooth = false) {
      if (!openMods.includes(currentModule.id)) {
        openMods.push(currentModule.id);
        saveOpenMods();
      }
      if (sidebarFilterMode !== 'all' || sidebarQuery) {
        sidebarFilterMode = 'all';
        sidebarQuery = '';
        sbFilterInput.value = '';
        sbClearBtn.classList.add('hidden');
        sidebar.querySelectorAll('[data-sfilter]').forEach(t => t.classList.toggle('is-active', t.getAttribute('data-sfilter') === 'all'));
      }
      renderSidebarTree();
      requestAnimationFrame(() => {
        const activeEl = document.getElementById('studio-active-page-item');
        if (activeEl && sidebarBody) {
          const bodyRect = sidebarBody.getBoundingClientRect();
          const elRect = activeEl.getBoundingClientRect();
          const targetTop = sidebarBody.scrollTop + (elRect.top - bodyRect.top) - (bodyRect.height / 2) + (elRect.height / 2);
          if (smooth && sidebarBody.scrollTo) {
            sidebarBody.scrollTo({ top: targetTop, behavior: 'smooth' });
          } else {
            sidebarBody.scrollTop = targetTop;
          }
        }
      });
    }

    const locateActiveBtn = sidebar.querySelector('#studio-locate-active-btn');
    if (locateActiveBtn) {
      locateActiveBtn.addEventListener('click', () => centerActiveInSidebar(true));
    }

    // Sidebar Search Input & Clear
    const sbFilterInput = sidebar.querySelector('#studio-sidebar-filter');
    const sbClearBtn = sidebar.querySelector('#studio-sidebar-clear');
    sbFilterInput.addEventListener('input', function () {
      sidebarQuery = sbFilterInput.value;
      sbClearBtn.classList.toggle('hidden', sidebarQuery.length === 0);
      renderSidebarTree();
    });
    sbClearBtn.addEventListener('click', function () {
      sbFilterInput.value = '';
      sidebarQuery = '';
      sbClearBtn.classList.add('hidden');
      renderSidebarTree();
      sbFilterInput.focus();
    });

    // Sidebar Filter Tabs
    sidebar.querySelectorAll('[data-sfilter]').forEach(tab => {
      tab.addEventListener('click', function () {
        sidebarFilterMode = tab.getAttribute('data-sfilter');
        sidebar.querySelectorAll('[data-sfilter]').forEach(t => t.classList.toggle('is-active', t === tab));
        renderSidebarTree();
      });
    });

    sidebar.querySelector('#studio-mobile-close').addEventListener('click', () => {
      document.body.classList.remove('studio-mobile-nav-open');
    });

    // -------------------------------------------------------------------------
    // C. Studio Stage Bar, Zoomable Canvas Wrapper & Architectural Folio Cards
    // -------------------------------------------------------------------------
    const canvas = document.getElementById('a4-canvas');
    const layout = document.createElement('div');
    layout.className = 'studio-layout flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto relative';

    const main = document.createElement('main');
    main.className = 'studio-main flex-1 min-w-0 flex flex-col items-center justify-start px-3 sm:px-6 lg:px-10 py-6 sm:py-8 lg:py-10';

    // Precision Studio Stage Bar above the A4 Sheet
    const stageBar = document.createElement('div');
    stageBar.className = 'no-print studio-stage-bar';
    const stageBadge = getPageBadge(currentPage, currentPageMeta);
    stageBar.innerHTML = `
      <div class="flex items-center gap-2 min-w-0">
        <span class="w-2 h-2 rounded-full shrink-0" style="background:${currentModColor};box-shadow:0 0 8px ${currentModColor}"></span>
        <span class="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-300 truncate">${escapeHtml(currentModule.label)}</span>
        <span class="text-slate-600 hidden sm:inline">&middot;</span>
        <span class="font-mono text-[10px] text-emerald-400/90 hidden sm:inline shrink-0">Page ${currentPage} of ${manifest.totalPages}</span>
        ${stageBadge ? `<span class="studio-only-md-inline font-mono text-[8.5px] font-semibold px-2 py-0.5 rounded-full shrink-0" style="color:${stageBadge.color};background:${stageBadge.bg};padding-right:8px">${stageBadge.text}</span>` : ''}
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <!-- Zoom Pill -->
        <div class="studio-zoom-pill" title="Adjust A4 Canvas Reading Zoom (+ / - / 0)">
          <button type="button" id="studio-zoom-out" class="studio-zoom-btn" aria-label="Zoom out">&minus;</button>
          <button type="button" id="studio-zoom-reset" class="px-1.5 font-mono text-[10px] text-slate-300 hover:text-white transition" title="Reset zoom to 100%">${currentZoom}%</button>
          <button type="button" id="studio-zoom-in" class="studio-zoom-btn" aria-label="Zoom in">+</button>
        </div>

        <!-- Focus Mode Toggle -->
        <button type="button" id="studio-focus-btn"
          class="studio-only-lg-flex studio-stage-chip ${savedCollapsed ? 'is-active' : ''}"
          title="Toggle Distraction-Free Focus Mode ([)">
          <span>${savedCollapsed ? 'Exit Focus' : 'Focus'}</span>
        </button>

        <!-- Personal Study Notes Drawer Toggle -->
        <button type="button" id="studio-notes-btn"
          class="studio-stage-chip"
          title="Open Personal Study Notes for this page (N)">
          <span id="studio-notes-dot" class="${String(window.EbookStore.get('page_note_' + currentPage, '') || '').trim() ? 'studio-note-dot' : 'hidden'}"></span>
          <span>Notes</span>
        </button>

        <!-- Stage Bookmark Button -->
        <button type="button" id="studio-stage-bookmark"
          class="studio-stage-chip ${isBookmarkedInit ? 'is-active' : ''}"
          title="Save / Bookmark this page (B)">
          <span id="studio-stage-bm-icon">${isBookmarkedInit ? '&#9733;' : '&#9734;'}</span>
          <span id="studio-stage-bm-text">${isBookmarkedInit ? 'Saved' : 'Save'}</span>
        </button>
      </div>
    `;

    // Zoom Stage Wrapper around #a4-canvas
    const zoomStage = document.createElement('div');
    zoomStage.className = 'studio-zoom-stage';
    if (currentZoom !== 100) {
      zoomStage.style.zoom = (currentZoom / 100).toFixed(2);
    }

    // Bottom Prev / Next Architectural Folio Cards
    const bottomNav = document.createElement('nav');
    bottomNav.setAttribute('aria-label', 'Page navigation');
    bottomNav.className = 'no-print studio-folio-grid';

    const prevMod = prevNum ? manifest.modules.find(m => m.id === manifest.pages[prevNum].module) : null;
    const nextMod = nextNum ? manifest.modules.find(m => m.id === manifest.pages[nextNum].module) : null;

    bottomNav.innerHTML = `
      <div>
        ${prevNum ? `
          <a href="${window.getPageFileName(prevNum)}" class="studio-folio-card studio-folio-prev">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-slate-300 shrink-0 studio-folio-arrow">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </span>
              <div class="min-w-0">
                <div class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-400">Previous &middot; Page ${String(prevNum).padStart(2, '0')}</div>
                <div class="text-xs font-semibold text-white truncate mt-0.5">${escapeHtml(manifest.pages[prevNum].title)}</div>
              </div>
            </div>
          </a>
        ` : '<div></div>'}
      </div>
      <div>
        ${nextNum ? `
          <a href="${window.getPageFileName(nextNum)}" class="studio-folio-card studio-folio-next">
            <div class="min-w-0">
              <div class="font-mono text-[9.5px] uppercase tracking-[0.14em] text-emerald-800 font-semibold">Next &middot; Page ${String(nextNum).padStart(2, '0')}${nextMod && nextMod.id !== currentModule.id ? ' &middot; ' + escapeHtml(nextMod.label.split('·')[0].trim()) : ''}</div>
              <div class="text-xs font-bold text-slate-950 truncate mt-0.5">${escapeHtml(manifest.pages[nextNum].title)}</div>
            </div>
            <span class="w-8 h-8 rounded-lg bg-[#0B1220] text-emerald-300 flex items-center justify-center shrink-0 studio-folio-arrow">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </span>
          </a>
        ` : '<div></div>'}
      </div>
    `;

    const caption = document.createElement('div');
    caption.className = 'no-print mt-5 flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono tracking-wider text-slate-500 text-center uppercase';
    caption.innerHTML = `
      <span>A4 Portrait &middot; 210 &times; 297 mm</span>
      <span>&middot;</span>
      <span>100% Offline Studio</span>
      <span>&middot;</span>
      <button type="button" onclick="window.scrollTo({top:0,behavior:'smooth'})" class="text-emerald-400/80 hover:text-emerald-300 transition uppercase">Back to Top &uarr;</button>
    `;

    canvas.parentNode.insertBefore(layout, canvas);
    layout.appendChild(backdrop);
    layout.appendChild(sidebar);
    zoomStage.appendChild(canvas);
    main.appendChild(stageBar);
    main.appendChild(zoomStage);
    main.appendChild(bottomNav);
    main.appendChild(caption);
    layout.appendChild(main);
    document.body.insertBefore(header, layout);

    // Smoothly center active item in Sidebar Body without scrolling window
    requestAnimationFrame(() => {
      const activeEl = document.getElementById('studio-active-page-item');
      if (activeEl && sidebarBody) {
        const bodyRect = sidebarBody.getBoundingClientRect();
        const elRect = activeEl.getBoundingClientRect();
        const offset = (elRect.top - bodyRect.top) - (bodyRect.height / 2) + (elRect.height / 2);
        sidebarBody.scrollTop += offset;
      }
    });

    // -------------------------------------------------------------------------
    // D. Shared Modal, Floating Edge Turners, Notes Drawer & Command Palette
    // -------------------------------------------------------------------------
    const overlays = document.createElement('div');
    overlays.innerHTML = `
      <!-- Floating Edge Page-Turners (Wide Desktop & Focus Mode) -->
      ${prevNum ? `
        <a href="${window.getPageFileName(prevNum)}" class="no-print studio-edge-btn studio-edge-prev"
          title="Previous: P.${prevNum} — ${escapeHtml(manifest.pages[prevNum].title)} (←)">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </a>
      ` : ''}
      ${nextNum ? `
        <a href="${window.getPageFileName(nextNum)}" class="no-print studio-edge-btn studio-edge-next"
          title="Next: P.${nextNum} — ${escapeHtml(manifest.pages[nextNum].title)} (→)">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </a>
      ` : ''}

      <!-- Slide-Over Personal Study Notes Drawer -->
      <aside id="studio-notes-drawer" class="no-print studio-notes-drawer" aria-label="Personal Study Notes">
        <div class="px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <span class="studio-note-dot"></span>
              <span class="font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-emerald-300">Personal Study Notes</span>
            </div>
            <div class="text-xs text-slate-300 mt-0.5 truncate" style="max-width:240px">Page ${currentPage} &middot; ${escapeHtml(currentPageMeta.title)}</div>
          </div>
          <button type="button" id="studio-notes-close" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition" title="Close Notes (ESC)">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>

        <div class="px-4 pt-3 pb-2">
          <div class="studio-filter-tabs" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:0">
            <button type="button" data-notetab="page" class="studio-filter-tab is-active">This Page (P.${currentPage})</button>
            <button type="button" data-notetab="global" class="studio-filter-tab">All-Book Scratchpad</button>
          </div>
        </div>

        <div class="flex-1 flex flex-col px-4 pb-3" style="min-height:0">
          <textarea id="studio-notes-textarea" class="studio-notes-textarea studio-scroll"
            placeholder="Jot down takeaways, prompt tweaks, or work ideas for Page ${currentPage}… Auto-saves privately on this device."></textarea>
        </div>

        <div class="px-4 py-3 border-t border-white/10 bg-[#070B14]/60 flex items-center justify-between gap-2 text-[10.5px] font-mono">
          <span id="studio-notes-status" class="text-slate-400">Auto-saved locally</span>
          <button type="button" id="studio-notes-copy" class="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white transition">
            Copy Note
          </button>
        </div>
      </aside>

      <!-- Studio Modal -->
      <div id="studio-modal" onclick="if(event.target===this) closeStudioModal()" class="no-print fixed inset-0 z-50 hidden items-center justify-center p-4 bg-[#04070E]/80 backdrop-blur-md">
        <div class="w-full max-w-lg rounded-2xl studio-modal-card p-6">
          <div class="flex items-start justify-between gap-3 mb-3">
            <div>
              <span id="studio-modal-badge" class="inline-block font-mono text-[9.5px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 mb-2">INFO</span>
              <h3 id="studio-modal-title" class="font-serif text-xl font-semibold text-white tracking-tight"></h3>
            </div>
            <button type="button" onclick="closeStudioModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
          <div id="studio-modal-body" class="text-sm text-slate-300 mb-5"></div>
          <div id="studio-modal-actions" class="flex items-center justify-end gap-2"></div>
        </div>
      </div>

      <!-- Spotlight Command Palette -->
      <div id="studio-cmd-overlay" class="no-print studio-cmd-overlay" role="dialog" aria-modal="true" aria-label="Quick Jump Command Palette">
        <div class="studio-cmd-dialog">
          <div class="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
            <svg class="w-4 h-4 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.2-4.2"/>
            </svg>
            <input id="studio-cmd-input" type="text" autocomplete="off"
              placeholder="Jump to page (e.g. 28), topic, Excel formula, prompt bank…"
              class="flex-1 bg-transparent text-white text-sm placeholder:text-slate-500 focus:outline-none" />
            <kbd class="studio-kbd">ESC</kbd>
          </div>
          <div id="studio-cmd-results" class="studio-cmd-results studio-scroll"></div>
          <div class="studio-cmd-footer font-mono text-slate-400">
            <div class="flex items-center gap-3">
              <span><kbd class="studio-kbd">&uarr;&darr;</kbd> Navigate</span>
              <span><kbd class="studio-kbd">&crarr;</kbd> Open Page</span>
            </div>
            <span class="text-emerald-400/80">120 Pages Indexed Offline</span>
          </div>
        </div>
      </div>

      <!-- Studio Toast -->
      <div id="studio-toast" class="no-print fixed bottom-5 right-5 z-50 pointer-events-none opacity-0 translate-y-2 transition-all duration-200">
        <div class="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0D1424]/95 text-white border border-emerald-400/35 shadow-2xl backdrop-blur-md text-xs font-medium">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          <span id="studio-toast-msg">Saved</span>
        </div>
      </div>
    `;
    document.body.appendChild(overlays);

    // -------------------------------------------------------------------------
    // E. Wire Interactive Controls (Sidebar Toggle, Zoom, Bookmark, Stepper, Palette)
    // -------------------------------------------------------------------------
    const topSidebarBtn = header.querySelector('#studio-sidebar-toggle');
    const focusBtn = stageBar.querySelector('#studio-focus-btn');

    function toggleSidebar() {
      if (window.innerWidth < 1024) {
        document.body.classList.toggle('studio-mobile-nav-open');
        return;
      }
      const nowCollapsed = document.body.classList.toggle('studio-sidebar-collapsed');
      window.EbookStore.set('studio_sidebar_collapsed', nowCollapsed);
      topSidebarBtn.classList.toggle('is-active', !nowCollapsed);
      if (focusBtn) {
        focusBtn.classList.toggle('is-active', nowCollapsed);
        focusBtn.innerHTML = `<span>${nowCollapsed ? 'Exit Focus' : 'Focus'}</span>`;
      }
    }

    topSidebarBtn.addEventListener('click', toggleSidebar);
    if (focusBtn) focusBtn.addEventListener('click', toggleSidebar);

    // Zoom Controls
    const zoomResetBtn = stageBar.querySelector('#studio-zoom-reset');
    function applyZoom(newZoom) {
      currentZoom = Math.max(85, Math.min(120, newZoom));
      window.EbookStore.set('studio_zoom', currentZoom);
      zoomStage.style.zoom = currentZoom === 100 ? '' : (currentZoom / 100).toFixed(2);
      zoomResetBtn.textContent = `${currentZoom}%`;
    }
    stageBar.querySelector('#studio-zoom-out').addEventListener('click', () => applyZoom(currentZoom - 5));
    stageBar.querySelector('#studio-zoom-in').addEventListener('click', () => applyZoom(currentZoom + 5));
    zoomResetBtn.addEventListener('click', () => applyZoom(100));

    // Bookmark Sync across Top Bar, Stage Bar & Sidebar
    const topBmBtn = header.querySelector('#studio-top-bookmark');
    const stageBmBtn = stageBar.querySelector('#studio-stage-bookmark');
    const stageBmIcon = stageBar.querySelector('#studio-stage-bm-icon');
    const stageBmText = stageBar.querySelector('#studio-stage-bm-text');

    function handleBookmarkToggle() {
      const added = window.EbookStore.toggleBookmark(currentPage);
      if (topBmBtn) {
        topBmBtn.classList.toggle('is-active', added);
        const svg = topBmBtn.querySelector('svg');
        if (svg) svg.setAttribute('fill', added ? 'currentColor' : 'none');
      }
      stageBmBtn.classList.toggle('is-active', added);
      stageBmIcon.innerHTML = added ? '&#9733;' : '&#9734;';
      stageBmText.textContent = added ? 'Saved' : 'Save';
      renderSidebarTree();
      showToast(added ? `Bookmarked Page ${currentPage}` : `Removed Page ${currentPage} from Saved`);
    }

    if (topBmBtn) topBmBtn.addEventListener('click', handleBookmarkToggle);
    stageBmBtn.addEventListener('click', handleBookmarkToggle);

    // Direct Page Stepper Jump Form
    const jumpForm = header.querySelector('#studio-page-jump-form');
    const jumpInput = header.querySelector('#studio-page-jump-input');
    jumpInput.addEventListener('focus', () => jumpInput.select());
    jumpInput.addEventListener('blur', () => {
      jumpInput.value = String(currentPage).padStart(2, '0');
    });
    jumpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = parseInt(jumpInput.value.replace(/\D/g, ''), 10);
      if (val >= 1 && val <= manifest.totalPages) {
        navigateToPage(val);
      } else {
        showToast(`Enter a page between 1 and ${manifest.totalPages}`);
        jumpInput.value = String(currentPage).padStart(2, '0');
      }
    });

    // Personal Study Notes Drawer Logic
    const notesDrawer = document.getElementById('studio-notes-drawer');
    const notesBtn = stageBar.querySelector('#studio-notes-btn');
    const notesDot = stageBar.querySelector('#studio-notes-dot');
    const notesTextarea = document.getElementById('studio-notes-textarea');
    const notesStatus = document.getElementById('studio-notes-status');
    const notesClose = document.getElementById('studio-notes-close');
    const notesCopy = document.getElementById('studio-notes-copy');
    let activeNoteTab = 'page';

    function getNoteStorageKey() {
      return activeNoteTab === 'page' ? `page_note_${currentPage}` : 'studio_global_notes';
    }

    function syncNotesUI() {
      const val = String(window.EbookStore.get(getNoteStorageKey(), '') || '');
      notesTextarea.value = val;
      notesTextarea.placeholder = activeNoteTab === 'page'
        ? `Jot down takeaways, prompt tweaks, or work ideas for Page ${currentPage}… Auto-saves privately on this device.`
        : 'Your all-book scratchpad for favourite prompts, work tasks, and ideas across all 120 pages…';
      const words = val.trim() ? val.trim().split(/\s+/).length : 0;
      notesStatus.textContent = words > 0 ? `${words} word${words === 1 ? '' : 's'} · Saved locally` : 'Auto-saves locally';
      const hasPageNote = String(window.EbookStore.get(`page_note_${currentPage}`, '') || '').trim().length > 0;
      if (notesDot) notesDot.className = hasPageNote ? 'studio-note-dot' : 'hidden';
    }

    function toggleNotesDrawer(forceOpen) {
      const isOpen = typeof forceOpen === 'boolean'
        ? notesDrawer.classList.toggle('is-open', forceOpen)
        : notesDrawer.classList.toggle('is-open');
      if (notesBtn) notesBtn.classList.toggle('is-active', isOpen);
      if (isOpen) {
        syncNotesUI();
        setTimeout(() => notesTextarea.focus(), 40);
      }
    }

    if (notesBtn) notesBtn.addEventListener('click', () => toggleNotesDrawer());
    if (notesClose) notesClose.addEventListener('click', () => toggleNotesDrawer(false));
    notesDrawer.querySelectorAll('[data-notetab]').forEach(tab => {
      tab.addEventListener('click', () => {
        activeNoteTab = tab.getAttribute('data-notetab');
        notesDrawer.querySelectorAll('[data-notetab]').forEach(t => t.classList.toggle('is-active', t === tab));
        syncNotesUI();
        notesTextarea.focus();
      });
    });
    notesTextarea.addEventListener('input', () => {
      window.EbookStore.set(getNoteStorageKey(), notesTextarea.value);
      const words = notesTextarea.value.trim() ? notesTextarea.value.trim().split(/\s+/).length : 0;
      notesStatus.textContent = words > 0 ? `${words} word${words === 1 ? '' : 's'} · Saved` : 'Cleared';
      const hasPageNote = String(window.EbookStore.get(`page_note_${currentPage}`, '') || '').trim().length > 0;
      if (notesDot) notesDot.className = hasPageNote ? 'studio-note-dot' : 'hidden';
    });
    if (notesCopy) {
      notesCopy.addEventListener('click', () => {
        const text = notesTextarea.value.trim();
        if (!text) {
          showToast('Write a note first before copying.');
          return;
        }
        window.copyText(text, 'Study note copied to clipboard!');
      });
    }

    // Spotlight Command Palette Logic (Pages + Studio Action Commands)
    const cmdOverlay = document.getElementById('studio-cmd-overlay');
    const cmdInput = document.getElementById('studio-cmd-input');
    const cmdResults = document.getElementById('studio-cmd-results');
    let cmdItems = [];
    let cmdSelectedIdx = 0;

    const studioCommands = [
      { id: 'cmd-focus',     title: 'Toggle Distraction-Free Focus Mode',    sub: 'Collapse or expand the left outline sidebar',       tag: 'ACTION · [', keywords: 'focus zen sidebar collapse hide distraction free', run: () => toggleSidebar() },
      { id: 'cmd-notes',     title: `Open Personal Study Notes (P.${currentPage})`, sub: 'Write auto-saved notes for this page or scratchpad', tag: 'ACTION · N', keywords: 'notes scratchpad write memo takeaway',              run: () => toggleNotesDrawer(true) },
      { id: 'cmd-bookmark',  title: 'Bookmark / Unbookmark Current Page',    sub: `Pin Page ${currentPage} to your Saved pages list`,   tag: 'ACTION · B', keywords: 'bookmark save pin star favourite favorite',          run: () => handleBookmarkToggle() },
      { id: 'cmd-hub',       title: 'Open Studio Hub (Practice Files & PDF)',sub: 'Download Excel/Word packs, backup JSON, or Full PDF',tag: 'STUDIO HUB', keywords: 'downloads practice pack excel word zip pdf backup export import', run: () => window.openBackupAndPdfModal() },
      { id: 'cmd-print',     title: 'Print / Export Current A4 Page as PDF', sub: `Print Page ${currentPage} at exact 210×297 mm A4`,   tag: 'ACTION · P', keywords: 'print pdf export save page',                         run: () => window.print() },
      { id: 'cmd-shortcuts', title: 'View Keyboard Shortcuts',               sub: 'All Studio reader navigation & zoom hotkeys',        tag: 'HELP · ?',   keywords: 'shortcuts keyboard hotkeys help controls zoom',      run: () => window.openShortcutsModal() }
    ];

    function buildCmdResults(rawQuery) {
      const q = (rawQuery || '').trim().toLowerCase();
      cmdItems = [];

      if (!q) {
        const quickNums = [];
        if (lastVisited > 1 && lastVisited !== currentPage) quickNums.push(lastVisited);
        window.EbookStore.getBookmarks().forEach(b => {
          if (!quickNums.includes(b)) quickNums.push(b);
        });
        [3, 4, 5, 19, 28, 51, 93, 115, 120].forEach(n => {
          if (!quickNums.includes(n)) quickNums.push(n);
        });
        cmdItems = quickNums.slice(0, 8).map(num => ({
          type: 'page',
          num,
          p: manifest.pages[num],
          mod: manifest.modules.find(m => m.id === manifest.pages[num].module),
          reason: num === lastVisited ? 'LAST READ' : (window.EbookStore.isBookmarked(num) ? 'SAVED ★' : manifest.pages[num].tag)
        }));
        // Append top 3 Studio Actions for instant discoverability
        [studioCommands[1], studioCommands[3], studioCommands[0]].forEach(cmd => {
          cmdItems.push({ type: 'action', cmd });
        });
      } else {
        const directPageMatch = q.match(/^p?\.?\s*(\d{1,3})$/);
        if (directPageMatch) {
          const targetNum = parseInt(directPageMatch[1], 10);
          if (manifest.pages[targetNum]) {
            cmdItems.push({
              type: 'page',
              num: targetNum,
              p: manifest.pages[targetNum],
              mod: manifest.modules.find(m => m.id === manifest.pages[targetNum].module),
              reason: 'EXACT PAGE'
            });
          }
        }

        // Match Studio Actions
        studioCommands.forEach(cmd => {
          const hay = `${cmd.title} ${cmd.sub} ${cmd.keywords}`.toLowerCase();
          if (hay.includes(q)) {
            cmdItems.push({ type: 'action', cmd });
          }
        });

        // Match Pages
        builtNums.forEach(num => {
          if (cmdItems.some(it => it.type === 'page' && it.num === num)) return;
          const p = manifest.pages[num];
          const mod = manifest.modules.find(m => m.id === p.module);
          const hay = `${num} p.${num} ${p.title} ${p.tag} ${mod ? mod.label : ''}`.toLowerCase();
          if (hay.includes(q)) {
            cmdItems.push({ type: 'page', num, p, mod, reason: p.tag });
          }
        });
        cmdItems = cmdItems.slice(0, 24);
      }

      cmdSelectedIdx = 0;
      renderCmdList(q);
    }

    function executeCmdItem(item) {
      if (!item) return;
      closeCmdPalette();
      if (item.type === 'action' && item.cmd) {
        item.cmd.run();
      } else if (item.type === 'page') {
        navigateToPage(item.num);
      }
    }

    function renderCmdList(q) {
      if (cmdItems.length === 0) {
        cmdResults.innerHTML = `
          <div class="py-8 text-center text-xs text-slate-400">
            No pages or commands matching <strong class="text-white">"${escapeHtml(q)}"</strong>. Try a page number (1–120), <code class="text-emerald-300">Excel</code>, <code class="text-emerald-300">notes</code>, or <code class="text-emerald-300">focus</code>.
          </div>
        `;
        return;
      }

      const heading = q ? 'Matching Pages & Commands' : 'Quick Jumps & Studio Actions';
      cmdResults.innerHTML = `
        <div class="px-2.5 pt-1 pb-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-500">${heading}</div>
        <div class="space-y-0.5">
          ${cmdItems.map((it, idx) => {
            if (it.type === 'action') {
              return `
                <button type="button" data-cmd-idx="${idx}"
                  class="studio-cmd-item ${idx === cmdSelectedIdx ? 'is-selected' : ''}">
                  <div class="flex items-center gap-3 min-w-0">
                    <span class="w-7 h-6 rounded-md bg-emerald-500/15 border border-emerald-400/35 font-mono text-[10px] font-bold text-emerald-300 flex items-center justify-center shrink-0">
                      &#9889;
                    </span>
                    <div class="min-w-0">
                      <div class="text-xs font-semibold text-white truncate">${highlightMatch(it.cmd.title, q)}</div>
                      <div class="text-[10.5px] text-slate-400 truncate">${escapeHtml(it.cmd.sub)}</div>
                    </div>
                  </div>
                  <span class="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 shrink-0">${escapeHtml(it.cmd.tag)}</span>
                </button>
              `;
            }
            const modColor = MODULE_HEX[it.mod ? it.mod.id : 'front'] || '#10B981';
            return `
              <a href="${window.getPageFileName(it.num)}" data-cmd-idx="${idx}"
                class="studio-cmd-item ${idx === cmdSelectedIdx ? 'is-selected' : ''}">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-7 h-6 rounded-md bg-white/[0.05] border border-white/10 font-mono text-[10.5px] font-semibold text-emerald-300 flex items-center justify-center shrink-0">
                    ${String(it.num).padStart(2, '0')}
                  </span>
                  <div class="min-w-0">
                    <div class="text-xs font-semibold text-white truncate">${highlightMatch(it.p.title, q)}</div>
                    <div class="flex items-center gap-1.5 text-[10.5px] text-slate-400 truncate">
                      <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:${modColor}"></span>
                      <span class="truncate">${escapeHtml(it.mod ? it.mod.label : '')}</span>
                    </div>
                  </div>
                </div>
                <span class="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/[0.06] text-slate-300 shrink-0">${escapeHtml(it.reason)}</span>
              </a>
            `;
          }).join('')}
        </div>
      `;
    }

    cmdResults.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cmd-idx]');
      if (!btn) return;
      const idx = parseInt(btn.getAttribute('data-cmd-idx'), 10);
      if (!isNaN(idx) && cmdItems[idx]) executeCmdItem(cmdItems[idx]);
    });

    function openCmdPalette() {
      cmdOverlay.classList.add('is-open');
      cmdInput.value = '';
      buildCmdResults('');
      setTimeout(() => cmdInput.focus(), 15);
    }

    function closeCmdPalette() {
      cmdOverlay.classList.remove('is-open');
    }

    window.openStudioCommandPalette = openCmdPalette;

    header.querySelector('#studio-cmd-trigger').addEventListener('click', openCmdPalette);
    cmdOverlay.addEventListener('click', (e) => {
      if (e.target === cmdOverlay) closeCmdPalette();
    });
    cmdInput.addEventListener('input', () => buildCmdResults(cmdInput.value));
    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (cmdItems.length > 0) {
          cmdSelectedIdx = (cmdSelectedIdx + 1) % cmdItems.length;
          renderCmdList(cmdInput.value.trim());
          const sel = cmdResults.querySelector(`[data-cmd-idx="${cmdSelectedIdx}"]`);
          if (sel) sel.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (cmdItems.length > 0) {
          cmdSelectedIdx = (cmdSelectedIdx - 1 + cmdItems.length) % cmdItems.length;
          renderCmdList(cmdInput.value.trim());
          const sel = cmdResults.querySelector(`[data-cmd-idx="${cmdSelectedIdx}"]`);
          if (sel) sel.scrollIntoView({ block: 'nearest' });
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (cmdItems[cmdSelectedIdx]) {
          executeCmdItem(cmdItems[cmdSelectedIdx]);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeCmdPalette();
      }
    });

    // -------------------------------------------------------------------------
    // F. Global Keyboard Shortcuts
    // -------------------------------------------------------------------------
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeCmdPalette();
        closeStudioModal();
        toggleNotesDrawer(false);
        document.body.classList.remove('studio-mobile-nav-open');
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (!hasProblemSearchOnPage) {
          e.preventDefault();
          if (cmdOverlay.classList.contains('is-open')) {
            closeCmdPalette();
          } else {
            openCmdPalette();
          }
          return;
        }
      }

      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
      if (cmdOverlay.classList.contains('is-open')) return;

      if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        openCmdPalette();
      } else if (e.key === '[' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        toggleSidebar();
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        toggleNotesDrawer();
      } else if (e.key.toLowerCase() === 'b' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        handleBookmarkToggle();
      } else if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        openShortcutsModal();
      } else if ((e.key === '=' || e.key === '+') && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        applyZoom(currentZoom + 5);
      } else if (e.key === '-' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        applyZoom(currentZoom - 5);
      } else if (e.key === '0' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        applyZoom(100);
      } else if (e.key.toLowerCase() === 'p' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        window.print();
      } else if (e.key === 'ArrowRight' && nextNum) {
        navigateToPage(nextNum);
      } else if (e.key === 'ArrowLeft' && prevNum) {
        navigateToPage(prevNum);
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Auto-Hydrate Persistent Inputs & Checkboxes + Live Toolbar Ring Sync
  // ---------------------------------------------------------------------------
  function hydratePersistedFields() {
    document.querySelectorAll('[data-persist]').forEach(el => {
      const key = el.getAttribute('data-persist');
      if (el.type === 'checkbox') {
        el.checked = Boolean(window.EbookStore.get(key, false));
        el.addEventListener('change', () => {
          window.EbookStore.set(key, el.checked);
          document.dispatchEvent(new CustomEvent('ebook:statechange', { detail: { key, value: el.checked } }));
        });
      } else if (el.tagName === 'SELECT') {
        const saved = window.EbookStore.get(key, '');
        if (saved) el.value = saved;
        el.addEventListener('change', () => {
          window.EbookStore.set(key, el.value);
          document.dispatchEvent(new CustomEvent('ebook:statechange', { detail: { key, value: el.value } }));
        });
      } else {
        const saved = window.EbookStore.get(key, '');
        if (saved) el.value = saved;
        el.addEventListener('input', () => {
          window.EbookStore.set(key, el.value);
        });
      }
    });
  }

  window.refreshToolbarProgress = function () {
    const done = window.EbookStore.getRoadmapCount();
    const pct = Math.round((done / 14) * 100);
    const countEl = document.getElementById('toolbar-roadmap-count');
    const pctEl = document.getElementById('toolbar-roadmap-pct');
    const barEl = document.getElementById('toolbar-roadmap-bar');
    const ringEl = document.getElementById('toolbar-progress-ring');
    if (countEl) countEl.textContent = `${done}/14 days`;
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    if (ringEl) {
      const circ = 2 * Math.PI * 11;
      ringEl.setAttribute('stroke-dashoffset', (circ * (1 - done / 14)).toFixed(2));
    }
  };

  document.addEventListener('ebook:statechange', function (e) {
    if (e.detail && String(e.detail.key || '').startsWith('roadmap_day_')) {
      window.refreshToolbarProgress();
    }
  });

  // ---------------------------------------------------------------------------
  // 7. Boot
  // ---------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', function () {
    const currentPage = parseInt(document.body.getAttribute('data-page') || '1', 10);
    const sectionLabel = document.body.getAttribute('data-section') || '';
    injectPageChrome(currentPage, sectionLabel);
    buildStudioShell(currentPage);
    hydratePersistedFields();
  });
})();
