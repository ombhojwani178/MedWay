/**
 * MedWay – p_symptoms.js
 *
 * State is saved to sessionStorage on every change.
 * On back-navigation (pageshow bfcache OR DOMContentLoaded),
 * state is restored — the page never appears blank.
 *
 * Only cleared when:
 *   - URL has ?fresh=1  (← Try different symptoms button)
 *   - Form is submitted (Analyse)
 */

var STORAGE_KEY = 'medway_symptoms';

function restoreSelected() {
  try {
    var raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    var arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function saveSelected(arr) {
  try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); } catch (e) {}
}

function clearSelected() {
  try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) {}
}

// If ?fresh=1 in URL — wipe saved state immediately (Try different symptoms)
if (window.location.search.indexOf('fresh=1') !== -1) {
  clearSelected();
  // Remove param from URL without reload
  var cleanUrl = window.location.pathname;
  history.replaceState(null, '', cleanUrl);
}

document.addEventListener('DOMContentLoaded', function () {
  boot();
});

// pageshow fires on back-navigation (bfcache restore)
// DOMContentLoaded may NOT fire in that case — pageshow always does
window.addEventListener('pageshow', function (e) {
  if (e.persisted) {
    // bfcache restore — re-render pills from storage
    boot();
  }
});

function boot() {
  if (typeof ALL_SYMPTOMS === 'undefined') window.ALL_SYMPTOMS = [];

  var tagBox      = document.getElementById('tagBox');
  var symSearch   = document.getElementById('symSearch');
  var dropdown    = document.getElementById('symDropdown');
  var symAdded    = document.getElementById('symAdded');
  var tagsDisplay = document.getElementById('symTagsDisplay');
  var analyseBtn  = document.getElementById('analyseBtn');
  var predictForm = document.getElementById('predictForm');
  var jsonInput   = document.getElementById('symptomsJson');
  var errBox      = document.getElementById('symError');

  if (!tagBox || !symSearch || !analyseBtn) return;

  var selected = restoreSelected();

  // ── Scorer ──────────────────────────────────────────────
  function score(q, candidate) {
    var c = candidate.toLowerCase();
    if (c === q)          return 100;
    if (c.startsWith(q))  return 90;
    if (c.includes(q))    return 75;
    if (q.split(' ').every(function(w){ return c.includes(w); })) return 65;
    var hits = 0;
    for (var i = 0; i < q.length - 1; i++) {
      if (c.includes(q.slice(i, i + 2))) hits++;
    }
    return Math.round((hits / Math.max(q.length - 1, 1)) * 50);
  }

  // ── Search ──────────────────────────────────────────────
  function search(query) {
    if (!query) return [];
    var q = query.toLowerCase().trim();
    if (!q) return [];
    if (q.length === 1) {
      return ALL_SYMPTOMS
        .filter(function(s){ return s.toLowerCase().startsWith(q) && selected.indexOf(s) === -1; })
        .slice(0, 10);
    }
    return ALL_SYMPTOMS
      .map(function(s){ return { name: s, sc: score(q, s) }; })
      .filter(function(x){ return x.sc >= 20 && selected.indexOf(x.name) === -1; })
      .sort(function(a, b){ return b.sc - a.sc; })
      .slice(0, 10)
      .map(function(x){ return x.name; });
  }

  // ── Dropdown ────────────────────────────────────────────
  function showDrop(items) {
    dropdown.innerHTML = '';
    if (!items.length) { dropdown.style.display = 'none'; return; }
    items.forEach(function(name) {
      var d = document.createElement('div');
      d.className   = 'sym-drop-item';
      d.textContent = name;
      d.tabIndex    = 0;
      d.addEventListener('mousedown', function(e){ e.preventDefault(); add(name); });
      dropdown.appendChild(d);
    });
    dropdown.style.display = 'block';
  }
  function hideDrop(){ dropdown.style.display = 'none'; dropdown.innerHTML = ''; }

  // ── Add / Remove ────────────────────────────────────────
  function add(raw) {
    var name = (raw || '').trim().toLowerCase();
    if (!name) return;
    if (selected.indexOf(name) !== -1){ symSearch.value = ''; hideDrop(); return; }
    if (ALL_SYMPTOMS.length > 0 && ALL_SYMPTOMS.indexOf(name) === -1) {
      var best = search(name);
      if (best.length) name = best[0];
    }
    if (selected.indexOf(name) !== -1){ symSearch.value = ''; hideDrop(); return; }
    selected.push(name);
    saveSelected(selected);
    render();
    symSearch.value = '';
    hideDrop();
    symSearch.focus();
    setErr('');
  }

  function remove(name) {
    selected = selected.filter(function(s){ return s !== name; });
    saveSelected(selected);
    render();
  }

  // ── Render ───────────────────────────────────────────────
  function render() {
    // Clear existing pills
    tagBox.querySelectorAll('.sym-tag-pill').forEach(function(el){ el.remove(); });

    selected.forEach(function(name) {
      var pill = document.createElement('span');
      pill.className = 'sym-tag-pill';
      pill.innerHTML = name + ' <button type="button" class="sym-pill-remove">&times;</button>';
      // Closure fix: capture name per iteration
      (function(n){
        pill.querySelector('button').addEventListener('click', function(){ remove(n); });
      })(name);
      tagBox.insertBefore(pill, symSearch);
    });

    if (tagsDisplay) {
      tagsDisplay.innerHTML = '';
      selected.forEach(function(name) {
        var t = document.createElement('span');
        t.className   = 'rsym-tag';
        t.textContent = name;
        tagsDisplay.appendChild(t);
      });
    }
    if (symAdded) symAdded.style.display = selected.length ? 'flex' : 'none';

    analyseBtn.disabled = (selected.length === 0);
    if (jsonInput) jsonInput.value = JSON.stringify(selected);
    if      (selected.length === 0) analyseBtn.textContent = '🔬 Analyse Symptoms';
    else if (selected.length === 1) analyseBtn.textContent = '🔬 Analyse 1 Symptom';
    else                            analyseBtn.textContent = '🔬 Analyse ' + selected.length + ' Symptoms';
  }

  function setErr(msg){ if (errBox) errBox.textContent = msg; }

  // ── Quick-add buttons ────────────────────────────────────
  document.querySelectorAll('.sym-quick-btn').forEach(function(btn) {
    btn.addEventListener('click', function(){
      add(btn.getAttribute('data-sym') || btn.textContent.replace(/^\+\s*/,'').trim());
    });
  });

  // ── Input ────────────────────────────────────────────────
  symSearch.addEventListener('input', function(){ showDrop(search(symSearch.value)); });

  symSearch.addEventListener('keydown', function(e) {
    var items = dropdown.querySelectorAll('.sym-drop-item');
    if (e.key === 'Enter') {
      e.preventDefault();
      if (items.length)                add(items[0].textContent);
      else if (symSearch.value.trim()) add(symSearch.value.trim());
    }
    if (e.key === 'Escape')   hideDrop();
    if (e.key === 'Backspace' && !symSearch.value && selected.length)
      remove(selected[selected.length - 1]);
    if (e.key === 'ArrowDown' && items.length){ e.preventDefault(); items[0].focus(); }
  });

  dropdown.addEventListener('keydown', function(e) {
    var items = Array.from(dropdown.querySelectorAll('.sym-drop-item'));
    var idx   = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && idx < items.length - 1){ e.preventDefault(); items[idx+1].focus(); }
    if (e.key === 'ArrowUp')  { e.preventDefault(); idx > 0 ? items[idx-1].focus() : symSearch.focus(); }
    if (e.key === 'Enter' && idx >= 0){ e.preventDefault(); add(items[idx].textContent); }
    if (e.key === 'Escape')   { hideDrop(); symSearch.focus(); }
  });

  document.addEventListener('click', function(e){
    if (!tagBox.contains(e.target) && !dropdown.contains(e.target)) hideDrop();
  });

  tagBox.addEventListener('click', function(){ symSearch.focus(); });

  // ── Submit ───────────────────────────────────────────────
  if (predictForm) {
    predictForm.addEventListener('submit', function(e) {
      if (selected.length === 0) {
        e.preventDefault();
        setErr('Please add at least one symptom first.');
        return;
      }
      if (jsonInput) jsonInput.value = JSON.stringify(selected);
      // DO NOT clear storage on submit — we clear it only on ?fresh=1
      // so if user comes back from results, symptoms are still there
      analyseBtn.disabled    = true;
      analyseBtn.textContent = '🔬 Analysing…';
    });
  }

  // Initial render
  render();
}