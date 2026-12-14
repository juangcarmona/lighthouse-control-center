import { updateWorkspaceAccount, formatDate } from './workspace-ui.js';
// Use the same source-owned Lighthouse mark as the other workspace pages.
document.body.classList.add('lh-root');
{
  const brand = document.querySelector('.topbar .brand');
  if (brand) {
    const mark = document.createElement('img'); mark.src = '/lighthouse.svg'; mark.alt = ''; mark.width = 40; mark.height = 40; mark.className = 'brand-mark';
    const copy = document.createElement('span'); copy.className = 'brand-copy';
    const name = document.createElement('strong'); name.textContent = 'Lighthouse';
    const product = document.createElement('small'); product.textContent = 'Control Center';
    copy.append(name, document.createTextNode(' '), product); brand.setAttribute('aria-label', 'Lighthouse Control Center');
    brand.replaceChildren(mark, copy); brand.href = '/workspace/operations';
    const header = brand.closest('.topbar'), main = document.getElementById('account');
    const nav = header?.querySelector('nav');
    if (header && main && nav) {
      const rail = document.createElement('aside'); rail.className = 'site-sidebar'; rail.setAttribute('aria-label', 'Workspace');
      nav.classList.add('workspace-nav');
      for (const link of nav.querySelectorAll('a[href="/workspace/factory"]')) link.href = '/workspace/repositories';
      let accountLink = [...nav.querySelectorAll('a')].find(link => link.getAttribute('href') === '/workspace');
      if (!accountLink) { accountLink = document.createElement('a'); accountLink.href = '/workspace'; accountLink.textContent = 'Account'; nav.append(accountLink); }
      for (const [href, label] of [['/workspace/operations', 'Overview'], ['/workspace/repositories', 'Repositories'], ['/workspace/attention', 'Inbox'], ['/workspace/issues', 'Issues'], ['/workspace/runtime', 'Runtime'], ['/workspace', 'Account']]) {
        const link = [...nav.querySelectorAll('a')].find(item => item.getAttribute('href') === href);
        if (link) { link.textContent = label; nav.append(link); }
      }
      for (const link of main.querySelectorAll('a[href="/workspace/repositories"]')) link.textContent = 'Repositories';
      for (const link of main.querySelectorAll('a[href="/workspace/operations"]')) link.textContent = 'Open fleet overview';
      accountLink.setAttribute('aria-current', 'page'); rail.append(brand, nav);
      const column = document.createElement('div'); column.className = 'page-column';
      header.before(rail, column); column.append(header, main);
      const location = document.createElement('div'); location.className = 'header-context';
      const kicker = document.createElement('span'); kicker.className = 'header-kicker'; kicker.textContent = 'WORKSPACE';
      location.append(kicker, document.createTextNode(' / Account')); header.replaceChildren(location);
      accountLink.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }
}
const status = document.getElementById('account-status');
const identity = document.getElementById('github-account');
const repositories = document.getElementById('repository-authority');
const disconnect = document.getElementById('github-disconnect');
const connect = document.querySelector('form[action="/connections/github/start"]');
const main = document.getElementById('account');
if (main) {
  const permissions = document.createElement('details'), summary = document.createElement('summary'); summary.textContent = 'Repository permissions';
  permissions.append(summary); repositories.before(permissions); permissions.append(repositories);
  const sessionDetails = document.createElement('details'), sessionSummary = document.createElement('summary'); sessionSummary.textContent = 'Session, disconnection and sign-out'; sessionDetails.append(sessionSummary);
  for (const paragraph of [...main.querySelectorAll(':scope > p')]) if (/^(Disconnect removes|Owner sessions expire|Sign out ends)/.test(paragraph.textContent)) sessionDetails.append(paragraph);
  if (disconnect) sessionDetails.append(disconnect);
  const logout = main.querySelector('form[action="/auth/logout"]'); if (logout) sessionDetails.append(logout);
  main.append(sessionDetails); main.querySelector('h1').textContent = 'Account';
  const repeated = main.querySelector(':scope > p'); if (repeated?.textContent === 'Owner identity verified. GitHub account connection is separate.') repeated.remove();
}

let busy = false;
async function refresh() {
  if (busy || document.hidden) return;
  busy = true;
  try {
    const response = await fetch('/api/connections/github', { signal: AbortSignal.timeout(35000) });
    if ([401, 403].includes(response.status)) {
      updateWorkspaceAccount({ state: 'expired' });
      document.getElementById('account-verification-details')?.remove();
      identity.textContent = 'No verified acting account is available.';
      if (disconnect) disconnect.hidden = true;
      repositories.replaceChildren();
      status.textContent = 'Your owner session has ended or access is denied. Sign in again to continue.';
      return;
    }
    if (!response.ok) throw Error();
    const account = await response.json(); updateWorkspaceAccount(account);
    if (connect) connect.hidden = account.state === 'linked';
    if (disconnect && ['linked', 'unlinked', 'unconfigured'].includes(account.state)) disconnect.hidden = account.state !== 'linked';
    if (account.state !== 'linked') {
      document.getElementById('account-verification-details')?.remove();
      identity.textContent = account.state === 'unconfigured' ? 'GitHub connection is not configured.'
        : account.state === 'unlinked' ? 'GitHub is not connected.' : 'GitHub verification is unavailable.';
      repositories.replaceChildren();
      status.textContent = account.state === 'unconfigured'
        ? 'GitHub setup is required before operations can load. Register the development App, then connect your account.'
        : 'Connect and verify your GitHub account to load repository operations.';
      return;
    }
    if (typeof account.login !== 'string' || !Number.isSafeInteger(account.userId) || !Array.isArray(account.repositories)) throw Error();
    identity.textContent = `GitHub connected as ${account.login}.`;
    const fragment = document.createDocumentFragment();
    for (const repository of account.repositories) {
      const item = document.createElement('li');
      const checked = formatDate(repository.checkedAt);
      item.textContent = `${repository.repository}: ${repository.availability === 'available'
        ? `issues read ${repository.issuesRead === true ? 'allowed' : 'denied'}; Actions read ${repository.actionsRead === true ? 'allowed' : 'denied'}; issue write permission ${repository.issuesWrite === true ? 'confirmed' : 'not confirmed'}`
        : 'authority ' + (repository.availability === 'denied' ? 'denied' : 'unavailable')}. Checked: ${checked}.`;
      fragment.append(item);
    }
    repositories.replaceChildren(fragment);
    const verified = formatDate(account.verifiedAt);
    status.textContent = 'GitHub connection verified. Repository permissions refresh automatically.';
    let diagnostics = document.getElementById('account-verification-details');
    if (!diagnostics) {
      diagnostics = document.createElement('details'); diagnostics.id = 'account-verification-details';
      const summary = document.createElement('summary'); summary.textContent = 'Identity verification details';
      diagnostics.append(summary, document.createElement('p')); status.after(diagnostics);
    }
    diagnostics.querySelector('p').textContent = `GitHub user ID ${account.userId} · Last verified ${verified}. Current permission observations do not grant command eligibility.`;
  } catch {
    updateWorkspaceAccount({ state: 'unavailable' });
    repositories.replaceChildren();
    status.textContent = 'Current GitHub authority is unavailable. Previously displayed identity may be stale; source operations require a new successful check.';
  } finally { busy = false; }
}
refresh();
setInterval(refresh, 240000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
