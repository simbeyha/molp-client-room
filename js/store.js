/* MOLP CLIENT ROOM — localStorage persistence (mcr_* namespace) */
(function () {
  'use strict';
  const MCR = window.MCR;
  const U = MCR.U;

  const K_META = 'mcr_meta';
  const K_INDEX = 'mcr_projects';
  const K_PROJ = 'mcr_p_';
  const K_BUS = 'mcr_bus';

  const Store = {
    meta: null,
    index: [],
    cache: {},
    _pending: {},
    _saveTimer: null,
    listeners: new Set(),
    K: { META: K_META, INDEX: K_INDEX, PROJ: K_PROJ, BUS: K_BUS },

    _read(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (raw == null) return fallback;
        return JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    _write(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch (e) { U.toast('저장 공간이 부족해 저장하지 못했습니다.'); return false; }
    },

    load() {
      this.meta = this._read(K_META, null);
      this.index = this._read(K_INDEX, null);
      if (!this.meta || !Array.isArray(this.index) || this.index.length === 0) {
        this.seed();
      }
      if (!this.meta.activeProjectId || !this.index.some(function (e) { return e.id === this.meta.activeProjectId; }, this)) {
        this.meta.activeProjectId = this.index[0].id;
      }
      if (!this.meta.activeSection) this.meta.activeSection = 'inbox';
      if (!this.meta.activeMode) this.meta.activeMode = 'work';
      return this;
    },

    seed() {
      const projects = MCR.SEED_PROJECTS.map(function (p) { return JSON.parse(JSON.stringify(p)); });
      this.index = [];
      const meta = Object.assign({}, MCR.SEED_META);
      projects.forEach(function (p) {
        localStorage.setItem(K_PROJ + p.id, JSON.stringify(p));
        this.index.push(this._entry(p));
      }, this);
      this.meta = meta;
      this._write(K_INDEX, this.index);
      this._write(K_META, this.meta);
      this.cache = {};
      projects.forEach(function (p) { this.cache[p.id] = p; }, this);
    },

    _entry(p) {
      return {
        id: p.id, no: p.no, name: p.name, industry: p.industry, status: p.status, archived: !!p.archived,
        fictional: p.fictional !== false, color: p.brandColor, tagline: p.tagline || '', updatedAt: p.updatedAt || ''
      };
    },

    list() { return this.index.slice(); },
    activeId() {
      const want = this.meta && this.meta.activeProjectId;
      if (want) {
        const hit = this.index.find(function (e) { return e.id === want; });
        if (hit) return hit.id;
      }
      return this.index.length ? this.index[0].id : null;
    },
    getIndexEntry(id) { return this.index.find(function (e) { return e.id === id; }) || null; },

    getProject(id) {
      if (!id) return null;
      if (this.cache[id]) return this.cache[id];
      const p = this._read(K_PROJ + id, null);
      if (p) this.cache[id] = p;
      return p;
    },
    active() { return this.getProject(this.activeId()); },

    setMeta(patch, opts) {
      Object.assign(this.meta, patch);
      if (!opts || !opts.skipSave) this._write(K_META, this.meta);
    },
    setActive(id) {
      if (!this.getIndexEntry(id)) return;
      this.setMeta({ activeProjectId: id });
      this._emit('active');
    },
    setSection(sec) {
      this.setMeta({ activeSection: sec });
    },

    saveProject(project, opts) {
      if (!project || !project.id) return;
      project.updatedAt = U.nowStamp();
      this.cache[project.id] = project;
      const entry = this._entry(project);
      const i = this.index.findIndex(function (e) { return e.id === project.id; });
      if (i >= 0) this.index[i] = entry; else this.index.push(entry);
      this._pending[project.id] = project;
      this._emit('saving');
      if (opts && opts.immediate) {
        this.flush();
      } else {
        const self = this;
        clearTimeout(this._saveTimer);
        this._saveTimer = setTimeout(function () { self.flush(); }, 320);
      }
    },

    saveMetaSoon() {
      const self = this;
      clearTimeout(this._metaTimer);
      this._metaTimer = setTimeout(function () {
        self._write(K_META, self.meta);
        self._write(K_INDEX, self.index);
      }, 200);
    },

    flush() {
      clearTimeout(this._saveTimer);
      const ids = Object.keys(this._pending);
      let ok = true;
      ids.forEach(function (id) {
        if (!localStorage.getItem(K_PROJ + id) && !this.cache[id]) return;
        const p = this._pending[id];
        if (!p) return;
        // do not persist deleted projects
        if (!this.index.some(function (e) { return e.id === id; })) return;
        if (!this._write(K_PROJ + p.id, p)) ok = false;
      }, this);
      this._pending = {};
      this.meta.savedAt = U.nowStamp();
      this._write(K_INDEX, this.index);
      this._write(K_META, this.meta);
      this._emit(ok ? 'saved' : 'error');
    },

    /* Structural operations — write through immediately */
    nextNumber() {
      let max = 0;
      this.index.forEach(function (e) {
        const m = /(\d+)\s*$/.exec(e.no || '');
        if (m) max = Math.max(max, parseInt(m[1], 10));
      });
      return 'CLIENT ' + String(max + 1).padStart(3, '0');
    },

    createProject(fields) {
      const no = fields && fields.no ? fields.no : this.nextNumber();
      const p = MCR.buildBlankProject(fields || {}, no);
      this.cache[p.id] = p;
      this.index.push(this._entry(p));
      this.meta.activeProjectId = p.id;
      this.meta.activeSection = 'inbox';
      this._write(K_PROJ + p.id, p);
      this._write(K_INDEX, this.index);
      this._write(K_META, this.meta);
      this._emit('change');
      return p;
    },

    duplicateProject(id) {
      const src = this.getProject(id);
      if (!src) return null;
      const copy = JSON.parse(JSON.stringify(src));
      copy.id = U.uid('p');
      copy.no = this.nextNumber();
      copy.name = src.name + ' COPY';
      copy.archived = false;
      copy.createdAt = U.nowStamp();
      copy.updatedAt = U.nowStamp();
      (copy.cues || []).forEach(function (c) { c.id = U.uid('cue'); });
      (copy.production || []).forEach(function (d) { d.id = U.uid('pd'); });
      (copy.messages || []).forEach(function (m) { m.id = U.uid('msg'); });
      (copy.research || []).forEach(function (r) { r.id = U.uid('rs'); });
      if (copy.proposal && copy.proposal.versions) {
        copy.proposal.versions.forEach(function (v) { v.id = U.uid('ver'); });
      }
      this.cache[copy.id] = copy;
      this.index.push(this._entry(copy));
      this.meta.activeProjectId = copy.id;
      this._write(K_PROJ + copy.id, copy);
      this._write(K_INDEX, this.index);
      this._write(K_META, this.meta);
      this._emit('change');
      return copy;
    },

    deleteProject(id) {
      const i = this.index.findIndex(function (e) { return e.id === id; });
      if (i < 0) return;
      this.index.splice(i, 1);
      delete this.cache[id];
      delete this._pending[id];
      try { localStorage.removeItem(K_PROJ + id); } catch (e) { /* ignore */ }
      if (this.meta.activeProjectId === id) {
        this.meta.activeProjectId = this.index.length ? this.index[0].id : null;
        this.meta.activeSection = 'inbox';
      }
      this._write(K_INDEX, this.index);
      this._write(K_META, this.meta);
      this._emit('change');
    },

    setArchived(id, archived) {
      const p = this.getProject(id);
      if (!p) return;
      p.archived = !!archived;
      this.saveProject(p, { immediate: true });
      this._emit('change');
    },

    /* Backup / restore */
    exportAll() {
      const data = {};
      const self = this;
      this.index.forEach(function (e) {
        const p = self.getProject(e.id);
        if (p) data[e.id] = p;
      });
      return {
        app: 'molp-client-room', version: 1, kind: 'workspace', exportedAt: new Date().toISOString(),
        meta: JSON.parse(JSON.stringify(this.meta)), projects: JSON.parse(JSON.stringify(this.index)), data: data
      };
    },
    exportProject(id) {
      const p = this.getProject(id);
      return {
        app: 'molp-client-room', version: 1, kind: 'project', exportedAt: new Date().toISOString(),
        project: JSON.parse(JSON.stringify(p))
      };
    },

    /* Import: replaces workspace (kind=workspace) or adds a project */
    importPayload(payload) {
      if (!payload || payload.app !== 'molp-client-room') throw new Error('MOLP CLIENT ROOM 백업 파일이 아닙니다.');
      if (payload.kind === 'workspace' || (payload.data && payload.projects)) {
        const ids = Object.keys(payload.data || {});
        // remove old project keys
        Object.keys(localStorage).forEach(function (k) {
          if (k.indexOf(K_PROJ) === 0) localStorage.removeItem(k);
        });
        this.cache = {};
        this._pending = {};
        this.index = [];
        ids.forEach(function (id) {
          const p = payload.data[id];
          if (!p || !p.id) return;
          localStorage.setItem(K_PROJ + p.id, JSON.stringify(p));
          this.cache[p.id] = p;
          this.index.push(this._entry(p));
        }, this);
        this.meta = Object.assign({ version: 1, activeSection: 'inbox', activeMode: 'work' }, payload.meta || {});
        if (!this.meta.activeProjectId || !this.index.some(function (e) { return e.id === this.meta.activeProjectId; }, this)) {
          this.meta.activeProjectId = this.index.length ? this.index[0].id : null;
        }
        this._write(K_INDEX, this.index);
        this._write(K_META, this.meta);
        this._emit('change');
        return { mode: 'workspace', count: this.index.length };
      }
      if (payload.kind === 'project' && payload.project) {
        const p = JSON.parse(JSON.stringify(payload.project));
        if (this.index.some(function (e) { return e.id === p.id; })) {
          p.id = U.uid('p');
          p.no = this.nextNumber();
          p.name = p.name + ' (복원)';
        }
        if (!p.stage) p.stage = { ratio: '16:9', watermark: true, muted: false };
        this.cache[p.id] = p;
        this.index.push(this._entry(p));
        this.meta.activeProjectId = p.id;
        this._write(K_PROJ + p.id, p);
        this._write(K_INDEX, this.index);
        this._write(K_META, this.meta);
        this._emit('change');
        return { mode: 'project', id: p.id };
      }
      throw new Error('백업 파일 형식을 읽을 수 없습니다.');
    },

    /* Events for autosave indicator */
    on(fn) { this.listeners.add(fn); },
    _emit(type) {
      this.listeners.forEach(function (fn) { try { fn(type); } catch (e) { /* ignore */ } });
    }
  };

  MCR.Store = Store;
})();
