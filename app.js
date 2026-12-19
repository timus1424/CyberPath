(function () {
const { TRACKS, LEARNING_NODES, THREATS, RESOURCES, ADVISOR_DATA } = window.CYBERPATH_DATA;

const STORAGE_KEY = 'cyberpath_v1_state';

const VIEW_META = {
  overview: {
    title: 'Dashboard Overview',
    subtitle: 'Your progress, active track next steps, and priority threats.'
  },
  tree: {
    title: 'Learning Tree',
    subtitle: 'Complete the Foundations Trunk, then branch into your chosen specialization.'
  },
  threats: {
    title: 'Threat Intelligence',
    subtitle: 'Explore curated threats and inspect their impact, affected systems, and mitigations.'
  },
  resources: {
    title: 'Resource Library',
    subtitle: 'Labs, documentation, and platforms organised by track and difficulty.'
  }
};

const BRANCH_IDS = ['blue', 'red', 'cloud'];

const SEVERITY_RANK = {
  Critical: 3,
  High: 2,
  Medium: 1
};

const STATUS_LABELS = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed'
};

function createDefaultState() {
  const nodes = {};
  for (const node of LEARNING_NODES) {
    nodes[node.id] = {
      status: 'not_started',
      notes: '',
      goal: node.defaultGoal
    };
  }
  return {
    theme: 'dark',
    sidebarCollapsed: false,
    activeTrack: 'blue',
    currentView: 'overview',
    selectedNodeId: LEARNING_NODES[0].id,
    selectedThreatId: THREATS[0].id,
    nodes
  };
}

function loadState() {
  const defaults = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      nodes: {
        ...defaults.nodes,
        ...(parsed.nodes || {})
      }
    };
  } catch {
    return defaults;
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSeverityBadgeClass(severity) {
  if (severity === 'Critical') return 'badge-critical';
  if (severity === 'High') return 'badge-high';
  return 'badge-medium';
}

function getStatusBadgeClass(status) {
  if (status === 'completed') return 'badge-done';
  if (status === 'in_progress') return 'badge-progress';
  return 'badge-idle';
}

/* --- Theme & Sidebar Collapse --- */
function applyTheme() {
  const isLight = state.theme === 'light';
  if (isLight) {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.textContent = isLight ? '🌙' : '☀️';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.title = isLight ? 'Switch to Dark mode' : 'Switch to Light mode';
  }
}

function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  saveState();
  applyTheme();
}

function applySidebarState() {
  const shell = document.getElementById('app-shell');
  const btn = document.getElementById('sidebar-collapse-btn');
  if (!shell || !btn) return;
  shell.classList.toggle('sidebar-collapsed', Boolean(state.sidebarCollapsed));
  btn.textContent = state.sidebarCollapsed ? '»' : '«';
  btn.setAttribute('aria-expanded', String(!state.sidebarCollapsed));
}

function toggleSidebar() {
  state.sidebarCollapsed = !state.sidebarCollapsed;
  saveState();
  applySidebarState();
}

/* --- Navigation & Track Badges --- */
function switchView(viewId) {
  state.currentView = VIEW_META[viewId] ? viewId : 'overview';
  saveState();

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.currentView);
  });

  document.querySelectorAll('.view').forEach((section) => {
    const isMatch = section.id === `view-${state.currentView}`;
    section.hidden = !isMatch;
    section.classList.toggle('active', isMatch);
  });

  const meta = VIEW_META[state.currentView];
  document.getElementById('view-heading').textContent = meta.title;
  document.getElementById('view-subheading').textContent = meta.subtitle;

  if (state.currentView === 'overview') {
    renderOverview();
  } else if (state.currentView === 'tree') {
    renderLearningTree();
    renderNodeInspector();
  } else if (state.currentView === 'threats') {
    renderThreatIntel();
  } else if (state.currentView === 'resources') {
    renderResources();
  }
}

