(function () {
  'use strict';

  var btnAnalyze = document.getElementById('btnAnalyze');
  var btnSave = document.getElementById('btnSave');
  var btnExport = document.getElementById('btnExport');
  var loading = document.getElementById('loading');
  var error = document.getElementById('error');
  var result = document.getElementById('result');
  var frameworkLabel = document.getElementById('frameworkLabel');
  var frameworksListEl = document.getElementById('frameworksList');
  var partialNotice = document.getElementById('partialNotice');
  var cssFrameworksLabel = document.getElementById('cssFrameworksLabel');
  var stylesheetsList = document.getElementById('stylesheetsList');
  var techListEl = document.getElementById('techList');
  var scriptsList = document.getElementById('scriptsList');
  var componentsTree = document.getElementById('componentsTree');
  var noComponents = document.getElementById('noComponents');

  var currentSchema = null;

  function showLoading(show) {
    loading.classList.toggle('hidden', !show);
    if (show) {
      error.classList.add('hidden');
      result.classList.add('hidden');
    }
  }

  function showError(msg) {
    error.textContent = msg;
    error.classList.remove('hidden');
    loading.classList.add('hidden');
    result.classList.add('hidden');
  }

  function showResult(display) {
    error.classList.add('hidden');
    loading.classList.add('hidden');
    result.classList.remove('hidden');

    frameworkLabel.textContent = display.frameworkLabel;
    if (display.frameworksList && display.frameworksList.length > 1) {
      frameworksListEl.textContent = 'Libraries: ' + display.frameworksList.join(', ');
      frameworksListEl.classList.remove('hidden');
    } else {
      frameworksListEl.textContent = '';
      frameworksListEl.classList.add('hidden');
    }
    partialNotice.textContent = display.isPartial ? 'Partial analysis (timeout or node limit).' : '';
    partialNotice.classList.toggle('hidden', !display.isPartial);

    if (display.cssFrameworksList && display.cssFrameworksList.length > 0) {
      cssFrameworksLabel.textContent = display.cssFrameworksList.join(', ');
      cssFrameworksLabel.classList.remove('hidden');
    } else {
      cssFrameworksLabel.textContent = 'No CSS framework detected';
      cssFrameworksLabel.classList.remove('hidden');
    }
    stylesheetsList.innerHTML = '';
    (display.stylesheetsList || []).forEach(function (s) {
      var li = document.createElement('li');
      li.textContent = s.name ? s.name + ' — ' + (s.href || '') : (s.href || '(inline)');
      li.title = s.href || '';
      stylesheetsList.appendChild(li);
    });

    if (display.techList && display.techList.length > 0) {
      techListEl.textContent = display.techList.join(', ');
      techListEl.classList.remove('hidden');
    } else {
      techListEl.textContent = 'No other technology detected (CMS, fonts, etc.)';
      techListEl.classList.remove('hidden');
    }

    scriptsList.innerHTML = '';
    (display.scriptsList || []).forEach(function (s) {
      var li = document.createElement('li');
      li.textContent = s.name ? s.name + ' — ' + (s.src || '(inline)') : (s.src || '(inline)');
      scriptsList.appendChild(li);
    });

    componentsTree.innerHTML = '';
    if (display.componentsTree && display.componentsTree.tree && display.componentsTree.tree.length > 0) {
      noComponents.classList.add('hidden');
      renderTree(componentsTree, display.componentsTree.tree);
    } else {
      noComponents.classList.remove('hidden');
    }

    btnSave.disabled = false;
    btnExport.disabled = false;
  }

  function renderTree(container, nodes) {
    if (!nodes || nodes.length === 0) return;
    var ul = container.tagName === 'UL' ? container : document.createElement('ul');
    if (ul !== container) {
      ul.className = 'tree-list';
      container.appendChild(ul);
    }
    nodes.forEach(function (node) {
      var li = document.createElement('li');
      var name = node.name || 'Component';
      var children = node.children;
      if (children && children.length > 0) {
        var span = document.createElement('span');
        span.className = 'tree-toggle';
        span.textContent = '▸ ' + name;
        var childUl = document.createElement('ul');
        childUl.className = 'tree-list tree-children';
        renderTree(childUl, children);
        span.addEventListener('click', function () {
          childUl.classList.toggle('hidden');
          span.textContent = (childUl.classList.contains('hidden') ? '▸ ' : '▾ ') + name;
        });
        li.appendChild(span);
        li.appendChild(childUl);
      } else {
        li.textContent = name;
      }
      ul.appendChild(li);
    });
  }

  function runAnalyze() {
    showLoading(true);
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      var tab = tabs[0];
      if (!tab || !tab.id) {
        showError('Open a web page then try again.');
        return;
      }
      var url = tab.url || '';
      if (!url || url === 'about:blank' || url.startsWith('chrome://') || url.startsWith('chrome-extension://') || url.startsWith('edge://') || url.startsWith('about:')) {
        showError('Analysis not available on this page. Open a site (http or https).');
        return;
      }
      if (!url.startsWith('http:') && !url.startsWith('https:')) {
        showError('Open a web page (http/https) then try again.');
        return;
      }
      chrome.scripting.executeScript(
        { target: { tabId: tab.id }, world: 'MAIN', files: ['content/detect-all.js'] },
        function (results) {
          showLoading(false);
          if (chrome.runtime.lastError) {
            showError('Error: ' + (chrome.runtime.lastError.message || 'Open a web page then try again.'));
            return;
          }
          var raw = results && results[0] && results[0].result;
          if (raw == null) {
            showError('No result. Open a web page then try again.');
            return;
          }
          currentSchema = typeof normalizeSchema !== 'undefined' ? normalizeSchema(raw) : raw;
          var display = typeof formatForDisplay !== 'undefined' ? formatForDisplay(raw) : {
            frameworkLabel: raw.framework != null ? String(raw.framework) : (raw.frameworks && raw.frameworks.length ? raw.frameworks.join(', ') : 'Not detected'),
            frameworksList: raw.frameworks || [],
            scriptsList: (raw.scripts || []).map(function (s) {
              return typeof s === 'string' ? { src: s, name: null } : { src: s.src || '', name: s.name || null };
            }),
            stylesheetsList: (raw.stylesheets || []).map(function (s) {
              return typeof s === 'string' ? { href: s, name: null } : { href: s.href || '', name: s.name || null };
            }),
            cssFrameworksList: raw.cssFrameworks || [],
            techList: raw.tech || [],
            componentsTree: raw.components || null,
            isPartial: Boolean(raw.partial)
          };
          showResult(display);
        }
      );
    });
  }

  function saveSchema() {
    if (!currentSchema) return;
    chrome.runtime.sendMessage({ type: SAVE_SCHEMA, schema: currentSchema }, function (res) {
      if (res && res.ok) {
        btnSave.textContent = 'Saved ✓';
        setTimeout(function () { btnSave.textContent = 'Save schema'; }, 1500);
      }
    });
  }

  function exportJson() {
    if (!currentSchema) return;
    var json = JSON.stringify(currentSchema, null, 2);
    var blob = new Blob([json], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var filename = 'stack-lens-' + (new Date().toISOString().slice(0, 19)).replace(/[:-]/g, '') + '.json';
    chrome.downloads.download({ url: url, filename: filename, saveAs: true }, function () {
      URL.revokeObjectURL(url);
    });
  }

  btnAnalyze.addEventListener('click', runAnalyze);
  btnSave.addEventListener('click', saveSchema);
  btnExport.addEventListener('click', exportJson);
})();
