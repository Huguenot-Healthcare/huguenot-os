/* Huguenot OS · Docs: SOPs, templates, contracts and files in folders.
   Collection: docs { title, folder, kind:'page'|'link'|'file', body, url, fileName, fileType, size, path|dataUrl, tags, owner }
   Files: Supabase Storage bucket "files" when connected; otherwise kept in this browser (2 MB limit).
   Edit and delete (13 Dec 2026): the owner, whoever added it, or an admin edits details, replaces a file or deletes
   (with a confirm dialog); the owner is notified by the store. Stored files go once no doc points at them
   (supabase/migrations/2026-12-13-doc-files.sql). QA: node qa/docs-shots.js /tmp/docs-shots */
(function () {
  'use strict';
  const FOLDERS = [['sop', 'SOP library'], ['templates', 'Templates'], ['brand', 'Brand'], ['contracts', 'Contracts & price agreements'], ['compliance', 'Compliance (KPIS, NIMS)'], ['finance', 'Finance & month-end'], ['marketing', 'Marketing (Equity Partners)'], ['hr', 'People & onboarding'], ['other', 'Other']];
  const fname = (f) => (FOLDERS.find((x) => x[0] === f) || ['', 'Other'])[1];
  const size = (n) => (!n ? '' : n < 1024 ? n + ' B' : n < 1048576 ? Math.round(n / 1024) + ' KB' : (n / 1048576).toFixed(1) + ' MB');
  function css() {
    if (document.getElementById('doc-css')) return;
    const s = document.createElement('style'); s.id = 'doc-css';
    s.textContent = `
.docs{display:grid;grid-template-columns:250px minmax(0,1fr);gap:16px;align-items:start}
.folders{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:6px}
.folders button{display:flex;width:100%;text-align:left;border:0;background:none;padding:8px 10px;border-radius:6px;cursor:pointer;gap:8px;align-items:center;min-height:38px}
.folders button:hover{background:var(--panel2)}
.folders button.on{background:var(--accent-soft);color:var(--accent);font-weight:600}
.folders .n{margin-left:auto;font-size:12px;color:var(--muted)}
.doc-page{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:clamp(18px,3vw,36px);max-width:860px}
.doc-page .body{font-size:16px;line-height:1.65}
.doc-page textarea{min-height:420px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px}
.docs .tbl td svg{flex:none}
.doc-acts{display:flex;gap:2px;justify-content:flex-end;white-space:nowrap}
.doc-acts .btn{min-width:36px;min-height:36px;padding:6px}
.doc-acts .btn.danger:hover{background:color-mix(in srgb,var(--bad) 10%,transparent);color:var(--bad)}
.btn.doc-del{background:var(--bad);border-color:var(--bad);color:#fff}
.btn.doc-del:hover{filter:brightness(.94)}
.doc-cur{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--panel2);font-size:14px;min-width:0}
.doc-cur span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.doc-warn{margin:0;font-size:15px;line-height:1.55}
.doc-warn + .doc-warn{margin-top:8px}
@media(max-width:700px){.docs .scroll>table.tbl{min-width:0}.docs .tbl .c-folder,.docs .tbl .c-upd{display:none}.docs .tbl td,.docs .tbl th{padding-left:10px;padding-right:8px}.doc-acts .btn{min-width:40px;min-height:40px}}
@media(max-width:800px){.docs{grid-template-columns:minmax(0,1fr)}.folders{display:flex;overflow-x:auto}.folders button{width:auto;white-space:nowrap;flex:none}.folders button *{white-space:nowrap}}
`;
    document.head.appendChild(s);
  }

  async function openFile(ctx, d) {
    const sb = window.HHOS.supabase;
    if (d.dataUrl) { const a = document.createElement('a'); a.href = d.dataUrl; a.download = d.fileName || d.title; document.body.appendChild(a); a.click(); a.remove(); return; }
    if (d.path && sb) { const { data, error } = await sb.storage.from('files').createSignedUrl(d.path, 300); if (error) return ctx.ui.toast(error.message, 'bad'); window.open(data.signedUrl, '_blank', 'noopener'); return; }
    ctx.ui.toast('File is not available in this browser', 'bad');
  }
  async function storeFile(ctx, file) {
    const sb = window.HHOS.supabase;
    if (sb) {
      // Storage keys allow ASCII only, so a Korean file name would fail; the real name is kept on the doc row.
      const ext = (/\.([a-z0-9]{1,5})$/i.exec(file.name) || [])[1];
      const path = ctx.ui.uid() + '/' + (file.name.replace(/[^\w.\-]+/g, '_').replace(/^[_.]+/, '').slice(-80) || 'file' + (ext ? '.' + ext : ''));
      const { error } = await sb.storage.from('files').upload(path, file);
      if (error) throw error;
      return { path };
    }
    if (file.size > 2 * 1048576) throw new Error('Demo mode keeps files in this browser and allows 2 MB. Connect Supabase for bigger files.');
    const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    return { dataUrl };
  }

  const KIND_WORD = { page: ['page', '페이지를'], link: ['link', '링크를'], file: ['file', '파일을'] };
  /** Remove a stored file once no doc points at it. The server allows that for anyone who may edit docs
      (supabase/migrations/2026-12-13-doc-files.sql); waiting a moment lets the row change reach it first. */
  function dropStored(path) {
    const sb = window.HHOS.supabase;
    if (!path || !sb || (ctxStore && ctxStore.practice && ctxStore.practice.on)) return;
    setTimeout(() => { if (!ctxStore.list('docs').some((x) => x.path === path)) sb.storage.from('files').remove([path]); }, 2500);
  }
  let ctxStore = null;

  /** Ask before deleting, in a dialog that says what goes and who hears about it. */
  function confirmDelete(ctx, d, after) {
    const { ui, store } = ctx; const tr = ui.tr; const w = KIND_WORD[d.kind] || KIND_WORD.page;
    const owner = d.owner && d.owner !== ctx.me ? ui.personName(d.owner, true) : '';
    ui.modal({
      title: tr('Delete this ' + w[0] + '?', '이 ' + w[1] + ' 삭제할까요?'),
      body: `<p class="doc-warn">${ui.esc(tr('“' + d.title + '” will be deleted for everyone' + (d.kind === 'file' ? ', including the stored file' : '') + '. This cannot be undone.', '“' + d.title + '”이(가) 모두에게서 삭제됩니다' + (d.kind === 'file' ? ' (저장된 파일 포함)' : '') + '. 되돌릴 수 없습니다.'))}</p>${owner ? `<p class="doc-warn muted">${ui.esc(tr(owner + ' owns it and will get a notification.', owner + '님의 항목이므로 알림이 갑니다.'))}</p>` : ''}`,
      saveLabel: tr('Delete', '삭제'),
      onOpen(f) { const b = f.querySelector('[type=submit]'); b.className = 'btn doc-del'; b.focus(); },
      onSave() {
        store.remove('docs', d.id);
        if (store.get('docs', d.id)) return; // refused: the store already said why
        if (d.kind === 'file') dropStored(d.path);
        ui.toast(tr('Deleted', '삭제했습니다'));
        after && after();
      },
    });
  }

  /** Edit a doc's name and details; a link's address; a file's name or the file itself. Page text is edited on the page. */
  function editModal(ctx, d, after) {
    const { ui, store } = ctx; const e = ui.esc; const tr = ui.tr;
    if (!ui.canEdit(d, 'docs')) { ui.toast(tr('This belongs to ' + ui.ownerText(d) + '. Only they or an admin can change it.', '이 항목은 ' + ui.ownerText(d) + '의 것입니다. 본인이나 관리자만 바꿀 수 있습니다.'), 'bad'); return; }
    const title = d.kind === 'file' ? 'Edit file' : d.kind === 'link' ? 'Edit link' : 'Page details';
    ui.modal({
      title,
      body: `<div class="form">
        <div class="field full"><label>Title</label><input name="title" required value="${e(d.title || '')}"></div>
        ${d.kind === 'link' ? `<div class="field full"><label>URL (Google Drive, Notion, Dropbox…)</label><input type="url" name="url" required value="${e(d.url || '')}" placeholder="https://"></div>` : ''}
        ${d.kind === 'file' ? `<div class="field full"><label>Current file</label><div class="doc-cur">${ui.icon('file', 16)}<span>${e(d.fileName || d.title)}</span><span class="muted small">${e(size(d.size))}</span></div></div>
        <div class="field full"><label>Replace file</label><input type="file" name="_file"><div class="small muted" style="margin-top:4px">Optional. The old file is deleted once the new one is saved.</div></div>` : ''}
        <div class="field"><label>Folder</label><select name="folder">${FOLDERS.map(([v, l]) => `<option value="${v}"${v === d.folder ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label>Owner</label><select name="owner">${ui.personOptions(d.owner)}</select></div>
        <div class="field full"><label>Tags</label><input name="tags" value="${e(d.tags || '')}" placeholder="comma separated"></div>
      </div>`,
      footer: '<button type="button" class="btn danger" data-deldoc>' + ui.icon('trash', 16) + ' Delete</button>',
      onOpen(f, close) { f.querySelector('[data-deldoc]').onclick = () => { close(); confirmDelete(ctx, d, after && (() => after(null))); }; },
      onSave(f) {
        const v = ui.formData(f); delete v._file;
        if (d.kind === 'link' && !ui.safeUrl(v.url)) { ui.toast('Links must start with https://', 'bad'); return false; }
        const file = d.kind === 'file' && f.querySelector('[name=_file]').files[0];
        if (!file) { store.put('docs', Object.assign({ id: d.id }, v)); const saved = store.get('docs', d.id); if (saved && saved.title === v.title) ui.toast(tr('Saved', '저장했습니다')); after && after(saved); return; }
        const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Uploading…';
        storeFile(ctx, file).then((loc) => {
          // A title that was just the old file name follows the new file.
          const t = !v.title || v.title === d.fileName ? file.name : v.title;
          store.put('docs', Object.assign({ id: d.id }, v, { path: loc.path || null, dataUrl: loc.dataUrl || null, title: t, fileName: file.name, fileType: file.type, size: file.size }));
          const cur = store.get('docs', d.id);
          if (!cur || cur.fileName !== file.name) { if (loc.path) window.HHOS.supabase.storage.from('files').remove([loc.path]); btn.disabled = false; btn.textContent = 'Save'; return; }
          if (d.path && d.path !== loc.path) dropStored(d.path);
          f.closest('.overlay').remove(); ui.toast(tr('File replaced', '파일을 바꿨습니다')); after && after(cur);
        }).catch((err) => { ui.toast(err.message || String(err), 'bad'); btn.disabled = false; btn.textContent = 'Save'; });
        return false;
      },
    });
  }

  function newModal(ctx, folder, kind, after) {
    const { ui, store } = ctx; const e = ui.esc;
    ui.modal({
      title: kind === 'file' ? 'Upload file' : kind === 'link' ? 'Add link' : 'New page',
      body: `<div class="form">
        ${kind === 'file' ? '<div class="field full"><label>File</label><input type="file" name="_file" required></div>' : ''}
        <div class="field full"><label>Title</label><input name="title" ${kind === 'file' ? '' : 'required'} placeholder="${kind === 'file' ? 'Defaults to the file name' : ''}"></div>
        ${kind === 'link' ? '<div class="field full"><label>URL (Google Drive, Notion, Dropbox…)</label><input type="url" name="url" required placeholder="https://"></div>' : ''}
        <div class="field"><label>Folder</label><select name="folder">${FOLDERS.map(([v, l]) => `<option value="${v}"${v === folder ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="field"><label>Owner</label><select name="owner">${ui.personOptions(ctx.me)}</select></div>
        <div class="field full"><label>Tags</label><input name="tags" placeholder="comma separated"></div>
      </div>`,
      saveLabel: kind === 'file' ? 'Upload' : 'Create',
      onSave(f) {
        const d = ui.formData(f); delete d._file;
        if (kind === 'link' && !ui.safeUrl(d.url)) { ui.toast('Links must start with https://', 'bad'); return false; }
        if (kind !== 'file') { const doc = store.put('docs', Object.assign(d, { kind, body: kind === 'page' ? '# ' + d.title + '\n\n' : '' })); after && after(doc); return; }
        const file = f.querySelector('[name=_file]').files[0]; if (!file) return false;
        const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = 'Uploading…';
        storeFile(ctx, file).then((loc) => {
          const doc = store.put('docs', Object.assign(d, loc, { kind: 'file', title: d.title || file.name, fileName: file.name, fileType: file.type, size: file.size }));
          f.closest('.overlay').remove(); ui.toast('Uploaded'); after && after(doc);
        }).catch((err) => { ui.toast(err.message || String(err), 'bad'); btn.disabled = false; btn.textContent = 'Upload'; });
        return false;
      },
    });
  }

  HHOS.register({
    id: 'docs', label: 'Docs & files', group: 'Resources', order: 20, icon: 'folder',
    mount(el, ctx) {
      css();
      const { ui, store } = ctx; const e = ui.esc;
      ctxStore = store;
      const state = { folder: '', q: '', open: ctx.params.id || null, edit: false };
      const can = (d) => ui.canEdit(d, 'docs');
      const draw = () => {
        if (state.open) return page();
        let ds = store.list('docs').slice().sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
        const counts = {}; ds.forEach((d) => (counts[d.folder] = (counts[d.folder] || 0) + 1));
        if (state.folder) ds = ds.filter((d) => d.folder === state.folder);
        if (state.q) ds = ds.filter((d) => [d.title, d.body, d.tags, d.fileName].join(' ').toLowerCase().includes(state.q.toLowerCase()));
        const kindIcon = (d) => ui.icon(d.kind === 'link' ? 'link' : d.kind === 'file' ? 'file' : 'notes', 16);
        el.innerHTML = `<div class="page-head"><div><h1>Docs & files</h1></div>
          <button class="btn" data-new="link">${ui.icon('link', 16)} Link</button><button class="btn" data-new="file">${ui.icon('file', 16)} Upload</button><button class="btn primary" data-new="page">${ui.icon('plus', 16)} Page</button></div>
          <div class="docs"><div class="folders"><button data-f="" class="${!state.folder ? 'on' : ''}">All<span class="n">${store.list('docs').length}</span></button>${FOLDERS.map(([v, l]) => `<button data-f="${v}" class="${state.folder === v ? 'on' : ''}">${l}<span class="n">${counts[v] || ''}</span></button>`).join('')}</div>
          <div class="stack" style="gap:10px"><input type="text" id="dq" placeholder="Search titles and page text" value="${e(state.q)}">
          ${ds.length ? `<div class="card scroll" style="padding:0"><table class="tbl"><thead><tr><th>Name</th><th class="c-folder">Folder</th><th class="c-own">Owner</th><th class="c-upd">Updated</th><th aria-label="Actions"></th></tr></thead><tbody>${ds.map((d) => `<tr class="click" data-open="${e(d.id)}"><td><span class="row" style="flex-wrap:nowrap">${kindIcon(d)}<span>${e(d.title)}${d.kind === 'file' ? ` <span class="muted small">${e(size(d.size))}</span>` : ''}${d.tags ? `<br><span class="small muted">${e(d.tags)}</span>` : ''}</span></span></td><td class="small c-folder">${e(fname(d.folder))}</td><td class="c-own">${ui.avatar(d.owner)}</td><td class="small muted c-upd" style="white-space:nowrap">${e(ui.timeAgo(d.updatedAt))}</td><td style="width:1%">${can(d) ? `<div class="doc-acts">` + `<button type="button" class="btn ghost icon" data-edit="${e(d.id)}" title="Edit" aria-label="Edit">${ui.icon('edit', 16)}</button><button type="button" class="btn ghost icon danger" data-del="${e(d.id)}" title="Delete" aria-label="Delete">${ui.icon('trash', 16)}</button></div>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nothing here yet.</div>'}
          </div></div>`;
        el.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { state.folder = b.dataset.f; draw(); }));
        el.querySelectorAll('[data-new]').forEach((b) => (b.onclick = () => newModal(ctx, state.folder || 'sop', b.dataset.new, (d) => { if (d.kind === 'page') { state.open = d.id; state.edit = true; draw(); } })));
        el.querySelectorAll('[data-open]').forEach((r) => (r.onclick = () => {
          const d = store.get('docs', r.dataset.open);
          if (d.kind === 'link') { const u = ui.safeUrl(d.url); if (u) window.open(u, '_blank', 'noopener'); return; }
          if (d.kind === 'file') return openFile(ctx, d);
          state.open = d.id; state.edit = false; history.replaceState(null, '', '#docs/' + d.id); draw();
        }));
        el.querySelectorAll('[data-edit]').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); const d = store.get('docs', b.dataset.edit); if (d) editModal(ctx, d); }));
        el.querySelectorAll('[data-del]').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); const d = store.get('docs', b.dataset.del); if (d) confirmDelete(ctx, d); }));
        const dq = el.querySelector('#dq'); dq.oninput = () => { state.q = dq.value; clearTimeout(dq._t); dq._t = setTimeout(() => { draw(); const n = el.querySelector('#dq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
      };
      function page() {
        const d = store.get('docs', state.open);
        if (!d) { state.open = null; return draw(); }
        el.innerHTML = `<div class="page-head"><div><div class="small muted"><a href="#docs" id="back">Docs</a> / <span>${e(fname(d.folder))}</span></div><h1>${e(d.title)}</h1><p class="row small">${ui.avatar(d.owner)} ${e(ui.personName(d.owner))} · updated ${e(ui.timeAgo(d.updatedAt))}</p></div>
          ${state.edit ? '<button class="btn primary" id="done">Done editing</button>' : '<button class="btn" id="copy">Copy text</button>' + (can(d) ? '<button class="btn" id="meta">Details</button><button class="btn danger" id="del">' + ui.icon('trash', 16) + ' Delete</button><button class="btn primary" id="ed">' + ui.icon('edit', 16) + ' Edit</button>' : '')}</div>
          <div class="doc-page">${state.edit ? `<input type="text" id="tt" value="${e(d.title)}" style="font-size:20px;font-weight:700;margin-bottom:10px"><textarea id="bd" placeholder="Write in Markdown: # heading, **bold**, - list, - [ ] checklist">${e(d.body || '')}</textarea><div class="small muted" id="st" style="margin-top:6px">Changes save as you type.</div>` : `<div class="body">${ui.md(d.body || '') || '<span class="muted">Empty page.</span>'}</div>`}</div>`;
        el.querySelector('#back').onclick = (ev) => { ev.preventDefault(); state.open = null; history.replaceState(null, '', '#docs'); draw(); };
        if (state.edit) {
          // Save only what changed since editing began. If a teammate changed the same text meanwhile, say so
          // instead of overwriting their version without a word.
          let t = 0, base = { title: d.title, body: d.body || '' }, warned = false;
          const save = () => {
            const next = { title: el.querySelector('#tt').value.trim() || 'Untitled', body: el.querySelector('#bd').value };
            const ch = ui.changes(base, next); const s = el.querySelector('#st');
            if (!Object.keys(ch).length) { if (s) s.textContent = 'Saved'; return; }
            const cur = store.get('docs', d.id) || {};
            const clash = Object.keys(ch).some((k) => (cur[k] || '') !== (base[k] || ''));
            store.put('docs', Object.assign({ id: d.id }, ch)); base = next;
            if (clash && !warned) { warned = true; ui.toast('A teammate also edited this page while you were writing. Your version is saved; ask them to check their part.', 'bad'); }
            if (s) s.textContent = 'Saved';
          };
          el.querySelectorAll('#tt,#bd').forEach((i) => (i.oninput = () => { el.querySelector('#st').textContent = 'Saving…'; clearTimeout(t); t = setTimeout(save, 600); }));
          el.querySelector('#done').onclick = () => { clearTimeout(t); save(); state.edit = false; page(); };
          el.querySelector('#bd').focus();
        } else {
          el.querySelector('#copy').onclick = () => ui.copyText(d.body || '');
          if (can(d)) {
            const back = () => { state.open = null; history.replaceState(null, '', '#docs'); draw(); };
            el.querySelector('#ed').onclick = () => { state.edit = true; page(); };
            el.querySelector('#meta').onclick = () => editModal(ctx, d, (saved) => { if (!saved) back(); else page(); });
            el.querySelector('#del').onclick = () => confirmDelete(ctx, d, back);
          }
        }
      }
      const off = store.on('docs', () => { if (!state.edit) draw(); });
      draw();
      return off;
    },
    sample() {
      return {
        docs: [
          { id: 'd1', title: 'SOP: Order intake to dispatch', folder: 'sop', kind: 'page', owner: 'jwsong', tags: 'orders, SIMS, warehouse', body: '# SOP: Order intake to dispatch\n\n**Owner:** Sunkyung Lee (Jungwoo Song covers until she joins)\n**Draft, to be tested with Wonjin warehouse.**\n\n## Steps\n1. Receive order (phone, fax, KakaoTalk) and log it the same hour\n2. Check stock and price for each item in SIMS\n3. Enter the sales slip in SIMS\n4. Send the dispatch request to Wonjin before the daily cut-off\n5. Confirm the delivery date with the clinic\n\n## Rules\n- No cold-chain dispatch on Fridays\n- Psychotropic dispatch on Fridays is discouraged\n- Split shipments: track the remaining quantity until it ships\n\n## Checklist\n- [ ] Order logged\n- [ ] Stock checked\n- [ ] Slip entered\n- [ ] Dispatch requested\n- [ ] Clinic told the date' },
          { id: 'd2', title: 'Weekly report template', folder: 'templates', kind: 'page', owner: 'jack', tags: 'report', body: '# Weekly report\n\n## Done\n- \n\n## In progress\n- \n\n## Next\n- \n\n## Decisions needed\n- \n\n## Costs\n- \n\n---\nSections: sales results and expected revenue, cash flow and receivables, operations issues and approvals, marketing status, next week priorities.' },
          { id: 'd3', title: 'Month-end close checklist', folder: 'finance', kind: 'page', owner: 'jwsong', tags: 'month-end', body: '# Month-end close\n\n- [ ] Sales and purchases per account match SIMS\n- [ ] Transaction statements reconciled\n- [ ] Tax invoices issued and received\n- [ ] Collections checked against KB bank deposits\n- [ ] Purchase payment request filed (last day of month)\n- [ ] Warehouse and delivery fee invoices checked\n- [ ] CSO settlement data verified\n- [ ] Pack sent to the accountant' },
          { id: 'd4', title: 'Clinic digital check-up scorecard (100 points)', folder: 'marketing', kind: 'page', owner: 'jack', tags: 'Equity Partners', body: '# Digital check-up (draft, unvalidated model)\n\n| Area | Points |\n\n- Naver Place: 30\n- Website: 25\n- Search visibility: 15\n- Brand consistency: 10\n- Booking ease: 10\n- Content: 10\n\n**80+** good · **60 to 79** partial fixes · **40 to 59** broad fixes · **under 40** build from scratch\n\nNever offered in exchange for a supply deal.' },
        ],
      };
    },
  });
})();