function updateTrackIndicators() {
  const track = TRACKS[state.activeTrack] || TRACKS.blue;
  document.getElementById('sidebar-active-track').textContent = track.name;
  document.getElementById('topbar-track-name').textContent = track.shortName;

  document.querySelectorAll('#track-selector .chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.track === state.activeTrack);
  });
}

function setActiveTrack(trackId) {
  if (!BRANCH_IDS.includes(trackId)) return;
  state.activeTrack = trackId;
  saveState();
  updateTrackIndicators();
  if (state.currentView === 'tree') renderLearningTree();
  if (state.currentView === 'overview') renderOverview();
  if (state.currentView === 'threats') renderThreatIntel();
  if (state.currentView === 'resources') renderResources();
}

/* --- Dashboard Overview (Task 4) --- */
function renderOverview() {
  const kpiContainer = document.getElementById('overview-kpis');
  const nextStepsEl = document.getElementById('overview-next-steps');
  const priorityThreatsEl = document.getElementById('overview-priority-threats');
  if (!kpiContainer || !nextStepsEl || !priorityThreatsEl) return;

  const totalNodes = LEARNING_NODES.length;
  const completedTotal = LEARNING_NODES.filter((n) => getNodeState(n.id).status === 'completed').length;
  const overallPct = Math.round((completedTotal / totalNodes) * 100);

  const trunkNodes = LEARNING_NODES.filter((n) => n.track === 'foundations').sort((a, b) => a.order - b.order);
  const trunkDone = trunkNodes.filter((n) => getNodeState(n.id).status === 'completed').length;

  const branchNodes = LEARNING_NODES.filter((n) => n.track === state.activeTrack).sort((a, b) => a.order - b.order);
  const branchDone = branchNodes.filter((n) => getNodeState(n.id).status === 'completed').length;

  const highSevCount = THREATS.filter((t) => t.severity === 'Critical' || t.severity === 'High').length;

  kpiContainer.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Overall Progress</div>
      <div class="kpi-value">${overallPct}%</div>
      <div class="kpi-sub">${completedTotal} of ${totalNodes} nodes completed</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Foundations Trunk</div>
      <div class="kpi-value">${trunkDone}/${trunkNodes.length}</div>
      <div class="kpi-sub">${trunkDone === trunkNodes.length ? 'Ready to specialise' : 'Complete trunk first'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Active Track</div>
      <div class="kpi-value" style="font-size: 18px; margin-top: 8px;">${escapeHtml(TRACKS[state.activeTrack].shortName)}</div>
      <div class="kpi-sub">${branchDone}/${branchNodes.length} branch nodes done</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Critical &amp; High Threats</div>
      <div class="kpi-value">${highSevCount}</div>
      <div class="kpi-sub">${THREATS.length} total intelligence items</div>
    </div>
  `;

  // Suggest next uncompleted nodes: trunk first, then active branch
  const candidateNodes = [...trunkNodes, ...branchNodes].filter(
    (n) => getNodeState(n.id).status !== 'completed'
  );
  const nextNodes = candidateNodes.slice(0, 3);

  if (nextNodes.length === 0) {
    nextStepsEl.innerHTML = `
      <div class="empty-state">
        You have completed all Foundations and ${escapeHtml(TRACKS[state.activeTrack].name)} nodes! Switch tracks in the Learning Tree to explore another path.
      </div>
    `;
  } else {
    nextStepsEl.innerHTML = nextNodes.map((node) => {
      const nodeState = getNodeState(node.id);
      return `
        <div class="list-card" data-open-node="${node.id}">
          <div class="list-card-top">
            <span class="list-card-title">${escapeHtml(node.title)}</span>
            <span class="badge ${getStatusBadgeClass(nodeState.status)}">${STATUS_LABELS[nodeState.status]}</span>
          </div>
          <div class="list-card-meta">${escapeHtml(TRACKS[node.track].shortName)} • ${escapeHtml(node.platform)} (${escapeHtml(node.duration)})</div>
          <div class="list-card-meta">Goal: ${escapeHtml(nodeState.goal || node.defaultGoal)}</div>
        </div>
      `;
    }).join('');
  }

  // Priority threats relevant to active track
  const trackThreats = THREATS
    .filter((t) => t.tracks.includes(state.activeTrack))
    .sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity])
    .slice(0, 3);

  priorityThreatsEl.innerHTML = trackThreats.map((threat) => `
    <div class="list-card" data-open-threat="${threat.id}">
      <div class="list-card-top">
        <span class="list-card-title">${escapeHtml(threat.title)}</span>
        <span class="badge ${getSeverityBadgeClass(threat.severity)}">${escapeHtml(threat.severity)}</span>
      </div>
      <div class="list-card-meta">${escapeHtml(threat.category)} • ${escapeHtml(threat.date)}</div>
      <div class="list-card-meta">${escapeHtml(threat.summary)}</div>
    </div>
  `).join('');

  nextStepsEl.querySelectorAll('[data-open-node]').forEach((card) => {
    card.addEventListener('click', () => {
      state.selectedNodeId = card.dataset.openNode;
      switchView('tree');
    });
  });

  priorityThreatsEl.querySelectorAll('[data-open-threat]').forEach((card) => {
    card.addEventListener('click', () => {
      state.selectedThreatId = card.dataset.openThreat;
      switchView('threats');
    });
  });

  renderOverviewCredentials(trunkNodes, branchNodes);
}

function renderOverviewCredentials(trunkNodes, branchNodes) {
  const container = document.getElementById('overview-credentials');
  if (!container) return;

  const activeTrack = TRACKS[state.activeTrack];
  const requiredNodes = [...trunkNodes, ...branchNodes];
  const doneCount = requiredNodes.filter((n) => getNodeState(n.id).status === 'completed').length;
  const isUnlocked = doneCount === requiredNodes.length;
  const targetCerts = [...TRACKS.foundations.certifications, ...activeTrack.certifications];

  container.innerHTML = `
    <div class="cred-row">
      <div style="display: flex; flex-direction: column; gap: 6px;">
        <div class="list-card-top" style="justify-content: flex-start; gap: 10px;">
          <h2>Target Certifications &amp; Milestone Record</h2>
          <span class="badge ${isUnlocked ? 'badge-done' : 'badge-idle'}">
            ${isUnlocked ? 'Milestone Unlocked' : `${doneCount}/${requiredNodes.length} nodes completed`}
          </span>
        </div>
        <p class="list-card-meta">
          Completing Foundations + ${escapeHtml(activeTrack.name)} prepares you for:
          <strong>${escapeHtml(targetCerts.join(' • '))}</strong>
        </p>
      </div>
      <button
        id="open-milestone-btn"
        class="btn-primary"
        type="button"
        ${isUnlocked ? '' : 'disabled'}
        title="${isUnlocked ? 'View & export your completion record' : 'Complete all 4 Foundations + 4 Track nodes to unlock'}"
      >
        ${isUnlocked ? 'View Milestone Record' : `Locked (${requiredNodes.length - doneCount} left)`}
      </button>
    </div>
  `;

  const btn = document.getElementById('open-milestone-btn');
  if (btn && isUnlocked) {
    btn.addEventListener('click', openMilestoneModal);
  }
}

/* --- Learning Tree & Node Inspector (Task 3) --- */
function getNodeState(nodeId) {
  return state.nodes[nodeId] || { status: 'not_started', notes: '', goal: '' };
}

function arePrerequisitesMet(node) {
  return node.prerequisites.every((prereqId) => getNodeState(prereqId).status === 'completed');
}

function renderNodeButton(node) {
  const nodeState = getNodeState(node.id);
  const isSelected = state.selectedNodeId === node.id;
  const unlocked = arePrerequisitesMet(node);

  return `
    <button
      type="button"
      class="tree-node status-${nodeState.status} ${isSelected ? 'selected' : ''}"
      data-node-id="${node.id}"
    >
      <div class="node-title">${escapeHtml(node.title)}</div>
      <div class="node-meta">
        <span>${STATUS_LABELS[nodeState.status]}</span>
        <span>${unlocked ? escapeHtml(node.duration) : 'Locked prereq'}</span>
      </div>
    </button>
  `;
}

function renderLearningTree() {
  const canvas = document.getElementById('tree-canvas');
  if (!canvas) return;

  const trunkNodes = LEARNING_NODES
    .filter((n) => n.track === 'foundations')
    .sort((a, b) => a.order - b.order);

  const trunkHtml = trunkNodes
    .map((node, idx) => {
      const connector = idx < trunkNodes.length - 1 ? '<div class="connector-v" aria-hidden="true"></div>' : '';
      return renderNodeButton(node) + connector;
    })
    .join('');

  const branchesHtml = BRANCH_IDS.map((branchId) => {
    const track = TRACKS[branchId];
    const branchNodes = LEARNING_NODES
      .filter((n) => n.track === branchId)
      .sort((a, b) => a.order - b.order);

    const completedCount = branchNodes.filter((n) => getNodeState(n.id).status === 'completed').length;
    const isActive = state.activeTrack === branchId;

    return `
      <div class="branch-column ${isActive ? 'active-branch' : 'dimmed'}">
        <div class="branch-header">
          <h3>${escapeHtml(track.name)}</h3>
          <span class="branch-progress">${completedCount}/${branchNodes.length} completed</span>
          <div class="branch-certs">Certs: ${escapeHtml(track.certifications.join(', '))}</div>
        </div>
        ${branchNodes.map(renderNodeButton).join('')}
      </div>
    `;
  }).join('');

  canvas.innerHTML = `
    <div class="trunk-section">
      <span class="section-tag">1. Shared Foundations Trunk</span>
      <div class="trunk-chain">${trunkHtml}</div>
    </div>
    <div class="branch-split-bar" aria-hidden="true"></div>
    <div class="trunk-section">
      <span class="section-tag">2. Specialization Branches (Active: ${escapeHtml(TRACKS[state.activeTrack].shortName)})</span>
    </div>
    <div class="branches-grid">${branchesHtml}</div>
  `;

  canvas.querySelectorAll('.tree-node').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedNodeId = btn.dataset.nodeId;
      saveState();
      renderLearningTree();
      renderNodeInspector();
    });
  });
}

function renderNodeInspector(feedbackMessage = '') {
  const inspector = document.getElementById('node-inspector');
  if (!inspector) return;

  const node = LEARNING_NODES.find((n) => n.id === state.selectedNodeId) || LEARNING_NODES[0];
  const nodeState = getNodeState(node.id);
  const track = TRACKS[node.track];
  const prereqTitles = node.prerequisites
    .map((id) => LEARNING_NODES.find((n) => n.id === id)?.title)
    .filter(Boolean);

  inspector.innerHTML = `
    <div>
      <span class="badge badge-idle">${escapeHtml(track.name)}</span>
      <h2 style="margin-top: 8px;">${escapeHtml(node.title)}</h2>
      <p class="subheading" style="margin-top: 6px;">${escapeHtml(node.summary)}</p>
    </div>

    <div class="inspector-meta">
      <span>Platform: <strong>${escapeHtml(node.platform)}</strong></span>
      <span>•</span>
      <span>Est. Time: <strong>${escapeHtml(node.duration)}</strong></span>
    </div>

    ${prereqTitles.length ? `<div class="list-card-meta">Prerequisite: ${escapeHtml(prereqTitles.join(', '))}</div>` : ''}

    <div>
      <span class="field-label">Progress Status</span>
      <div class="status-group">
        ${Object.entries(STATUS_LABELS).map(([key, label]) => `
          <button
            type="button"
            class="status-btn ${nodeState.status === key ? 'active' : ''}"
            data-status="${key}"
          >${label}</button>
        `).join('')}
      </div>
    </div>

    <div>
      <label class="field-label" for="node-goal-input">Upcoming Goal</label>
      <input
        id="node-goal-input"
        class="input"
        type="text"
        value="${escapeHtml(nodeState.goal)}"
        placeholder="Set a concrete milestone for this topic..."
      />
    </div>

    <div>
      <label class="field-label" for="node-notes-input">Study Notes</label>
      <textarea
        id="node-notes-input"
        class="textarea"
        placeholder="Key commands, takeaways, or lab observations..."
      >${escapeHtml(nodeState.notes)}</textarea>
    </div>

    <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">
      <button id="save-node-btn" class="btn-primary" type="button">Save Notes &amp; Goal</button>
      <span class="save-feedback" id="node-save-feedback">${escapeHtml(feedbackMessage)}</span>
    </div>
  `;

  inspector.querySelectorAll('.status-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.nodes[node.id] = {
        ...getNodeState(node.id),
        status: btn.dataset.status
      };
      saveState();
      renderLearningTree();
      renderNodeInspector('Status updated');
    });
  });

  document.getElementById('save-node-btn').addEventListener('click', () => {
    const goal = document.getElementById('node-goal-input').value.trim();
    const notes = document.getElementById('node-notes-input').value;
    state.nodes[node.id] = {
      ...getNodeState(node.id),
      goal,
      notes
    };
    saveState();
    renderNodeInspector('Saved to localStorage');
  });
}

/* --- Threat Intelligence Feed + Analysis (Task 4) --- */
function getFilteredThreats() {
  const query = (document.getElementById('threat-search')?.value || '').trim().toLowerCase();
  const severity = document.getElementById('threat-severity-filter')?.value || 'all';
  const trackFilter = document.getElementById('threat-track-filter')?.value || 'all';

  return THREATS.filter((t) => {
    if (severity !== 'all' && t.severity !== severity) return false;
    if (trackFilter === 'active' && !t.tracks.includes(state.activeTrack)) return false;
    if (trackFilter !== 'all' && trackFilter !== 'active' && !t.tracks.includes(trackFilter)) return false;
    if (query) {
      const haystack = `${t.title} ${t.category} ${t.summary} ${t.affectedSystems} ${t.mitigation}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

function renderThreatIntel() {
  const feedEl = document.getElementById('threat-feed');
  const analysisEl = document.getElementById('threat-analysis');
  if (!feedEl || !analysisEl) return;

  const filtered = getFilteredThreats();
  if (filtered.length === 0) {
    feedEl.innerHTML = '<div class="empty-state">No threats match your current filters.</div>';
    analysisEl.innerHTML = '<div class="empty-state">Adjust your filters to inspect a threat analysis.</div>';
    return;
  }

  if (!filtered.some((t) => t.id === state.selectedThreatId)) {
    state.selectedThreatId = filtered[0].id;
    saveState();
  }

  feedEl.innerHTML = filtered.map((t) => {
    const isSelected = t.id === state.selectedThreatId;
    return `
      <div class="threat-item ${isSelected ? 'selected' : ''}" data-threat-id="${t.id}" role="option" aria-selected="${isSelected}">
        <div class="list-card-top">
          <span class="list-card-title">${escapeHtml(t.title)}</span>
          <span class="badge ${getSeverityBadgeClass(t.severity)}">${escapeHtml(t.severity)}</span>
        </div>
        <div class="list-card-meta">${escapeHtml(t.category)} • ${escapeHtml(t.date)}</div>
        <div class="list-card-meta">${escapeHtml(t.summary)}</div>
      </div>
    `;
  }).join('');

  feedEl.querySelectorAll('.threat-item').forEach((item) => {
    item.addEventListener('click', () => {
      state.selectedThreatId = item.dataset.threatId;
      saveState();
      renderThreatIntel();
    });
  });

  const selected = filtered.find((t) => t.id === state.selectedThreatId) || filtered[0];
  const relatedNodes = selected.relatedNodes
    .map((id) => LEARNING_NODES.find((n) => n.id === id))
    .filter(Boolean);

  analysisEl.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
      <div>
        <div class="list-card-meta">${escapeHtml(selected.category)} • Reported ${escapeHtml(selected.date)}</div>
        <h2 style="margin-top: 4px;">${escapeHtml(selected.title)}</h2>
      </div>
      <span class="badge ${getSeverityBadgeClass(selected.severity)}">${escapeHtml(selected.severity)}</span>
    </div>

    <p class="subheading">${escapeHtml(selected.summary)}</p>

    <div class="analysis-block">
      <h4>Impact</h4>
      <p>${escapeHtml(selected.impact)}</p>
    </div>

    <div class="analysis-block">
      <h4>Affected Systems</h4>
      <p>${escapeHtml(selected.affectedSystems)}</p>
    </div>

    <div class="analysis-block">
      <h4>Recommended Mitigation</h4>
      <p>${escapeHtml(selected.mitigation)}</p>
    </div>

    <div>
      <span class="field-label">Related Learning Tree Nodes (click to study)</span>
      <div class="tag-row">
        ${relatedNodes.map((node) => `
          <button type="button" class="tag-btn" data-jump-node="${node.id}">
            ${escapeHtml(node.title)} →
          </button>
        `).join('')}
      </div>
    </div>
  `;

  analysisEl.querySelectorAll('[data-jump-node]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedNodeId = btn.dataset.jumpNode;
      switchView('tree');
    });
  });
}

/* --- Resource Library (Task 4) --- */
function renderResources() {
  const grid = document.getElementById('resource-grid');
  if (!grid) return;

  const query = (document.getElementById('resource-search')?.value || '').trim().toLowerCase();
  const type = document.getElementById('resource-type-filter')?.value || 'all';
  const difficulty = document.getElementById('resource-difficulty-filter')?.value || 'all';
  const track = document.getElementById('resource-track-filter')?.value || 'all';

  const filtered = RESOURCES.filter((r) => {
    if (type !== 'all' && r.type !== type) return false;
    if (difficulty !== 'all' && r.difficulty !== difficulty) return false;
    if (track === 'active' && !r.tracks.includes(state.activeTrack)) return false;
    if (track !== 'all' && track !== 'active' && !r.tracks.includes(track)) return false;
    if (query) {
      const hay = `${r.title} ${r.description} ${r.type}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state" style="grid-column: 1 / -1;">No resources match your current filters.</div>';
    return;
  }

  grid.innerHTML = filtered.map((res) => `
    <article class="resource-card">
      <div class="list-card-top">
        <span class="badge badge-idle">${escapeHtml(res.type)}</span>
        <span class="badge ${res.difficulty === 'Beginner' ? 'badge-done' : 'badge-progress'}">${escapeHtml(res.difficulty)}</span>
      </div>
      <h3>${escapeHtml(res.title)}</h3>
      <p class="resource-desc">${escapeHtml(res.description)}</p>
      <div class="tag-row">
        ${res.tracks.map((t) => `<span class="badge badge-idle">${escapeHtml(TRACKS[t]?.shortName || t)}</span>`).join('')}
      </div>
      <a class="resource-link" href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer">
        Open Resource ↗
      </a>
    </article>
  `).join('');
}

/* --- Track Advisor Drawer (Task 4) --- */
// Isolated recommendation helper so v2 can swap in an async Gemini backend call.
function getTrackRecommendation(answers) {
  const scores = { blue: 0, red: 0, cloud: 0 };
  for (const trackId of Object.values(answers)) {
    if (scores[trackId] !== undefined) scores[trackId] += 1;
  }
  const bestTrack = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  return TRACKS[bestTrack];
}

function renderAdvisorDrawer() {
  const body = document.getElementById('advisor-body');
  if (!body) return;

  const questionsHtml = ADVISOR_DATA.questions.map((q, idx) => `
    <div class="quiz-card">
      <strong>${idx + 1}. ${escapeHtml(q.prompt)}</strong>
      ${q.options.map((opt) => `
        <label class="quiz-option">
          <input type="radio" name="${q.id}" value="${opt.track}" />
          <span>${escapeHtml(opt.label)}</span>
        </label>
      `).join('')}
    </div>
  `).join('');

  const faqsHtml = ADVISOR_DATA.faqs.map((faq) => `
    <div class="analysis-block">
      <h4>${escapeHtml(faq.q)}</h4>
      <p style="font-size: 13px; color: var(--text-secondary);">${escapeHtml(faq.a)}</p>
    </div>
  `).join('');

  body.innerHTML = `
    <form id="advisor-quiz-form" style="display: flex; flex-direction: column; gap: 12px;">
      ${questionsHtml}
      <button class="btn-primary" type="submit">Recommend My Track</button>
    </form>
    <div id="advisor-result"></div>
    <div style="display: flex; flex-direction: column; gap: 10px;">
      <span class="section-tag">Common Learner FAQs</span>
      ${faqsHtml}
    </div>
  `;

  document.getElementById('advisor-quiz-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const answers = {};
    for (const q of ADVISOR_DATA.questions) {
      const checked = body.querySelector(`input[name="${q.id}"]:checked`);
      if (checked) answers[q.id] = checked.value;
    }

    const resultEl = document.getElementById('advisor-result');
    if (Object.keys(answers).length < ADVISOR_DATA.questions.length) {
      resultEl.innerHTML = '<div class="empty-state">Please answer all 3 questions to get a recommendation.</div>';
      return;
    }

    const recommended = getTrackRecommendation(answers);
    resultEl.innerHTML = `
      <div class="quiz-card" style="border-color: var(--accent);">
        <span class="mini-label">Recommended Specialization</span>
        <h3>${escapeHtml(recommended.name)}</h3>
        <p style="font-size: 13px; color: var(--text-secondary);">${escapeHtml(recommended.description)}</p>
        <button id="apply-recommended-track" class="btn-primary" type="button">
          Set ${escapeHtml(recommended.shortName)} as Active Track
        </button>
      </div>
    `;

    document.getElementById('apply-recommended-track').addEventListener('click', () => {
      setActiveTrack(recommended.id);
      closeAdvisor();
      switchView('tree');
    });
  });
}

