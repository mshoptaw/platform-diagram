/*
 * scripts.js — Interactive behaviors
 *
 * Functions here are called from onclick handlers in the HTML panels.
 * Keep this file focused on behavior only — no content lives here.
 * Content lives in data.js; visual styles live in styles.css.
 */

  // ── VIEW SWITCHING (within Vision tab) ────────────────────────────────────

  // Called from onclick="switchView('flow', this)" etc. in panel-vision.html
  // Toggles between Flow View and Swimlane View within the Vision tab
  function switchView(view, btn) {
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.vision-view').forEach(v => v.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('view-' + view).classList.add('active');
  }

  // ── TAB SWITCHING ──────────────────────────────────────────────────────────

  // Called from onclick="switchTab('today', this)" etc. in nav.html
  // Activates the clicked tab and its corresponding panel
  function switchTab(tab, btn) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-' + tab).classList.add('active');
  }

  // ── PHASE TOGGLE ──────────────────────────────────────────────────────────

  // Tracks current phase selection so state is preserved when switching tabs
  let currentPhase = 'all';

  // Called from onclick="setPhase('0', this)" etc. in panel-vision.html
  // Dims non-matching cards; cards with data-persistent="true" always stay visible
  function setPhase(phase, btn) {
    currentPhase = phase;
    document.querySelectorAll('.phase-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const cards = document.querySelectorAll('.arch-card');
    cards.forEach(card => {
      const cardPhase = card.dataset.phase;
      const persistent = card.dataset.persistent === 'true'; // e.g. Genesys CCaaS
      if (phase === 'all' || persistent || cardPhase === phase) {
        card.classList.remove('phase-inactive');
      } else {
        card.classList.add('phase-inactive');
      }
    });
  }

  // ── CARD DETAIL PANEL ─────────────────────────────────────────────────────

  // Called from onclick on .arch-card elements (set by render.js for config-driven cards,
  // or hardcoded in HTML for any remaining static cards).
  // Looks up card detail from ALL_CARDS_FLAT (cards.js / render.js), with fallback to
  // details{} in data.js for any cards not yet migrated to config.
  function showDetail(id) {
    // Primary: config-driven card (render.js builds ALL_CARDS_FLAT on init)
    const configCard = (typeof ALL_CARDS_FLAT !== 'undefined') ? ALL_CARDS_FLAT[id] : null;
    const d = configCard ? configCard.detail : (typeof details !== 'undefined' ? details[id] : null);
    if (!d) return;

    // Derive phase CSS class and label from card.phase number (config).
    // Cards with a custom d.phaseLabel (e.g. PSS spans phases) override the derived label.
    const phaseNum = configCard ? configCard.phase : null;
    const phaseStr = phaseNum === 0 ? 'p0' : phaseNum === 1 ? 'p1' : (phaseNum === 2 ? 'p2' : (d.phase || 'p0'));
    const phaseLabel = d.phaseLabel ||
      ((typeof PHASES !== 'undefined' && phaseNum !== null) ? PHASES[phaseNum].legendText : '');

    // Highlight the clicked card, deselect any previously selected
    document.querySelectorAll('.arch-card').forEach(c => c.classList.remove('selected'));
    const el = document.querySelector(`.arch-card[data-id="${id}"]`);
    if (el) el.classList.add('selected');

    const panel = document.getElementById('side-panel');
    const content = document.getElementById('side-panel-content');
    panel.classList.remove('hidden');
    content.innerHTML = `
      <button class="close-btn" onclick="closePanel()">✕</button>
      <h3>${d.name}</h3>
      <span class="sp-phase ${phaseStr}">${phaseLabel}</span>
      <p>${d.desc}</p>
      ${d.tags ? `<div class="sp-detail-label">Components</div><div style="margin-bottom:12px">${d.tags.map(t => `<span class="sp-tag">${t}</span>`).join('')}</div>` : ''}
      ${d.assumed ? `<div class="sp-assumed"><strong>⚠ Assumption</strong>${d.assumed}</div>` : ''}
    `;
  }

  // Closes the side panel and deselects the active card
  // Also triggered by clicking outside a card (onclick on .diagram-area in panel-vision.html)
  function closePanel() {
    document.getElementById('side-panel').classList.add('hidden');
    document.querySelectorAll('.arch-card').forEach(c => c.classList.remove('selected'));
  }

  // ── PLATFORM CARD INIT ────────────────────────────────────────────────────

  // Init order is critical:
  //   1. renderJourneyDiagram() — BEFORE overrides, so journey always shows canonical state
  //   2. loadScopeOverrides()   — patches enabled flags for Platform View only
  //   3. initPlatformCards()    — renders Platform View with overrides applied
  //   4. buildScopePanel()      — builds the scope drawer (reads current enabled state)
  //   5. initJourneyTab()       — builds journey selector (needs ALL_CARDS_FLAT from step 3)
  if (typeof renderJourneyDiagram === 'function') renderJourneyDiagram();
  if (typeof loadScopeOverrides === 'function') loadScopeOverrides();
  if (typeof initPlatformCards === 'function') initPlatformCards();
  if (typeof buildScopePanel === 'function') buildScopePanel();
  if (typeof initJourneyTab === 'function') initJourneyTab();

  // ── JOURNEY TAB KEYBOARD NAVIGATION ───────────────────────────────────────

  // Arrow keys navigate steps when the Journeys tab is active. No-op on other tabs.
  document.addEventListener('keydown', function(e) {
    const journeyPanel = document.getElementById('panel-journeys');
    if (!journeyPanel || !journeyPanel.classList.contains('active')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); if (typeof journeyStepBy === 'function') journeyStepBy(1); }
    if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); if (typeof journeyStepBy === 'function') journeyStepBy(-1); }
  });

  // ── VISION EXPORT ─────────────────────────────────────────────────────────

  // Exports the currently active Vision sub-view (Flow or Platform) as a
  // 1920×1080 PNG suitable for pasting directly into PowerPoint / Google Slides.
  // Closes the scope drawer and card detail panel before capturing (restored after).
  function exportVisionView() {
    const btn = document.getElementById('export-btn');
    btn.disabled = true;
    btn.textContent = '⏳';

    // 1. Close drawer + side panel silently
    const drawer = document.getElementById('settings-drawer');
    const drawerWasOpen = drawer && drawer.classList.contains('open');
    if (drawerWasOpen) closeSettings();
    closePanel();

    // 2. Determine active view + capture target
    const activeView = document.querySelector('.vision-view.active');
    const isFlow = activeView.id === 'view-flow';
    const target  = isFlow ? activeView : activeView.querySelector('.diagram-area');
    const bg      = isFlow ? '#001829' : '#f1f5f9';

    // 3. Temporarily expand overflow so html2canvas sees the full content
    const saved = {
      overflow:   target.style.overflow,
      height:     target.style.height,
      scrollTop:  target.scrollTop,
      scrollLeft: target.scrollLeft,
    };
    target.scrollTop  = 0;
    target.scrollLeft = 0;
    target.style.overflow = 'visible';
    target.style.height   = target.scrollHeight + 'px';

    // 4. Fix row labels — html2canvas mishandles writing-mode + rotate(180deg) combos.
    //    Strategy: strip the transform (fixes upside-down chars) and reverse the text
    //    string (restores bottom-to-top reading order under writing-mode: vertical-rl).
    //    Both are restored in finally().
    const vertLabels = Array.from(target.querySelectorAll('.row-label-vert'));
    const savedLabelText      = vertLabels.map(el => el.textContent);
    const savedLabelTransform = vertLabels.map(el => el.style.transform);
    vertLabels.forEach(el => {
      el.textContent    = [...el.textContent].reverse().join('');
      el.style.transform = 'none';
    });

    // 5. Capture with html2canvas
    html2canvas(target, {
      backgroundColor: bg,
      scale: 2,
      useCORS: true,
      logging: false,
    }).then(canvas => {
      // 5. Letterbox into a 1920×1080 output canvas
      const out = document.createElement('canvas');
      out.width  = 1920;
      out.height = 1080;
      const ctx = out.getContext('2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1920, 1080);
      const scale = Math.min(1920 / canvas.width, 1080 / canvas.height);
      const x = Math.round((1920 - canvas.width  * scale) / 2);
      const y = Math.round((1080 - canvas.height * scale) / 2);
      ctx.drawImage(canvas, x, y, Math.round(canvas.width * scale), Math.round(canvas.height * scale));

      // 6. Trigger download
      const view = isFlow ? 'flow-view' : 'platform-view';
      out.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'wj-architecture-' + view + '.png';
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }).catch(err => {
      console.error('[export] html2canvas failed:', err);
    }).finally(() => {
      // 7. Restore row label text + transforms
      vertLabels.forEach((el, i) => {
        el.textContent     = savedLabelText[i];
        el.style.transform = savedLabelTransform[i];
      });
      // 8. Restore overflow + scroll position + button
      target.style.overflow = saved.overflow;
      target.style.height   = saved.height;
      target.scrollTop      = saved.scrollTop;
      target.scrollLeft     = saved.scrollLeft;
      if (drawerWasOpen) toggleSettings();
      btn.disabled    = false;
      btn.textContent = '↓ PNG';
    });
  }

  // ── JOURNEY TAB EXPORT ───────────────────────────────────────────────────

  // Exports the journey main area (diagram + step panel) as a 1920×1080 PNG.
  // Captures #journey-main so both panels are visible in the export.
  function exportJourneyView() {
    const btn = document.getElementById('journey-export-btn');
    btn.disabled = true;
    btn.textContent = '⏳';

    const target = document.getElementById('journey-main');
    const bg = '#001829';

    const saved = {
      overflow:  target.style.overflow,
      height:    target.style.height,
      scrollTop: target.scrollTop,
    };
    target.scrollTop = 0;
    target.style.overflow = 'visible';
    target.style.height   = target.scrollHeight + 'px';

    // Use activeJourneyKey from render.js state (set by loadJourney)
    const journeyKey = (typeof activeJourneyKey !== 'undefined' && activeJourneyKey) ? activeJourneyKey : 'journey';

    html2canvas(target, {
      backgroundColor: bg,
      scale: 2,
      useCORS: true,
      logging: false,
    }).then(canvas => {
      const out = document.createElement('canvas');
      out.width  = 1920;
      out.height = 1080;
      const ctx = out.getContext('2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1920, 1080);
      const scale = Math.min(1920 / canvas.width, 1080 / canvas.height);
      const x = Math.round((1920 - canvas.width  * scale) / 2);
      const y = Math.round((1080 - canvas.height * scale) / 2);
      ctx.drawImage(canvas, x, y, Math.round(canvas.width * scale), Math.round(canvas.height * scale));
      out.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'wj-journey-' + journeyKey + '.png';
        a.click();
        URL.revokeObjectURL(a.href);
      });
    }).catch(err => {
      console.error('[export] journey html2canvas failed:', err);
    }).finally(() => {
      target.style.overflow = saved.overflow;
      target.style.height   = saved.height;
      target.scrollTop      = saved.scrollTop;
      btn.disabled    = false;
      btn.textContent = '↓ PNG';
    });
  }

  // ── JOURNEY TAB DEEP-LINK ─────────────────────────────────────────────────

  // Called from "Walk through →" links in Flow View journey accordions.
  // Switches to the Journeys tab and pre-loads the specified journey.
  function goToJourney(key) {
    // Switch to Journeys tab
    const journeyTabBtn = document.querySelector('.tab[onclick*="journeys"]');
    if (journeyTabBtn) switchTab('journeys', journeyTabBtn);
    // Load the specific journey (buttons exist — initJourneyTab ran at page load)
    const journeyBtn = document.querySelector(`.journey-btn[data-key="${key}"]`);
    if (journeyBtn) loadJourney(key, journeyBtn);
  }

  // ── JOURNEY ACCORDION ────────────────────────────────────────────────────

  // Called from onclick="toggleJourney('j1')" etc. in panel-vision.html
  // Toggles the open/closed state of a customer journey step-through
  function toggleJourney(id) {
    const body = document.getElementById(id);
    const arrow = document.getElementById(id + '-arrow');
    const isOpen = body.classList.contains('open');
    body.classList.toggle('open', !isOpen);
    arrow.textContent = isOpen ? '▶' : '▼';
  }
