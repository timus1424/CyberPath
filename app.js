import { TRACKS, LEARNING_NODES, THREATS, RESOURCES, ADVISOR_DATA } from './data.js';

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
    activeTrack: 'blue',
    currentView: 'tree',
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

/* --- Theme Widget --- */
function applyTheme() {
  const isLight = state.theme === 'light';
  if (isLight) {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    btn.textContent = isLight ? '☾ Dark' : '☀ Light';
    btn.setAttribute('aria-pressed', String(isLight));
  }
}

function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  saveState();
  applyTheme();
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

  if (state.currentView === 'tree') {
    renderLearningTree();
    renderNodeInspector();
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
  renderLearningTree();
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

function resetProgress() {
  const confirmed = window.confirm('Reset all learning progress, notes, and goals? Your theme preference will be kept.');
  if (!confirmed) return;
  const currentTheme = state.theme;
  state = createDefaultState();
  state.theme = currentTheme;
  saveState();
  updateTrackIndicators();
  renderLearningTree();
  renderNodeInspector('Progress reset');
}

/* --- Init --- */
function init() {
  applyTheme();
  updateTrackIndicators();

  document.getElementById('theme-toggle-btn').addEventListener('click', toggleTheme);

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('#track-selector .chip').forEach((chip) => {
    chip.addEventListener('click', () => setActiveTrack(chip.dataset.track));
  });

  document.getElementById('reset-progress-btn').addEventListener('click', resetProgress);

  switchView(state.currentView);
}

init();