function openAdvisor() {
  renderAdvisorDrawer();
  document.getElementById('advisor-backdrop').hidden = false;
  document.getElementById('advisor-drawer').hidden = false;
}

function closeAdvisor() {
  document.getElementById('advisor-backdrop').hidden = true;
  document.getElementById('advisor-drawer').hidden = true;
}

/* --- Milestone Record Modal (Task 5) --- */
function buildMilestonePayload() {
  const track = TRACKS[state.activeTrack];
  const completedNodes = LEARNING_NODES
    .filter((n) => (n.track === 'foundations' || n.track === state.activeTrack) && getNodeState(n.id).status === 'completed')
    .map((n) => ({ id: n.id, title: n.title, platform: n.platform }));

  return {
    schema: 'cyberpath.milestone.v1',
    verificationStatus: 'self_tracked_unverified',
    upgradePath: 'Open Badges 3.0 / Partner-Signed Credential (v2)',
    track: track.name,
    preparedForCertifications: [...TRACKS.foundations.certifications, ...track.certifications],
    issuedAt: new Date().toISOString().slice(0, 10),
    completedNodes
  };
}

function openMilestoneModal() {
  const body = document.getElementById('milestone-body');
  if (!body) return;

  const payload = buildMilestonePayload();
  body.innerHTML = `
    <div class="cert-frame">
      <span class="badge badge-done" style="align-self: flex-start;">Self-Tracked Milestone Record (v1)</span>
      <h3>${escapeHtml(payload.track)} — Foundations &amp; Specialization</h3>
      <p class="list-card-meta">Completed ${payload.completedNodes.length}/8 required modules • Issued ${escapeHtml(payload.issuedAt)}</p>
      <p class="list-card-meta">
        <strong>Aligned Industry Certifications:</strong> ${escapeHtml(payload.preparedForCertifications.join(', '))}
      </p>
      <div class="analysis-block">
        <h4>Completed Modules</h4>
        <ul style="margin: 4px 0 0 18px; padding: 0; font-size: 12.5px; color: var(--text-secondary);">
          ${payload.completedNodes.map((n) => `<li>${escapeHtml(n.title)} (${escapeHtml(n.platform)})</li>`).join('')}
        </ul>
      </div>
      <p class="list-card-meta" style="font-size: 11.5px;">
        Note: v1 records are self-tracked in browser storage. v2 backend &amp; educational partner integrations will upgrade this schema to cryptographically signed Open Badges 3.0 credentials.
      </p>
    </div>
    <div class="modal-actions" style="display: flex; gap: 10px; justify-content: flex-end;">
      <button id="export-milestone-json" class="btn-secondary" type="button">Export JSON Record</button>
      <button id="print-milestone-btn" class="btn-primary" type="button">Print / Save PDF</button>
    </div>
  `;

  document.getElementById('print-milestone-btn').addEventListener('click', () => window.print());
  document.getElementById('export-milestone-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyberpath-${state.activeTrack}-milestone.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('milestone-backdrop').hidden = false;
  document.getElementById('milestone-modal').hidden = false;
}

function closeMilestoneModal() {
  document.getElementById('milestone-backdrop').hidden = true;
  document.getElementById('milestone-modal').hidden = true;
}

function resetProgress() {
  const confirmed = window.confirm('Reset all learning progress, notes, and goals? Your theme and sidebar preferences will be kept.');
  if (!confirmed) return;
  const { theme, sidebarCollapsed } = state;
  state = createDefaultState();
  state.theme = theme;
  state.sidebarCollapsed = sidebarCollapsed;
  saveState();
  updateTrackIndicators();
  switchView(state.currentView);
}

/* --- Init --- */
function init() {
  applyTheme();
  applySidebarState();
  updateTrackIndicators();

  document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);
  document.getElementById('sidebar-collapse-btn').addEventListener('click', toggleSidebar);

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.jump));
  });

  document.querySelectorAll('#track-selector .chip').forEach((chip) => {
    chip.addEventListener('click', () => setActiveTrack(chip.dataset.track));
  });

  ['threat-search', 'threat-severity-filter', 'threat-track-filter'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', renderThreatIntel);
  });

  ['resource-search', 'resource-type-filter', 'resource-difficulty-filter', 'resource-track-filter'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', renderResources);
  });

  document.getElementById('open-advisor-btn').addEventListener('click', openAdvisor);
  document.getElementById('close-advisor-btn').addEventListener('click', closeAdvisor);
  document.getElementById('advisor-backdrop').addEventListener('click', closeAdvisor);
  document.getElementById('close-milestone-btn').addEventListener('click', closeMilestoneModal);
  document.getElementById('milestone-backdrop').addEventListener('click', closeMilestoneModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!document.getElementById('advisor-drawer').hidden) closeAdvisor();
      if (!document.getElementById('milestone-modal').hidden) closeMilestoneModal();
    }
  });

  document.getElementById('reset-progress-btn').addEventListener('click', resetProgress);

  switchView(state.currentView);
}

init();
})();
