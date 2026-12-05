(function () {
  // Chỉ áp dụng chế độ bảng chọn 2 cột + để trống ban đầu trên thiết bị điện thoại (<= 992px)
  const initialParams = new URLSearchParams(window.location.search);
  const initialHasExplicitTool = Boolean(
    initialParams.get('tool') || window.location.hash.replace('#', '').trim()
  );

  if (window.innerWidth > 992 || initialHasExplicitTool) {
    document.body.classList.remove('guide-mobile-awaiting');
  }

  const gameTabs = Array.from(document.querySelectorAll('#featureGameFilterTabs .game-tab-btn'));
  const toolBox = document.getElementById('featMobileToolBox');
  const toolBoxTitle = document.getElementById('featMobileToolBoxTitle');
  const toolGrid = document.getElementById('featMobileToolGrid');

  function renderProposedGuides(groupKey, groupLabel) {
    if (!toolBox || !toolGrid) return;
    const groupEl = document.querySelector(`.docs-nav-group[data-group="${groupKey}"]`);
    if (!groupEl) return;

    const navBtns = Array.from(groupEl.querySelectorAll('.docs-nav-btn'));
    toolGrid.innerHTML = '';
    if (toolBoxTitle) {
      toolBoxTitle.textContent = `📖 Chọn hướng dẫn muốn xem — ${groupLabel}`;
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
        document.body.classList.remove('guide-mobile-awaiting');
        navBtn.click();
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

  gameTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const groupKey = tab.dataset.filterGame;
      const labelEl = tab.querySelector('.tab-label');
      const groupLabel = labelEl ? labelEl.textContent.trim() : groupKey;

      gameTabs.forEach((t) => t.classList.toggle('active', t === tab));

      if (groupKey === 'faq') {
        if (toolBox) {
          toolGrid.innerHTML = '';
          toolBox.hidden = true;
        }
        document.body.classList.remove('guide-mobile-awaiting');
        const faqBtn = document.querySelector('.docs-nav-btn[data-target="panel-faq"]');
        if (faqBtn) faqBtn.click();
        return;
      }

      if (window.txMobilePickerCollapse) window.txMobilePickerCollapse.expand();
      // Khi mới chọn game -> ẩn nội dung bên dưới và đề xuất danh sách tool hướng dẫn của game đó
      document.body.classList.add('guide-mobile-awaiting');
      renderProposedGuides(groupKey, groupLabel);
    });
  });

  function syncPickerWithNavBtn(navBtn) {
    if (!navBtn) return;
    document.body.classList.remove('guide-mobile-awaiting');
    const targetId = navBtn.dataset.target;
    const textEl = navBtn.querySelector('.docs-nav-text');
    const itemLabel = textEl ? textEl.textContent.trim() : navBtn.textContent.trim();
    const navIcon = navBtn.querySelector('.docs-nav-icon');
    const parentGroup = navBtn.closest('.docs-nav-group.is-collapsible');
    const groupKey = parentGroup ? parentGroup.dataset.group : (targetId === 'panel-faq' ? 'faq' : '');

    let gameLabel = '';
    let iconSrc = navIcon ? navIcon.src : '';

    if (groupKey === 'faq') {
      gameTabs.forEach((t) => t.classList.toggle('active', t.dataset.filterGame === 'faq'));
      if (toolBox) toolBox.hidden = true;
      gameLabel = 'Câu hỏi thường gặp (FAQ)';
    } else if (groupKey) {
      const matchTab = gameTabs.find((t) => t.dataset.filterGame === groupKey);
      if (matchTab) {
        gameTabs.forEach((t) => t.classList.toggle('active', t === matchTab));
        const lbl = matchTab.querySelector('.tab-label');
        gameLabel = lbl ? lbl.textContent.trim() : groupKey;
        if (!iconSrc) {
          const tabImg = matchTab.querySelector('.game-tab-img');
          if (tabImg) iconSrc = tabImg.src;
        }
        renderProposedGuides(groupKey, gameLabel);
        if (toolGrid) {
          toolGrid.querySelectorAll('.feat-mobile-tool-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.target === targetId);
          });
        }
      }
    }

    if (window.txMobilePickerCollapse) {
      window.txMobilePickerCollapse.collapse(gameLabel, itemLabel, iconSrc);
    }
  }

  // Đồng bộ khi bấm trực tiếp trên Sidebar / Mobile Drawer / Quick Links
  document.querySelectorAll('.docs-nav-btn').forEach((navBtn) => {
    navBtn.addEventListener('click', () => syncPickerWithNavBtn(navBtn));
  });

  if (initialHasExplicitTool) {
    const syncInitial = () => {
      window.requestAnimationFrame(() => {
        const activeBtn = document.querySelector('.docs-nav-btn.is-active');
        if (activeBtn) syncPickerWithNavBtn(activeBtn);
      });
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncInitial);
    } else {
      syncInitial();
    }
  }

  // Khi bấm các nút chuyển nhanh trong FAQ (hoặc Sửa lỗi), đảm bảo hiện nội dung và thu gọn bảng chọn
  document.querySelectorAll('.js-quick-doc-link, .js-switch-to-fix').forEach((el) => {
    el.addEventListener('click', () => {
      document.body.classList.remove('guide-mobile-awaiting');
      window.requestAnimationFrame(() => {
        const activeBtn = document.querySelector('.docs-nav-btn.is-active');
        if (activeBtn) syncPickerWithNavBtn(activeBtn);
      });
    });
  });
})();
