(function () {
  'use strict';

  var MAX_DEPTH = 5;
  var MAX_NODES = 100;
  var TIMEOUT_MS = 15000;
  var DOM_SCAN_LIMIT = 600;
  var CLASS_SAMPLE_SIZE = 300;

  function detectFrameworkFromDOM() {
    try {
      if (!document.body) return null;
      if (document.querySelector && document.querySelector('[hx-get], [hx-post], [hx-boost], [hx-swap]')) return 'HTMX';
      if (document.querySelector && document.querySelector('[data-turbo], [data-turbo-frame]')) return 'Turbo';
      if (document.querySelector && document.querySelector('[data-controller]')) return 'Stimulus';
      var count = 0;
      var all = document.body.getElementsByTagName('*');
      for (var i = 0; i < all.length && count < DOM_SCAN_LIMIT; i++) {
        count++;
        var el = all[i];
        var keys = Object.keys(el);
        for (var j = 0; j < keys.length; j++) {
          var k = keys[j];
          if (k.indexOf('__reactFiber') === 0 || k.indexOf('__reactContainer') === 0 || k.indexOf('__reactInternalInstance') === 0) return 'React';
          if (k === '__vue__' || k.indexOf('__vueParentComponent') === 0) return 'Vue';
          if (k === '_lview' || k === '_hostNode') return 'Angular';
          if (k.indexOf('__preact') === 0) return 'Preact';
          if (k.indexOf('__solid') === 0) return 'Solid';
        }
      }
      if (document.querySelector && document.querySelector('[data-reactroot], [data-reactid]')) return 'React';
      if (document.querySelector && (document.getElementById('__NEXT_DATA__') || document.getElementById('___gatsby'))) return 'React';
      if (document.querySelector && document.querySelector('[ng-version], [ng-app], [ng-controller]')) return 'Angular';
      if (document.querySelector && document.querySelector('[data-ember-app], [id*="ember"]')) return 'Ember';
      if (document.querySelector && document.querySelector('[data-bind]')) return 'Knockout';
      return null;
    } catch (e) {
      return null;
    }
  }

  function detectFramework() {
    try {
      if (typeof window.React === 'object' && window.React !== null) return 'React';
      if (typeof window.Vue === 'object' && window.Vue !== null) return 'Vue';
      if (typeof window.__VUE__ === 'object' && window.__VUE__ !== null) return 'Vue';
      if (typeof window.angular === 'object' && window.angular !== null) return 'Angular';
      if (typeof window.__svelte !== 'undefined') return 'Svelte';
      if (typeof window.preact !== 'undefined') return 'Preact';
      if (typeof window.Solid !== 'undefined' || typeof window.solid !== 'undefined') return 'Solid';
      if (typeof window.Ember !== 'undefined') return 'Ember';
      if (typeof window.Backbone !== 'undefined') return 'Backbone';
      if (typeof window.Alpine !== 'undefined') return 'Alpine';
      if (typeof window.htmx !== 'undefined' || typeof window.HTMX !== 'undefined') return 'HTMX';
      if (typeof window.Turbo !== 'undefined') return 'Turbo';
      if (typeof window.Stimulus !== 'undefined') return 'Stimulus';
      if (typeof window.ko !== 'undefined' && window.ko !== null) return 'Knockout';
      if (typeof window.Mithril !== 'undefined') return 'Mithril';
      if (typeof window.LitElement !== 'undefined' || (typeof window.lit !== 'undefined' && window.lit !== null)) return 'Lit';
      if (typeof window.Polymer !== 'undefined') return 'Polymer';
      if (typeof window.$ !== 'undefined' && typeof window.$.fn !== 'undefined' && typeof window.$.fn.jquery !== 'undefined') return 'jQuery';
      if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__ && typeof window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers === 'object') return 'React';
      return detectFrameworkFromDOM();
    } catch (e) {
      return null;
    }
  }

  function inferLibName(src) {
    if (!src || typeof src !== 'string') return null;
    var lower = src.toLowerCase();
    if (lower.indexOf('react-dom') !== -1 || lower.indexOf('/react.') !== -1 || (lower.indexOf('react') !== -1 && lower.indexOf('react-native') === -1 && lower.indexOf('preact') === -1)) return 'React';
    if (lower.indexOf('vue') !== -1 && lower.indexOf('nuxt') === -1) return 'Vue';
    if (lower.indexOf('angular') !== -1) return 'Angular';
    if (lower.indexOf('preact') !== -1) return 'Preact';
    if (lower.indexOf('solid-') !== -1 || (lower.indexOf('solid') !== -1 && lower.indexOf('solidjs') !== -1)) return 'Solid';
    if (lower.indexOf('svelte') !== -1) return 'Svelte';
    if (lower.indexOf('ember') !== -1) return 'Ember';
    if (lower.indexOf('backbone') !== -1) return 'Backbone';
    if (lower.indexOf('alpine') !== -1) return 'Alpine';
    if (lower.indexOf('next.') !== -1 || lower.indexOf('/next/') !== -1) return 'Next.js';
    if (lower.indexOf('nuxt') !== -1) return 'Nuxt';
    if (lower.indexOf('gatsby') !== -1) return 'Gatsby';
    if (lower.indexOf('remix') !== -1) return 'Remix';
    if (lower.indexOf('astro') !== -1) return 'Astro';
    if (lower.indexOf('qwik') !== -1) return 'Qwik';
    if (lower.indexOf('htmx') !== -1) return 'HTMX';
    if (lower.indexOf('turbo') !== -1 && lower.indexOf('hotwired') !== -1) return 'Turbo';
    if (lower.indexOf('stimulus') !== -1) return 'Stimulus';
    if (lower.indexOf('knockout') !== -1) return 'Knockout';
    if (lower.indexOf('mithril') !== -1) return 'Mithril';
    if (lower.indexOf('lit-element') !== -1 || lower.indexOf('@lit/') !== -1) return 'Lit';
    if (lower.indexOf('polymer') !== -1) return 'Polymer';
    if (lower.indexOf('marko') !== -1) return 'Marko';
    if (lower.indexOf('inferno') !== -1) return 'Inferno';
    if (lower.indexOf('riot') !== -1) return 'Riot.js';
    if (lower.indexOf('jquery') !== -1) return 'jQuery';
    if (lower.indexOf('redux') !== -1) return 'Redux';
    if (lower.indexOf('mobx') !== -1) return 'MobX';
    if (lower.indexOf('zustand') !== -1) return 'Zustand';
    if (lower.indexOf('jotai') !== -1) return 'Jotai';
    if (lower.indexOf('recoil') !== -1) return 'Recoil';
    if (lower.indexOf('tanstack') !== -1 && lower.indexOf('query') !== -1) return 'TanStack Query';
    if (lower.indexOf('react-query') !== -1) return 'TanStack Query';
    if (lower.indexOf('vue-router') !== -1) return 'Vue Router';
    if (lower.indexOf('react-router') !== -1) return 'React Router';
    if (lower.indexOf('three') !== -1 && (lower.indexOf('three.js') !== -1 || lower.indexOf('three.min') !== -1)) return 'Three.js';
    if (lower.indexOf('d3.') !== -1 || lower.indexOf('d3-min') !== -1) return 'D3.js';
    if (lower.indexOf('framer') !== -1 && lower.indexOf('motion') !== -1) return 'Framer Motion';
    if (lower.indexOf('lodash') !== -1) return 'Lodash';
    if (lower.indexOf('underscore') !== -1) return 'Underscore';
    if (lower.indexOf('axios') !== -1) return 'Axios';
    if (lower.indexOf('rxjs') !== -1) return 'RxJS';
    if (lower.indexOf('socket.io') !== -1) return 'Socket.io';
    if (lower.indexOf('moment') !== -1) return 'Moment.js';
    if (lower.indexOf('dayjs') !== -1) return 'dayjs';
    if (lower.indexOf('date-fns') !== -1) return 'date-fns';
    if (lower.indexOf('chart') !== -1 && lower.indexOf('chart.') !== -1) return 'Chart.js';
    if (lower.indexOf('gsap') !== -1) return 'GSAP';
    if (lower.indexOf('anime') !== -1 && lower.indexOf('anime.js') !== -1) return 'Anime.js';
    if (lower.indexOf('aos') !== -1) return 'AOS';
    if (lower.indexOf('swiper') !== -1) return 'Swiper';
    if (lower.indexOf('leaflet') !== -1) return 'Leaflet';
    if (lower.indexOf('mapbox') !== -1) return 'Mapbox';
    if (lower.indexOf('popper') !== -1) return 'Popper.js';
    if (lower.indexOf('vite') !== -1 && lower.indexOf('vite/') !== -1) return 'Vite';
    if (lower.indexOf('webpack') !== -1) return 'Webpack';
    if (lower.indexOf('parcel') !== -1) return 'Parcel';
    if (lower.indexOf('fontawesome') !== -1 || lower.indexOf('font-awesome') !== -1 || lower.indexOf('fontawesome.com') !== -1) return 'Font Awesome';
    if (lower.indexOf('lucide') !== -1) return 'Lucide Icons';
    if (lower.indexOf('heroicons') !== -1) return 'Heroicons';
    if (lower.indexOf('material-icons') !== -1 || lower.indexOf('materialicons') !== -1) return 'Material Icons';
    if (lower.indexOf('feather') !== -1 && lower.indexOf('feathericons') !== -1) return 'Feather Icons';
    if (lower.indexOf('google-analytics') !== -1 || lower.indexOf('googletagmanager') !== -1 || lower.indexOf('gtag') !== -1) return 'Google Analytics';
    if (lower.indexOf('gtm.js') !== -1 || lower.indexOf('googletagmanager.com') !== -1) return 'Google Tag Manager';
    if (lower.indexOf('hotjar') !== -1) return 'Hotjar';
    return null;
  }

  function getScripts() {
    try {
      var list = [];
      var scripts = document.scripts;
      for (var i = 0; i < scripts.length; i++) {
        var s = scripts[i];
        var src = s.src || '';
        list.push({ src: src, name: inferLibName(src) || undefined });
      }
      return list;
    } catch (e) {
      return [];
    }
  }

  function inferCSSFromHref(href) {
    if (!href || typeof href !== 'string') return null;
    var lower = href.toLowerCase();
    if (lower.indexOf('bootstrap') !== -1) return 'Bootstrap';
    if (lower.indexOf('tailwind') !== -1) return 'Tailwind CSS';
    if (lower.indexOf('unocss') !== -1) return 'UnoCSS';
    if (lower.indexOf('windicss') !== -1 || lower.indexOf('windi') !== -1) return 'Windi CSS';
    if (lower.indexOf('daisyui') !== -1) return 'DaisyUI';
    if (lower.indexOf('flowbite') !== -1) return 'Flowbite';
    if (lower.indexOf('bulma') !== -1) return 'Bulma';
    if (lower.indexOf('foundation') !== -1) return 'Foundation';
    if (lower.indexOf('materialize') !== -1) return 'Materialize';
    if (lower.indexOf('material-ui') !== -1 || (lower.indexOf('material') !== -1 && lower.indexOf('mui') !== -1)) return 'Material UI';
    if (lower.indexOf('chakra') !== -1) return 'Chakra UI';
    if (lower.indexOf('semantic') !== -1) return 'Semantic UI';
    if (lower.indexOf('uikit') !== -1) return 'UIKit';
    if (lower.indexOf('prime') !== -1) return 'PrimeFlex/PrimeUI';
    if (lower.indexOf('antd') !== -1 || lower.indexOf('ant-design') !== -1) return 'Ant Design';
    if (lower.indexOf('tachyons') !== -1) return 'Tachyons';
    if (lower.indexOf('pure') !== -1 && lower.indexOf('purecss') !== -1) return 'Pure.css';
    if (lower.indexOf('milligram') !== -1) return 'Milligram';
    if (lower.indexOf('spectre') !== -1) return 'Spectre.css';
    if (lower.indexOf('pico') !== -1 && lower.indexOf('picocss') !== -1) return 'Pico.css';
    if (lower.indexOf('open-props') !== -1) return 'Open Props';
    if (lower.indexOf('mvp.css') !== -1) return 'MVP.css';
    if (lower.indexOf('water.css') !== -1) return 'Water.css';
    if (lower.indexOf('simple.css') !== -1) return 'Simple.css';
    if (lower.indexOf('sakura') !== -1) return 'Sakura';
    if (lower.indexOf('98.css') !== -1) return '98.css';
    if (lower.indexOf('bootstrap-icons') !== -1) return 'Bootstrap Icons';
    return null;
  }

  function getStylesheets() {
    try {
      var list = [];
      var links = document.querySelectorAll('link[rel="stylesheet"]');
      for (var i = 0; i < links.length; i++) {
        var href = links[i].href || '';
        list.push({ href: href, name: inferCSSFromHref(href) || undefined });
      }
      return list;
    } catch (e) {
      return [];
    }
  }

  function detectCSSFrameworksFromDOM() {
    var found = {};
    try {
      var classes = [];
      var all = document.body ? document.body.getElementsByTagName('*') : [];
      for (var i = 0; i < all.length && classes.length < CLASS_SAMPLE_SIZE; i++) {
        var c = all[i].className;
        if (typeof c === 'string' && c.trim()) classes.push(c);
      }
      var classStr = classes.join(' ');
      if (/container|row|col-\d|btn|navbar|modal|card|form-control|dropdown|alert|badge|breadcrumb|carousel|collapse|jumbotron|list-group|nav-tabs|pagination|popover|progress|table-responsive/.test(classStr)) found['Bootstrap'] = true;
      if (/\b(flex|grid|block|inline|hidden|visible|p-\d|m-\d|px-|py-|mx-|my-|text-|bg-|border|rounded|shadow|ring|gap-|w-\d|h-\d|overflow-|opacity-|z-\d|items-|justify-|flex-|space-x-|space-y-|w-full|h-screen|min-h-|max-w-|duration-|transition-|hover:|focus:|active:)\b/.test(classStr)) found['Tailwind CSS'] = true;
      if (/\b(un-|uno-)/.test(classStr)) found['UnoCSS'] = true;
      if (/btn-primary|btn-secondary|card|alert|badge|modal|dropdown|navbar|drawer|menu|stats|hero|footer|divider|tooltip|collapse|card-body|mask/.test(classStr) && !found['Bootstrap']) found['DaisyUI'] = true;
      if (/section|container|box|button|hero|navbar|modal|card|level|menu|message|panel|tabs|breadcrumb|form|input|table|dropdown|notification/.test(classStr) && !found['Bootstrap']) found['Bulma'] = true;
      if (/mdl-|mdl-button|mdl-textfield|mdl-layout|mdl-card/.test(classStr)) found['Material Design Lite'] = true;
      if (/mui-|MuiBox|MuiButton|MuiTypography/.test(classStr)) found['Material UI'] = true;
      if (/chakra-|css-/.test(classStr) && classStr.indexOf('chakra') !== -1) found['Chakra UI'] = true;
      if (/ui\s|segment|menu|button|input|card|dimmer|dropdown|modal|popup|sidebar|tab|accordion|checkbox|form|label|loader|message|progress|rating|reveal|search|step|table/.test(classStr)) found['Semantic UI'] = true;
      if (/uk-|uk-container|uk-button|uk-grid|uk-card/.test(classStr)) found['UIKit'] = true;
      if (/sakura-|sakura/.test(classStr)) found['Sakura'] = true;
      return Object.keys(found);
    } catch (e) {
      return [];
    }
  }

  function getCSSFrameworks(stylesheets) {
    var set = {};
    for (var i = 0; i < stylesheets.length; i++) {
        var n = stylesheets[i].name;
        if (n) set[n] = true;
    }
    var fromDOM = detectCSSFrameworksFromDOM();
    for (var j = 0; j < fromDOM.length; j++) set[fromDOM[j]] = true;
    return Object.keys(set);
  }

  function getOtherTech() {
    var set = {};
    try {
      var body = document.body;
      var bodyClass = (body && body.className) ? body.className.toLowerCase() : '';
      if (bodyClass.indexOf('wp-') !== -1 || bodyClass.indexOf('admin-bar') !== -1) set['WordPress'] = true;
      if (bodyClass.indexOf('drupal') !== -1 || bodyClass.indexOf('path-') !== -1) set['Drupal'] = true;
      if (bodyClass.indexOf('com-content') !== -1 || bodyClass.indexOf('com_') !== -1) set['Joomla'] = true;
      var metas = document.querySelectorAll('meta[name="generator"]');
      for (var m = 0; m < metas.length; m++) {
        var c = (metas[m].content || '').toLowerCase();
        if (c.indexOf('wordpress') !== -1) set['WordPress'] = true;
        if (c.indexOf('drupal') !== -1) set['Drupal'] = true;
        if (c.indexOf('joomla') !== -1) set['Joomla'] = true;
      }
      var links = document.querySelectorAll('link[rel="stylesheet"]');
      for (var L = 0; L < links.length; L++) {
        var h = (links[L].href || '').toLowerCase();
        if (h.indexOf('fonts.googleapis.com') !== -1 || h.indexOf('fonts.gstatic.com') !== -1) set['Google Fonts'] = true;
      }
      return Object.keys(set);
    } catch (e) {
      return [];
    }
  }

  function getComponentName(type) {
    if (type == null) return 'Unknown';
    if (typeof type === 'string') return type;
    if (typeof type === 'function') return type.displayName || type.name || 'Component';
    return 'Unknown';
  }

  function findReactRoot() {
    try {
      var all = document.body.getElementsByTagName('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        var keys = Object.keys(el);
        for (var j = 0; j < keys.length; j++) {
          var k = keys[j];
          if (k.indexOf('__reactFiber') === 0 || k.indexOf('__reactInternalInstance') === 0) {
            return el[k];
          }
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function walkFiber(fiber, depth, nodeCount, startTime, out) {
    if (depth > MAX_DEPTH || nodeCount.count >= MAX_NODES) {
      out.partial = true;
      return;
    }
    if (Date.now() - startTime > TIMEOUT_MS) {
      out.partial = true;
      return;
    }
    if (!fiber || typeof fiber !== 'object') return;

    try {
      var type = fiber.type;
      if (type && (typeof type === 'function' || typeof type === 'string')) {
        var name = getComponentName(type);
        if (typeof type === 'function' || (typeof type === 'string' && name !== 'div' && name !== 'span' && name !== 'section' && name !== 'main' && name !== 'header' && name !== 'footer' && name !== 'p' && name !== 'a' && name !== 'button' && name !== 'input' && name !== 'label' && name !== 'ul' && name !== 'li')) {
          nodeCount.count++;
          var node = { name: name, children: [] };
          out.nodes.push(node);

          var child = fiber.child;
          while (child && nodeCount.count < MAX_NODES && Date.now() - startTime <= TIMEOUT_MS) {
            var childList = [];
            walkFiber(child, depth + 1, nodeCount, startTime, { nodes: childList, partial: out });
            for (var ci = 0; ci < childList.length; ci++) node.children.push(childList[ci]);
            if (out.partial) break;
            child = child.sibling;
          }
        }
      }

      if (!out.partial && fiber.child && nodeCount.count < MAX_NODES) {
        var c = fiber.child;
        while (c) {
          walkFiber(c, depth + 1, nodeCount, startTime, out);
          if (out.partial) break;
          c = c.sibling;
        }
      }
    } catch (err) {
      out.partial = true;
    }
  }

  function getReactComponents(startTime) {
    try {
      var root = findReactRoot();
      if (!root) return null;
      var nodeCount = { count: 0 };
      var out = { nodes: [], partial: false };
      walkFiber(root, 0, nodeCount, startTime, out);
      return out.nodes.length ? { type: 'React', tree: out.nodes, partial: out.partial } : null;
    } catch (e) {
      return null;
    }
  }

  function findVueRoot() {
    try {
      var all = document.body.getElementsByTagName('*');
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.__vue__) return el.__vue__;
        if (el.__vueParentComponent) return el.__vueParentComponent;
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function getVueComponentName(inst) {
    try {
      if (inst.type && inst.type.__name) return inst.type.__name;
      if (inst.type && inst.type.name) return inst.type.name;
      if (inst.$options && inst.$options.name) return inst.$options.name;
      if (inst.$options && inst.$options._componentTag) return inst.$options._componentTag;
      return 'Component';
    } catch (e) {
      return 'Component';
    }
  }

  function walkVue(inst, depth, nodeCount, startTime, out) {
    if (depth > MAX_DEPTH || nodeCount.count >= MAX_NODES) {
      out.partial = true;
      return;
    }
    if (Date.now() - startTime > TIMEOUT_MS) {
      out.partial = true;
      return;
    }
    if (!inst) return;
    try {
      nodeCount.count++;
      var name = getVueComponentName(inst);
      var node = { name: name, children: [] };
      out.nodes.push(node);

      var subs = inst.$children || (inst.subTree && inst.subTree.component && [inst.subTree.component]) || [];
      if (inst.slots && typeof inst.slots === 'object') {
        var slotKeys = Object.keys(inst.slots);
        for (var s = 0; s < slotKeys.length && nodeCount.count < MAX_NODES; s++) {
          var slot = inst.slots[slotKeys[s]];
          if (slot && slot.length) for (var t = 0; t < slot.length; t++) {
            var v = slot[t].component;
            if (v) subs.push(v);
          }
        }
      }
      for (var i = 0; i < subs.length && nodeCount.count < MAX_NODES && !out.partial; i++) {
        var childList = [];
        walkVue(subs[i], depth + 1, nodeCount, startTime, { nodes: childList, partial: out });
        node.children.push({ name: getVueComponentName(subs[i]), children: childList });
      }
    } catch (e) {
      out.partial = true;
    }
  }

  function getVueComponents(startTime) {
    try {
      var root = findVueRoot();
      if (!root) return null;
      var nodeCount = { count: 0 };
      var out = { nodes: [], partial: false };
      walkVue(root, 0, nodeCount, startTime, out);
      return out.nodes.length ? { type: 'Vue', tree: out.nodes } : null;
    } catch (e) {
      return null;
    }
  }

  function getComponents(framework, startTime) {
    try {
      if (framework === 'React') return getReactComponents(startTime);
      if (framework === 'Vue') return getVueComponents(startTime);
      return null;
    } catch (e) {
      return null;
    }
  }

  var startTime = Date.now();
  var framework = detectFramework();
  var scripts = getScripts();
  var primaryCandidates = ['React', 'Vue', 'Angular', 'Svelte', 'Preact', 'Solid', 'Ember', 'HTMX', 'Turbo', 'Stimulus', 'Knockout', 'Next.js', 'Nuxt', 'Gatsby', 'Remix', 'Astro', 'Qwik', 'Alpine', 'Lit', 'jQuery'];
  if (!framework && scripts.length > 0) {
    for (var si = 0; si < scripts.length; si++) {
      var lib = scripts[si].name;
      for (var pc = 0; pc < primaryCandidates.length; pc++) {
        if (lib === primaryCandidates[pc]) { framework = lib; break; }
      }
      if (framework) break;
    }
  }
  var stylesheets = getStylesheets();
  var cssFrameworks = getCSSFrameworks(stylesheets);
  var tech = getOtherTech();
  var frameworksSet = {};
  if (framework) frameworksSet[framework] = true;
  for (var s = 0; s < scripts.length; s++) {
    var name = scripts[s].name;
    if (name) frameworksSet[name] = true;
  }
  var frameworks = Object.keys(frameworksSet);
  var components = getComponents(framework, startTime);
  var partial = (Date.now() - startTime > TIMEOUT_MS) || (components && components.partial);
  if (components && components.partial) delete components.partial;

  return {
    framework: framework,
    frameworks: frameworks,
    scripts: scripts,
    stylesheets: stylesheets,
    cssFrameworks: cssFrameworks,
    tech: tech,
    components: components || null,
    partial: !!partial
  };
})();
