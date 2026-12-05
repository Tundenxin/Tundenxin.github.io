(function () {
  const gameTabs = Array.from(document.querySelectorAll('#featureGameFilterTabs .game-tab-btn'));
  const toolBox = document.getElementById('featMobileToolBox');
  const toolBoxTitle = document.getElementById('featMobileToolBoxTitle');
  const toolGrid = document.getElementById('featMobileToolGrid');

  const initialParams = new URLSearchParams(window.location.search);
  const initialHasExplicitTool = Boolean(
    initialParams.get('tool') || window.location.hash.replace('#', '').trim()
  );

  function renderProposedTools(gameKey, gameLabel) {
    if (!toolBox || !toolGrid) return;
    const groupEl = document.querySelector(`.docs-nav-group[data-group="${gameKey}"]`);
    if (!groupEl) return;

    const navBtns = Array.from(groupEl.querySelectorAll('.docs-nav-btn'));
    toolGrid.innerHTML = '';
    if (toolBoxTitle) {
      toolBoxTitle.textContent = `⚡ Chọn tool muốn xem — ${gameLabel}`;
    }

    navBtns.forEach((navBtn) => {
      const targetId = navBtn.dataset.target;
      const textEl = navBtn.querySelector('.docs-nav-text');
      const iconImg = navBtn.querySelector('.docs-nav-icon');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'feat-mobile-tool-btn';
      btn.dataset.target = targetId;

      if (iconImg) {
        const img = document.createElement('img');
        img.src = iconImg.src;
        img.alt = '';
        btn.appendChild(img);
      }

      const span = document.createElement('span');
      span.textContent = textEl ? textEl.textContent.trim() : navBtn.textContent.trim();
      btn.appendChild(span);

      btn.addEventListener('click', () => {
        document.body.classList.remove('features-awaiting-selection');
        navBtn.click();
        toolGrid.querySelectorAll('.feat-mobile-tool-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const targetPanel = document.getElementById(targetId);
        if (targetPanel) {
          window.requestAnimationFrame(() => {
            targetPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      });

      toolGrid.appendChild(btn);
    });

    toolBox.hidden = false;
  }

  function syncMobilePickerWithNavBtn(navBtn) {
    if (!navBtn) return;
    const targetId = navBtn.dataset.target;
    const textEl = navBtn.querySelector('.docs-nav-text');
    const toolLabel = textEl ? textEl.textContent.trim() : navBtn.textContent.trim();
    const navIcon = navBtn.querySelector('.docs-nav-icon');
    const parentGroup = navBtn.closest('.docs-nav-group.is-collapsible');
    const gameKey = parentGroup ? parentGroup.dataset.group : '';
    let gameLabel = '';
    let iconSrc = navIcon ? navIcon.src : '';

    if (gameKey) {
      const matchTab = gameTabs.find((t) => t.dataset.filterGame === gameKey);
      if (matchTab) {
        gameTabs.forEach((t) => t.classList.toggle('active', t === matchTab));
        const lbl = matchTab.querySelector('.tab-label');
        gameLabel = lbl ? lbl.textContent.trim() : gameKey;
        if (!iconSrc) {
          const tabImg = matchTab.querySelector('.game-tab-img');
          if (tabImg) iconSrc = tabImg.src;
        }
        renderProposedTools(gameKey, gameLabel);
        if (toolGrid) {
          toolGrid.querySelectorAll('.feat-mobile-tool-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.target === targetId);
          });
        }
      }
    }

    if (window.txMobilePickerCollapse && targetId !== 'panel-faq') {
      window.txMobilePickerCollapse.collapse(gameLabel, toolLabel, iconSrc);
    }
  }

  // Luôn bắt đầu ở trạng thái để trống nội dung trừ khi URL chỉ định sẵn ?tool=... hoặc #hash
  function resetToEmptyInitialState() {
    document.body.classList.add('features-awaiting-selection');
    document.querySelectorAll('.docs-nav-btn.is-active').forEach((b) => {
      if (b.dataset.target !== 'panel-faq') b.classList.remove('is-active');
    });
    document.querySelectorAll('.docs-article-panel.is-active').forEach((p) => {
      if (p.id !== 'panel-faq') p.classList.remove('is-active');
    });
    document.querySelectorAll('.docs-nav-group.is-collapsible').forEach((g) => {
      g.classList.add('is-collapsed');
      const lbl = g.querySelector('.docs-group-label');
      if (lbl) lbl.setAttribute('aria-expanded', 'false');
    });

    const toc = document.getElementById('docsTocContainer');
    if (toc) toc.style.display = 'none';

    if (window.history && window.history.replaceState && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  }

  if (initialHasExplicitTool) {
    const syncOnReady = () => {
      window.requestAnimationFrame(() => {
        const activeBtn = document.querySelector('.docs-nav-btn.is-active');
        if (activeBtn && activeBtn.dataset.target !== 'panel-faq') {
          document.body.classList.remove('features-awaiting-selection');
          syncMobilePickerWithNavBtn(activeBtn);
        } else {
          resetToEmptyInitialState();
        }
      });
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncOnReady);
    } else {
      syncOnReady();
    }
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.requestAnimationFrame(resetToEmptyInitialState);
    });
  } else {
    window.requestAnimationFrame(resetToEmptyInitialState);
  }

  gameTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const gameKey = tab.dataset.filterGame;
      const labelEl = tab.querySelector('.tab-label');
      const gameLabel = labelEl ? labelEl.textContent.trim() : gameKey;

      gameTabs.forEach((t) => t.classList.toggle('active', t === tab));
      if (window.txMobilePickerCollapse) window.txMobilePickerCollapse.expand();
      // Khi vừa chọn game -> để trống phần tính năng cho tới khi bấm chọn tool
      document.body.classList.add('features-awaiting-selection');
      renderProposedTools(gameKey, gameLabel);
    });
  });

  // Khi bấm chọn tool từ Sidebar (PC hoặc Drawer) -> hiện nội dung và đồng bộ Mobile picker
  document.querySelectorAll('.docs-nav-btn').forEach((navBtn) => {
    navBtn.addEventListener('click', () => {
      document.body.classList.remove('features-awaiting-selection');
      syncMobilePickerWithNavBtn(navBtn);
    });
  });

  // Mở / Thu gọn tất cả nhóm tính năng trong panel đang xem
  document.addEventListener('click', (e) => {
    const panelToggleBtn = e.target.closest('.js-panel-toggle-details');
    if (panelToggleBtn) {
      const panel = panelToggleBtn.closest('.docs-article-panel');
      if (!panel) return;
      const details = Array.from(panel.querySelectorAll('details.expandable'));
      const anyClosed = details.some((d) => !d.open);
      details.forEach((d) => { d.open = anyClosed; });
      panelToggleBtn.textContent = anyClosed ? '📁 Thu gọn tất cả' : '📂 Mở tất cả';
    }
  });
})();
