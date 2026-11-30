async function bulkUnfriend(limit = 1000) {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  window.stopUnfriend = false;

  const isVisible = (el) => {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  const getScrollContainer = (el) => {
    let parent = el?.parentElement;
    while (parent && parent !== document.body) {
      const style = getComputedStyle(parent);
      if (/(auto|scroll)/.test(style.overflowY) && parent.scrollHeight > parent.clientHeight) {
        return parent;
      }
      parent = parent.parentElement;
    }
    return null;
  };

  const skipLabels = /^(back|close|search|home|menu|messenger|notifications|account|create|settings|friends)/i;

  const getCandidateButtons = () => {
    const overlays = Array.from(
      document.querySelectorAll('div[data-visualcompletion="ignore"]')
    ).filter(
      (el) =>
        el.style.inset === '-8px' ||
        (el.classList.contains('x1ey2m1c') && el.classList.contains('x1ebt8du'))
    );

    const seen = new Set();
    const candidates = [];

    for (const overlay of overlays) {
      const btn = overlay.closest('[role="button"], button');
      if (!btn || seen.has(btn)) continue;
      seen.add(btn);

      if (btn.dataset.unfriendDone) continue;
      if (btn.tagName === 'A') continue;
      if (btn.closest('[role="banner"], [role="dialog"]')) continue;
      if (!isVisible(btn)) continue;

      const label = (btn.getAttribute('aria-label') || '').trim();
      if (skipLabels.test(label)) continue;

      candidates.push(btn);
    }

    // Prioritize explicit 3-dot / menu buttons if present
    const menuButtons = candidates.filter((btn) => {
      const label = (btn.getAttribute('aria-label') || '').toLowerCase();
      return label.includes('more') || btn.getAttribute('aria-haspopup') === 'menu';
    });

    return menuButtons.length > 0 ? menuButtons : candidates;
  };

  const findMenuUnfriend = () => {
    const items = Array.from(document.querySelectorAll('[role="menuitem"]'));
    return items.find(
      (el) => isVisible(el) && el.textContent.toLowerCase().includes('unfriend')
    );
  };

  const findConfirmButton = () => {
    const dialogs = Array.from(document.querySelectorAll('[role="dialog"]')).filter(isVisible);
    const root = dialogs[dialogs.length - 1] || document;
    const buttons = Array.from(root.querySelectorAll('[role="button"], button'));
    return buttons.find((el) => {
      if (!isVisible(el)) return false;
      const text = el.textContent.trim().toLowerCase();
      return text === 'confirm' || text === 'unfriend';
    });
  };

  const closeMenu = () => {
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })
    );
  };

  let completed = 0;
  let scrollRetries = 0;
  let scrollContainer = null;

  console.log(`Found ${getCandidateButtons().length} candidate buttons on screen.`);

  while (completed < limit) {
    if (window.stopUnfriend) {
      console.log(`Stopped early after ${completed} unfriends.`);
      break;
    }

    const moreBtn = getCandidateButtons()[0];

    if (!moreBtn) {
      if (scrollRetries >= 3) {
        console.log('No more 3-dot buttons found after scrolling.');
        break;
      }
      scrollRetries++;
      console.log(`Scrolling to load more items (${scrollRetries}/3)...`);
      if (scrollContainer) {
        scrollContainer.scrollBy(0, 800);
      } else {
        window.scrollBy(0, window.innerHeight);
      }
      await sleep(2500);
      continue;
    }

    scrollRetries = 0;
    if (!scrollContainer) scrollContainer = getScrollContainer(moreBtn);

    moreBtn.dataset.unfriendDone = 'true';
    moreBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(500);
    moreBtn.click();
    await sleep(1000);

    const unfriendOption = findMenuUnfriend();
    if (!unfriendOption) {
      console.log('Skipped button without an Unfriend option.');
      closeMenu();
      await sleep(600);
      continue;
    }

    unfriendOption.click();
    await sleep(1000);

    const confirmBtn = findConfirmButton();
    if (!confirmBtn) {
      console.warn('Confirmation button not found. Stopping to avoid misclicks.');
      closeMenu();
      break;
    }

    confirmBtn.click();
    completed++;
    console.log(`Unfriended ${completed} / ${limit}`);

    await sleep(2500);
  }

  console.log(`Finished. Total unfriended: ${completed}`);
}

bulkUnfriend(1000);