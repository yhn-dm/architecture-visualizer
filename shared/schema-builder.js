(function (global) {
  'use strict';

  function normalizeSchema(raw) {
    if (raw == null || typeof raw !== 'object') {
      return {
        framework: null,
        frameworks: [],
        scripts: [],
        stylesheets: [],
        cssFrameworks: [],
        tech: [],
        components: null,
        partial: false
      };
    }
    return {
      framework: raw.framework ?? null,
      frameworks: Array.isArray(raw.frameworks) ? raw.frameworks : [],
      scripts: Array.isArray(raw.scripts) ? raw.scripts : [],
      stylesheets: Array.isArray(raw.stylesheets) ? raw.stylesheets : [],
      cssFrameworks: Array.isArray(raw.cssFrameworks) ? raw.cssFrameworks : [],
      tech: Array.isArray(raw.tech) ? raw.tech : [],
      components: raw.components != null ? raw.components : null,
      partial: Boolean(raw.partial)
    };
  }

  function formatForDisplay(schema) {
    const norm = normalizeSchema(schema);
    const frameworkLabel = norm.framework != null ? String(norm.framework) : (norm.frameworks.length > 0 ? norm.frameworks.join(', ') : 'Not detected');
    return {
      frameworkLabel: frameworkLabel,
      frameworksList: norm.frameworks,
      scriptsList: norm.scripts.map((s) => {
        if (typeof s === 'string') return { src: s, name: null };
        return { src: s.src ?? '', name: s.name ?? null };
      }),
      stylesheetsList: norm.stylesheets.map((s) => {
        if (typeof s === 'string') return { href: s, name: null };
        return { href: s.href ?? '', name: s.name ?? null };
      }),
      cssFrameworksList: norm.cssFrameworks,
      techList: norm.tech,
      componentsTree: norm.components,
      isPartial: norm.partial
    };
  }

  global.normalizeSchema = normalizeSchema;
  global.formatForDisplay = formatForDisplay;
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : this);
