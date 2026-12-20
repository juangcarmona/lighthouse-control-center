import './workspace-ui.js';

const editor = document.querySelector('#idea-editor');
const status = document.querySelector('#idea-status');
const panel = document.querySelector('#idea-review-panel');
const result = document.querySelector('#idea-result');
let ideas = [], selected = null, dirty = false, busy = false, authorityVerified = false, reviewCurrent = false;
let requestEpoch = 0, activeController, ownerDeadline, ownerSourceScope, invalidatePriorReviews = false;
const field = name => editor.elements.namedItem(name);
const button = name => document.querySelector(`#idea-${name}`);

function controls() {
  const editable = authorityVerified && (!selected || ['draft', 'reviewed'].includes(selected.state));
  for (const name of ['title', 'repository', 'outcome', 'scope']) field(name).disabled = busy || !editable;
  editor.querySelector('[type=submit]').disabled = busy || !editable;
  button('review').disabled = busy || !selected || dirty || !editable;
  button('abandon').disabled = busy || !selected || !editable;
  button('link').disabled = busy || !authorityVerified || !reviewCurrent || !selected || dirty || !editable || selected.state !== 'reviewed';
  button('create').disabled = busy || !authorityVerified || dirty || panel.hidden || !button('checked').checked;
  button('reconcile').hidden = selected?.state !== 'uncertain';
  button('reconcile').disabled = busy || !authorityVerified;
  button('new').disabled = busy || !authorityVerified;
  button('refresh').disabled = busy;
}
function clearReview() {
  reviewCurrent = false;
  panel.hidden = true; button('checked').checked = false;
  for (const id of ['idea-actor', 'idea-preview']) document.querySelector(`#${id}`).textContent = '';
  document.querySelector('#idea-related').replaceChildren();
}
function loseOwnerAuthority(message) {
  requestEpoch++;
  activeController?.abort(); activeController = undefined;
  clearTimeout(ownerDeadline); ownerDeadline = undefined;
  authorityVerified = false; busy = false; ideas = []; selected = null; dirty = false;
  invalidatePriorReviews = true;
  clearReview(); result.replaceChildren(); result.hidden = true;
  document.querySelector('#idea-list').replaceChildren();
  for (const name of ['title', 'repository', 'outcome', 'scope', 'number']) field(name).value = '';
  field('repository').replaceChildren(new Option('Choose repository', ''));
  status.textContent = message;
  controls();
}
function show(draft) {
  reviewCurrent = false;
  selected = draft; dirty = false; panel.hidden = true; button('checked').checked = false;
  for (const name of ['title', 'repository', 'outcome', 'scope']) field(name).value = draft?.[name] ?? '';
  field('number').value = '';
  result.replaceChildren(); result.hidden = !draft;
  if (draft) {
    result.textContent = `State: ${draft.state}. `;
    if (draft.source) {
      const a = document.createElement('a');
      a.href = `/workspace/issues/${draft.repository}/${draft.source.number}`;
      a.textContent = `Open confirmed issue ${draft.repository}#${draft.source.number}`;
      result.append(a);
    } else if (draft.state === 'uncertain') result.append('Creation may have reached GitHub. Reconcile it; do not create a replacement.');
  }
  controls();
}
function update(data, id = selected?.id) {
  if (!Array.isArray(data.ideas)) throw Error('Draft response was unavailable.');
  ideas = data.ideas;
  const select = field('repository'), previous = select.value;
  select.replaceChildren(new Option('Choose repository', ''), ...data.repositories.map(repo => new Option(repo, repo)));
  select.value = previous;
  const rows = ideas.map(draft => {
    const item = document.createElement('button'); item.type = 'button';
    item.textContent = `${draft.title} · ${draft.repository} · ${draft.state}`;
    item.addEventListener('click', () => { if (!busy && (!dirty || confirm('Discard unsaved edits?'))) show(draft); });
    return item;
  });
  document.querySelector('#idea-list').replaceChildren(...rows);
  show(ideas.find(draft => draft.id === id) ?? null);
  status.textContent = data.reason ?? (data.availability === 'available' ? `${ideas.length} retained ideas. No execution requested.` : 'Protected draft storage is unavailable.');
}
async function refresh() {
  if (busy) return;
  if (dirty && !confirm('Discard unsaved edits and refresh?')) return;
  busy = true; authorityVerified = false; const epoch = ++requestEpoch; activeController?.abort(); activeController = new AbortController(); controls();
  try {
    const sessionResponse = await fetch('/api/session', { cache: 'no-store', signal: activeController.signal });
    if (epoch !== requestEpoch) return;
    if ([401, 403].includes(sessionResponse.status)) { loseOwnerAuthority('Owner session ended. Sign in again to view retained ideas.'); return; }
    if (!sessionResponse.ok) throw Error();
    const session = await sessionResponse.json();
    const deadline = Math.min(Date.parse(session.idleDeadline), Date.parse(session.absoluteDeadline));
    if (session.authenticated !== true || !Number.isFinite(deadline) || deadline <= Date.now()) {
      loseOwnerAuthority('Owner session ended. Sign in again to view retained ideas.'); return;
    }
    const sourceChanged = invalidatePriorReviews || typeof session.dataScope === 'string' && ownerSourceScope && session.dataScope !== ownerSourceScope;
    if (sourceChanged) {
      clearReview();
      if (selected?.state === 'reviewed') selected = { ...selected, state: 'draft', actorId: undefined, repositoryId: undefined };
    }
    ownerSourceScope = typeof session.dataScope === 'string' ? session.dataScope : undefined;
    clearTimeout(ownerDeadline);
    ownerDeadline = setTimeout(() => loseOwnerAuthority('Owner session expired. Sign in again to view retained ideas.'), deadline - Date.now());
    const response = await fetch('/api/ideas', { cache: 'no-store', signal: activeController.signal });
    if (epoch !== requestEpoch) return;
    if ([401, 403].includes(response.status)) { loseOwnerAuthority('Owner session ended. Sign in again to view retained ideas.'); return; }
    if (!response.ok) throw Error();
    const data = await response.json();
    if (epoch !== requestEpoch) return;
    authorityVerified = true;
    if (sourceChanged && Array.isArray(data.ideas)) data.ideas = data.ideas.map(idea => idea.state === 'reviewed' ? { ...idea, state: 'draft', actorId: undefined, repositoryId: undefined } : idea);
    invalidatePriorReviews = false;
    update(data);
  } catch (error) {
    if (error?.name !== 'AbortError' && epoch === requestEpoch) status.textContent = 'Draft refresh failed. Current session could not be verified; retry refresh.';
  } finally {
    if (epoch === requestEpoch) { busy = false; activeController = undefined; controls(); }
  }
}
async function act(operation, extra = {}) {
  if (busy || !authorityVerified) return;
  busy = true; const epoch = ++requestEpoch; activeController?.abort(); activeController = new AbortController(); controls();
  try {
    const csrf = await fetch('/api/controls/csrf', { cache: 'no-store', signal: activeController.signal });
    if (epoch !== requestEpoch) return;
    if ([401, 403].includes(csrf.status)) { loseOwnerAuthority('Owner session ended. Sign in again; retained ideas remain saved.'); return; }
    if (!csrf.ok) throw Error();
    const { token } = await csrf.json();
    const response = await fetch('/api/ideas', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Lhcc-Csrf': token },
      body: JSON.stringify({ operation, ...(selected ? { id: selected.id, revision: selected.revision } : {}), ...extra }), signal: activeController.signal });
    if (epoch !== requestEpoch) return;
    if (response.status === 401) { loseOwnerAuthority('Owner session ended. Sign in again; retained ideas remain saved.'); return; }
    let data;
    try { data = await response.json(); }
    catch { if (response.status === 403) loseOwnerAuthority('Owner session ended. Sign in again; retained ideas remain saved.'); else throw Error(); return; }
    if (epoch !== requestEpoch) return;
    if (response.status === 403 && data?.availability !== 'denied') { loseOwnerAuthority('Owner session ended. Sign in again; retained ideas remain saved.'); return; }
    if (!response.ok) {
      if (response.status === 403) {
        invalidatePriorReviews = true;
        if (Array.isArray(data.ideas)) {
          data.ideas = data.ideas.map(idea => idea.state === 'reviewed' ? { ...idea, state: 'draft', actorId: undefined, repositoryId: undefined } : idea);
          update(data);
        }
        clearReview();
        if (selected?.state === 'reviewed') selected = { ...selected, state: 'draft', actorId: undefined, repositoryId: undefined };
      } else if (operation === 'create') update(data);
      status.textContent = data.reason ?? 'The operation was not accepted. Refresh current authority and try again.';
      return;
    }
    update(data, selected?.id ?? data.ideas[0]?.id);
    if (operation === 'review') {
      panel.hidden = false; button('checked').checked = false;
      reviewCurrent = true;
      document.querySelector('#idea-actor').textContent = `Creating as ${data.actingUser} in ${selected.repository}: ${selected.title}. Nothing has been sent.`;
      document.querySelector('#idea-preview').textContent = data.preview;
      document.querySelector('#idea-related').replaceChildren(...data.related.map(issue => {
        const li = document.createElement('li'), a = document.createElement('a');
        a.href = `/workspace/issues/${selected.repository}/${issue.number}`;
        a.textContent = `#${issue.number} · ${issue.title}${issue.equivalent ? ' · equivalent title: link instead' : ''}`;
        const link = document.createElement('button'); link.type = 'button'; link.textContent = `Link #${issue.number}`;
        link.addEventListener('click', () => act('link', { number: issue.number })); li.append(a, ' ', link); return li;
      }));
      panel.scrollIntoView({ block: 'nearest' });
    }
    if (selected?.source) { result.focus(); result.scrollIntoView({ block: 'nearest' }); }
  } catch (error) {
    if (error?.name === 'AbortError' || epoch !== requestEpoch) return;
    panel.hidden = true;
    status.textContent = operation === 'create' ? 'Creation response was lost. Refresh the retained draft and reconcile; do not create a replacement.' : 'The operation could not be confirmed. Your draft is retained; refresh current access.';
  } finally { if (epoch === requestEpoch) { busy = false; activeController = undefined; controls(); } }
}
editor.addEventListener('input', event => { if (event.target === field('number')) return; dirty = true; panel.hidden = true; controls(); });
editor.addEventListener('submit', event => {
  event.preventDefault();
  if (editor.reportValidity()) act('save', Object.fromEntries(['title', 'repository', 'outcome', 'scope'].map(name => [name, field(name).value])));
});
button('checked').addEventListener('change', controls);
button('review').addEventListener('click', () => act('review'));
button('create').addEventListener('click', () => act('create'));
button('link').addEventListener('click', () => { const number = Number(field('number').value); if (Number.isSafeInteger(number) && number > 0) act('link', { number }); else status.textContent = 'Enter a positive existing issue number.'; });
button('abandon').addEventListener('click', () => act('abandon'));
button('reconcile').addEventListener('click', () => act('reconcile'));
button('refresh').addEventListener('click', refresh);
button('new').addEventListener('click', () => { if (!dirty || confirm('Discard unsaved edits?')) { show(null); field('title').focus(); } });
refresh();
