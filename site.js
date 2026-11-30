const main = document.querySelector('main');
const pages = new Map(Array.from(main.querySelectorAll(':scope > section[id]'),
  section => [section.id, section]));
const menuLinks = document.querySelectorAll('.masthead a[href^="#"]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentPage;
let requestedPage;
let transition;

function activatePage(id, focusHeading = false, animate = false) {
  const selectedPage = pages.get(id);
  for (const [pageId, section] of pages) {
    section.hidden = pageId !== id;
    section.classList.remove('page-enter');
  }
  for (const link of menuLinks) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  main.scrollTop = 0;
  currentPage = id;
  if (animate) selectedPage.classList.add('page-enter');
  if (focusHeading) selectedPage.querySelector('h1, h2').focus({ preventScroll: true });
}

function showPage(id) {
  if (id === requestedPage) return;
  requestedPage = id;
  transition?.skipTransition();

  if (id === currentPage) return;
  if (reducedMotion.matches || !document.startViewTransition) {
    activatePage(id, true, !reducedMotion.matches);
    return;
  }

  transition = document.startViewTransition(() => {
    if (requestedPage === id) activatePage(id, true);
  });
}

function pageFromLocation() {
  const id = location.hash.slice(1);
  return pages.has(id) ? id : 'home';
}

document.documentElement.classList.add('paged');
requestedPage = pageFromLocation();
activatePage(requestedPage);

for (const link of document.querySelectorAll('a[href^="#"]')) {
  const id = link.hash.slice(1);
  if (!pages.has(id)) continue;

  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (pageFromLocation() !== id) history.pushState(null, '', link.hash);
    showPage(id);
  });
}

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus({ preventScroll: true });
});
window.addEventListener('hashchange', () => showPage(pageFromLocation()));

const callDialog = document.querySelector('.call-dialog');
document.querySelectorAll('.phone-open').forEach(button => {
  button.addEventListener('click', () => callDialog?.showModal());
});
callDialog?.addEventListener('click', event => {
  if (event.target === callDialog) callDialog.close();
});

document.querySelectorAll('.copy-address').forEach(button => {
  button.addEventListener('click', async () => {
    const address = button.dataset.address;
    const status = button.closest('.visit-inner')?.querySelector('.copy-status');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(address);
      } else {
        const field = document.createElement('textarea');
        field.value = address;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('copy failed');
      }
      if (status) status.textContent = '주소를 복사했습니다.';
    } catch {
      if (status) status.textContent = `주소: ${address}`;
    }
  });
});

