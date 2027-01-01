/**
 * Tundenxin Documentation Portal Controller
 * Professional GitBook / Docs layout with searchable tree navigation
 */
(function () {
  'use strict';

  // Elements
  const sidebar = document.getElementById('docsSidebar');
  const backdrop = document.getElementById('docsSidebarBackdrop');
  const mobileToggle = document.getElementById('docsMobileDrawerBtn');
  const sidebarClose = document.getElementById('docsSidebarCloseBtn');
  const searchInput = document.getElementById('docsSearchInput');

  const navBtns = document.querySelectorAll('.docs-nav-btn');
  const articlePanels = document.querySelectorAll('.docs-article-panel');

  const breadcrumbGame = document.getElementById('docsBreadcrumbGame');
  const breadcrumbCurrent = document.getElementById('docsBreadcrumbCurrent');
  const mainContent = document.getElementById('docsMainContent');
  const articleView = document.getElementById('docsArticleView');
  const tocContainer = document.getElementById('docsTocContainer');
  const tocList = document.getElementById('docsTocList');
  let activeTocEntries = [];

  // Video panel elements
  const videoPanel = document.getElementById('videoPanel');
  const videoFrame = document.getElementById('videoFrame');
  const videoTitle = document.getElementById('videoTitle');
  const videoIcon = document.getElementById('videoToolIcon');

  // Mở / đóng Mobile Drawer
  function openMobileDrawer() {
    if (sidebar) sidebar.classList.add('is-open');
    if (backdrop) backdrop.classList.add('is-active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileDrawer() {
    if (sidebar) sidebar.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-active');
    document.body.style.overflow = '';
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openMobileDrawer);
  if (sidebarClose) sidebarClose.addEventListener('click', closeMobileDrawer);
  if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);

  // ------------------------------------------------------------------------
  // CUỘN MƯỢT ĐẾN PHẦN TỬ TRONG MAIN CONTENT
  // ------------------------------------------------------------------------
  function scrollToElement(targetEl) {
    if (!targetEl) return;
    const scrollEl = document.getElementById('docsArticleView') || mainContent;
    if (scrollEl) {
      const containerRect = scrollEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const relativeTop = targetRect.top - containerRect.top + scrollEl.scrollTop - 14;
      scrollEl.scrollTo({
        top: Math.max(0, relativeTop),
        behavior: 'smooth'
      });
    }
  }

  // ------------------------------------------------------------------------
  // TẠO MỤC LỤC BÊN PHẢI (ON THIS PAGE / TOC)
  // Khớp giao diện GitBook / Docs WibuzStore
  // ------------------------------------------------------------------------
  function buildTableOfContents(targetPanel) {
    if (!tocContainer || !tocList) return;
    tocList.innerHTML = '';
    activeTocEntries = [];

    if (!targetPanel) {
      tocContainer.style.display = 'none';
      return;
    }

    const items = [];

    // TH1: Card bước theo kiểu thẻ (.doc-step-card) như Kuro Mobile, Eleutheria, FAQ
    const stepCards = targetPanel.querySelectorAll('.doc-step-card');
    if (stepCards.length > 0) {
      stepCards.forEach((card, idx) => {
        if (!card.id) {
          card.id = `${targetPanel.id}-step-${idx + 1}`;
        }
        const badge = card.querySelector('.doc-step-badge');
        const h3 = card.querySelector('h3');
        const badgeText = badge ? badge.textContent.trim() : `Bước ${idx + 1}`;
        let titleText = h3 ? h3.textContent.trim() : '';

        // Xóa các tiền tố số nếu h3 đã có sẵn (vd "1. " trong h3 của FAQ)
        titleText = titleText.replace(/^\d+[\.\:\-]\s*/, '');

        let displayLabel = titleText ? `${badgeText}: ${titleText}` : badgeText;
        displayLabel = displayLabel.replace(/^BƯỚC\s+(\d+)/i, 'Bước $1');

        items.push({
          id: card.id,
          el: card,
          title: displayLabel,
          isNested: false
        });
      });
    } else {
      // TH3: GitBook Markdown Panel (Shika, Unicore, Lotus, Shibal, Troubleshooting...)
      const markdown = targetPanel.querySelector('.markdown') || targetPanel;
      const headings = markdown.querySelectorAll('h2, h3');

      headings.forEach((heading, idx) => {
        // Bỏ qua heading nằm trong details/expandable dropdown
        if (heading.closest('.expandable-body')) return;

        if (!heading.id) {
          heading.id = `${targetPanel.id}-heading-${idx + 1}`;
        }

        // Lấy tiêu đề sạch không dính ký tự # của anchor
        const anchor = heading.querySelector('.heading-anchor');
        let title = '';
        if (anchor) {
          const clone = heading.cloneNode(true);
          const a = clone.querySelector('.heading-anchor');
          if (a) a.remove();
          title = clone.textContent.trim();
        } else {
          title = heading.textContent.trim();
        }

        if (!title) return;

        items.push({
          id: heading.id,
          el: heading,
          title: title,
          isNested: heading.tagName.toLowerCase() === 'h3'
        });
      });
    }

    // Nếu không có mục nào, ẩn bảng mục lục để bài viết hiển thị rộng rãi
    if (items.length === 0) {
      tocContainer.style.display = 'none';
      return;
    }

    tocContainer.style.display = '';

    // Render danh sách mục lục
    items.forEach((item, idx) => {
      const li = document.createElement('li');
      li.className = 'docs-toc-item';

      const a = document.createElement('a');
      a.className = 'docs-toc-link' + (item.isNested ? ' is-nested' : '');
      if (idx === 0) a.classList.add('is-active');
      a.href = `#${item.id}`;
      a.textContent = item.title;
      a.title = item.title;

      a.addEventListener('click', (e) => {
        e.preventDefault();
        scrollToElement(item.el);
        tocList.querySelectorAll('.docs-toc-link').forEach(link => link.classList.remove('is-active'));
        a.classList.add('is-active');
      });

      li.appendChild(a);
      tocList.appendChild(li);

      activeTocEntries.push({
        el: item.el,
        linkEl: a
      });
    });
  }

  // ------------------------------------------------------------------------
  // SCROLL-SPY: TỰ ĐỘNG CẬP NHẬT MỤC LỤC THEO VỊ TRÍ ĐANG ĐỌC
  // ------------------------------------------------------------------------
  function updateActiveTocOnScroll() {
    if (!activeTocEntries || activeTocEntries.length === 0) return;
    const isDesktop = window.innerWidth > 992;
    const scrollEl = (isDesktop && (document.getElementById('docsArticleView') || mainContent)) ? (document.getElementById('docsArticleView') || mainContent) : null;
    const containerTop = (isDesktop && scrollEl) ? scrollEl.getBoundingClientRect().top : 0;
    const offset = 80;

    let currentItem = activeTocEntries[0];
    for (let i = 0; i < activeTocEntries.length; i++) {
      const entry = activeTocEntries[i];
      const rect = entry.el.getBoundingClientRect();
      const relativeTop = rect.top - containerTop;
      if (relativeTop <= offset) {
        currentItem = entry;
      } else {
        break;
      }
    }

    if (currentItem && currentItem.linkEl) {
      if (!currentItem.linkEl.classList.contains('is-active')) {
        tocList.querySelectorAll('.docs-toc-link').forEach(l => l.classList.remove('is-active'));
        currentItem.linkEl.classList.add('is-active');
      }
    }
  }

  let scrollTicking = false;
  function handleScrollSpy() {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        updateActiveTocOnScroll();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }

  const articleViewEl = document.getElementById('docsArticleView');
  if (articleViewEl) {
    articleViewEl.addEventListener('scroll', handleScrollSpy, { passive: true });
  }
  if (mainContent) {
    mainContent.addEventListener('scroll', handleScrollSpy, { passive: true });
  }
  window.addEventListener('scroll', handleScrollSpy, { passive: true });

  // Dừng video đang phát khi chuyển bài
  function stopActiveVideo() {
    if (videoFrame && videoFrame.getAttribute('src') && videoFrame.getAttribute('src') !== 'about:blank') {
      videoFrame.src = 'about:blank';
    }
  }

  // Chuyển tab hiển thị tài liệu
  function switchDoc(targetId, navBtn) {
    if (!targetId) return;

    // Tìm panel mục tiêu
    const targetPanel = document.getElementById(targetId);
    if (!targetPanel) return;

    stopActiveVideo();

    // 1. Cập nhật trạng thái Active trên Panels
    articlePanels.forEach(p => p.classList.remove('is-active'));
    targetPanel.classList.add('is-active');
    if (targetId !== 'panel-faq') {
      document.body.classList.remove('features-awaiting-selection');
    }

    // Tự động sinh bảng mục lục các bước bên phải cho bài viết này
    buildTableOfContents(targetPanel);

    // 2. Kích hoạt iframe lazy nếu có
    targetPanel.querySelectorAll('iframe[data-src]').forEach(embed => {
      if (!embed.getAttribute('src') || embed.getAttribute('src') === 'about:blank') {
        embed.src = embed.dataset.src;
      }
    });

    // 3. Nếu là Video Panel, load video YouTube tương ứng
    if (navBtn && navBtn.dataset.video) {
      if (videoTitle) videoTitle.textContent = navBtn.dataset.title || 'Video Hướng Dẫn';
      const navImg = navBtn.querySelector('.docs-nav-icon');
      if (navImg && videoIcon) {
        videoIcon.src = navImg.src;
        videoIcon.alt = navBtn.dataset.tool || 'Tool Icon';
      }
      if (videoFrame) {
        try {
          const videoSource = new URL(navBtn.dataset.video, window.location.href);
          videoSource.searchParams.set('autoplay', '1');
          videoFrame.src = videoSource.href;
        } catch {
          videoFrame.src = navBtn.dataset.video;
        }
      }
    }

    // 4. Cập nhật trạng thái Active trên Sidebar Buttons
    navBtns.forEach(btn => btn.classList.remove('is-active'));
    if (navBtn) {
      navBtn.classList.add('is-active');
    } else {
      // Tìm button tương ứng theo targetId hoặc data-tool
      const matchingBtn = document.querySelector(`.docs-nav-btn[data-target="${targetId}"]`);
      if (matchingBtn) matchingBtn.classList.add('is-active');
    }

    // Đảm bảo nhóm cha không bị thu gọn khi chọn bài
    const currentActiveBtn = navBtn || document.querySelector(`.docs-nav-btn[data-target="${targetId}"]`);
    if (currentActiveBtn) {
      const parentCollapsible = currentActiveBtn.closest('.docs-nav-group.is-collapsible');
      if (parentCollapsible && parentCollapsible.classList.contains('is-collapsed')) {
        parentCollapsible.classList.remove('is-collapsed');
        const parentLabel = parentCollapsible.querySelector('.docs-group-label');
        if (parentLabel) parentLabel.setAttribute('aria-expanded', 'true');
        if (typeof saveCollapsedGroups === 'function') saveCollapsedGroups();
      }
    }

    // 5. Cập nhật Breadcrumbs
    const activeBtn = document.querySelector('.docs-nav-btn.is-active');
    if (activeBtn) {
      const toolTitle = activeBtn.querySelector('.docs-nav-text')
        ? activeBtn.querySelector('.docs-nav-text').textContent.trim()
        : activeBtn.textContent.trim();
      const parentGroup = activeBtn.closest('.docs-nav-group');
      const groupLabel = parentGroup ? parentGroup.querySelector('.docs-group-label') : null;
      const labelTextEl = groupLabel ? groupLabel.querySelector('.docs-group-label-text') : null;
      const rawText = labelTextEl ? labelTextEl.textContent : (groupLabel ? groupLabel.textContent : '');
      const gameTitle = rawText.replace(/[📌🎮🌊🚂⚡🌌📁🛠️🗺️]/g, '').trim() || 'Genshin Impact';

      if (breadcrumbGame) {
        breadcrumbGame.textContent = gameTitle;
        breadcrumbGame.style.display = 'inline';
        const prevSep = breadcrumbGame.previousElementSibling;
        if (prevSep && prevSep.classList.contains('sep')) prevSep.style.display = 'inline';
        const nextSep = breadcrumbGame.nextElementSibling;
        if (nextSep && nextSep.classList.contains('sep')) nextSep.style.display = 'inline';
      }
      if (breadcrumbCurrent) {
        breadcrumbCurrent.textContent = toolTitle;
      }

      // Cập nhật URL Hash / Query để dễ lưu bookmark hoặc chia sẻ link
      const toolId = activeBtn.dataset.tool || targetId.replace('panel-', '');
      if (toolId && history.replaceState) {
        if (toolId === 'faq') {
          // Khi ở trang FAQ mặc định, giữ URL sạch
          history.replaceState({ tool: 'faq' }, '', window.location.pathname);
        } else {
          const newUrl = `${window.location.pathname}?tool=${encodeURIComponent(toolId)}`;
          history.replaceState({ tool: toolId }, '', newUrl);
        }
      }
    }

    // 6. Đóng mobile drawer nếu đang mở
    closeMobileDrawer();

    // 7. Cuộn lên đầu bài viết bên trong khung tài liệu cố định
    const scrollEl = document.getElementById('docsArticleView') || mainContent;
    if (scrollEl) {
      scrollEl.scrollTop = 0;
      if (mainContent && mainContent !== scrollEl) {
        mainContent.scrollTop = 0;
      }
      handleScrollSpy();
    }
  }

  // Gắn sự kiện click cho các nút trong Sidebar
  navBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.dataset.target;
      switchDoc(targetId, btn);
    });
  });

  // Hỗ trợ các thẻ điều hướng nhanh trên trang Chào mừng (Quick Cards)
  document.querySelectorAll('.js-quick-doc-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.dataset.target;
      const matchingBtn = document.querySelector(`.docs-nav-btn[data-target="${targetId}"]`) ||
                          document.querySelector(`.docs-nav-btn[data-tool="${link.dataset.tool}"]`);
      switchDoc(targetId, matchingBtn);
    });
  });

  // Nút đóng Panel (quay về trang FAQ mặc định hoặc đóng video)
  document.querySelectorAll('.panel-close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      stopActiveVideo();
      const defaultTargetBtn = document.querySelector('.docs-nav-btn[data-target="panel-faq"]') ||
                               document.querySelector('.docs-nav-btn');
      if (defaultTargetBtn) {
        switchDoc(defaultTargetBtn.dataset.target, defaultTargetBtn);
      }
    });
  });

  // Nút chuyển nhanh sang trang sửa lỗi (vd: từ Unicore)
  document.querySelectorAll('.js-switch-to-fix').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const fixBtn = document.querySelector('.docs-nav-btn[data-target="panel-trouble-overview"]');
      switchDoc('panel-trouble-overview', fixBtn);
    });
  });

  // Cuộn mượt cho các liên kết neo nội bộ trong cùng bài viết (vd: #phan-2)
  document.querySelectorAll('.js-panel-anchor').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = (anchor.getAttribute('href') || '').replace('#', '');
      const el = targetId ? document.getElementById(targetId) : null;
      if (el) {
        e.preventDefault();
        scrollToElement(el);
      }
    });
  });

  // Hỗ trợ nút Copy trong khối lệnh (.code-block .copy-button)
  document.querySelectorAll('.code-block .copy-button').forEach(btn => {
    btn.addEventListener('click', async () => {
      const block = btn.closest('.code-block');
      const codeEl = block ? block.querySelector('pre code, pre') : null;
      const text = codeEl ? codeEl.textContent.trim() : '';
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const origHtml = btn.innerHTML;
        btn.textContent = '✓ Đã chép';
        setTimeout(() => { btn.innerHTML = origHtml; }, 1600);
      } catch (err) {
        // Fallback silently if clipboard permission is unavailable
      }
    });
  });

  // ------------------------------------------------------------------------
  // TÌM KIẾM TÀI LIỆU NHANH (REALTIME INSTANT FILTER)
  // ------------------------------------------------------------------------
  function handleSearch(query) {
    const q = query.trim().toLowerCase();
    const groups = document.querySelectorAll('.docs-nav-group');

    groups.forEach(group => {
      let visibleInGroup = 0;
      const items = group.querySelectorAll('.docs-nav-btn');

      items.forEach(item => {
        const title = item.textContent.toLowerCase();
        const tool = (item.dataset.tool || '').toLowerCase();
        const videoTitle = (item.dataset.title || '').toLowerCase();

        if (!q || title.includes(q) || tool.includes(q) || videoTitle.includes(q)) {
          item.style.display = 'flex';
          visibleInGroup++;
        } else {
          item.style.display = 'none';
        }
      });

      // Nếu đang tìm kiếm và có item khớp, tự động mở rộng nhóm
      if (q && visibleInGroup > 0 && group.classList.contains('is-collapsible')) {
        group.classList.remove('is-collapsed');
        const lbl = group.querySelector('.docs-group-label');
        if (lbl) lbl.setAttribute('aria-expanded', 'true');
      }

      // Nếu không có item nào khớp trong group, ẩn luôn tiêu đề group
      if (!q || visibleInGroup > 0) {
        group.style.display = 'block';
      } else {
        group.style.display = 'none';
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => handleSearch(e.target.value));

    // Nhấn phím Escape để xóa tìm kiếm
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        searchInput.value = '';
        handleSearch('');
        searchInput.blur();
      }
    });
  }

  // Phím tắt toàn cục: Ctrl + K hoặc / để kích hoạt tìm kiếm
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // ------------------------------------------------------------------------
  // THU GỌN / MỞ RỘNG CÁC NHÓM GAME TRONG SIDEBAR (COLLAPSIBLE GROUPS)
  // ------------------------------------------------------------------------
  const collapsibleGroups = document.querySelectorAll('.docs-nav-group.is-collapsible');

  function initCollapsibleGroups() {
    collapsibleGroups.forEach(group => {
      const label = group.querySelector('.docs-group-label');
      if (!label) return;

      const hasActive = group.querySelector('.docs-nav-btn.is-active');

      // Mặc định: Tất cả các nhóm đều đóng, chỉ mở nếu nhóm chứa nút đang active
      if (hasActive) {
        group.classList.remove('is-collapsed');
        label.setAttribute('aria-expanded', 'true');
      } else {
        group.classList.add('is-collapsed');
        label.setAttribute('aria-expanded', 'false');
      }

      function toggle() {
        const willCollapse = !group.classList.contains('is-collapsed');
        if (willCollapse) {
          group.classList.add('is-collapsed');
          label.setAttribute('aria-expanded', 'false');
        } else {
          group.classList.remove('is-collapsed');
          label.setAttribute('aria-expanded', 'true');
        }
      }

      label.addEventListener('click', (e) => {
        e.preventDefault();
        toggle();
      });

      label.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  initCollapsibleGroups();

  // ------------------------------------------------------------------------
  // DEEP LINKING (Tự động mở bài khi truy cập có ?tool=... hoặc #hash)
  // ------------------------------------------------------------------------
  function normalizeSlug(str) {
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function findMatchingNavBtn(rawTarget) {
    const target = (rawTarget || '').trim().toLowerCase();
    if (!target) return null;

    const btnArr = Array.from(navBtns);
    const targetClean = target.replace(/-\d+$/, '');
    const targetNorm = normalizeSlug(target);

    // 1. Khớp chính xác data-tool (bỏ qua nút placeholder ẩn)
    let match = btnArr.find(btn => !btn.hidden && (btn.dataset.tool || '').toLowerCase() === target);
    if (match) return match;

    // 2. Khớp alias bỏ hậu tố số (vd: ?tool=unistar-11 <-> data-tool="unistar")
    match = btnArr.find(btn => {
      if (btn.hidden) return false;
      const t = (btn.dataset.tool || '').toLowerCase();
      return t && (t.replace(/-\d+$/, '') === targetClean);
    });
    if (match) return match;

    // 3. Khớp theo target ID (vd: panel-shika-pc, panel-feat-waku-alpha)
    match = btnArr.find(btn => {
      if (btn.hidden) return false;
      const tid = (btn.dataset.target || '').toLowerCase();
      return tid === target || tid === `panel-${target}` || tid === `panel-feat-${target}`;
    });
    if (match) return match;

    // 4. Khớp chính xác theo tên hiển thị đã chuẩn hóa slug
    match = btnArr.find(btn => {
      if (btn.hidden) return false;
      const textEl = btn.querySelector('.docs-nav-text');
      const label = textEl ? textEl.textContent : btn.textContent;
      return normalizeSlug(label) === targetNorm;
    });
    if (match) return match;

    // 5. Khớp tiền tố đầu tiên (ưu tiên bản chính, không bị ghi đè bởi bản -mobile/-ios ở sau)
    match = btnArr.find(btn => {
      if (btn.hidden) return false;
      const t = (btn.dataset.tool || '').toLowerCase();
      const textEl = btn.querySelector('.docs-nav-text');
      const labelNorm = normalizeSlug(textEl ? textEl.textContent : btn.textContent);
      return t.startsWith(target) || labelNorm.startsWith(targetNorm);
    });
    if (match) return match;

    // 6. Khớp chứa chuỗi đầu tiên
    return btnArr.find(btn => {
      if (btn.hidden) return false;
      const t = (btn.dataset.tool || '').toLowerCase();
      const text = btn.textContent.toLowerCase();
      return t.includes(target) || text.includes(target);
    }) || null;
  }

  function initDeepLink() {
    const urlParams = new URLSearchParams(window.location.search);
    const rawTarget = urlParams.get('tool') || window.location.hash.replace('#', '');
    const target = rawTarget ? rawTarget.trim().toLowerCase() : '';

    if (target) {
      const matchBtn = findMatchingNavBtn(target);
      if (matchBtn) {
        switchDoc(matchBtn.dataset.target, matchBtn);
        return;
      }
    }

    // Mặc định mở trang Câu hỏi thường gặp (FAQ)
    const defaultBtn = document.querySelector('.docs-nav-btn[data-target="panel-faq"]') ||
                       document.querySelector('.docs-nav-btn.is-active') ||
                       document.querySelector('.docs-nav-btn');
    if (defaultBtn) {
      switchDoc(defaultBtn.dataset.target, defaultBtn);
    }
  }

  // Khởi chạy khi DOM sẵn sàng & hỗ trợ chuyển hash
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDeepLink);
  } else {
    initDeepLink();
  }
  window.addEventListener('hashchange', initDeepLink);
  window.addEventListener('popstate', initDeepLink);

  // ------------------------------------------------------------------------
  // HELPER THU GỌN BẢNG CHỌN MOBILE SAU KHI ĐÃ CHỌN GAME & TOOL/HƯỚNG DẪN
  // ------------------------------------------------------------------------
  window.txMobilePickerCollapse = {
    collapse(gameLabel, itemLabel, iconSrc) {
      const picker = document.getElementById('featMobilePicker');
      if (!picker) return;
      let bar = picker.querySelector('.feat-mobile-collapsed-bar');
      if (!bar) {
        bar = document.createElement('button');
        bar.type = 'button';
        bar.className = 'feat-mobile-collapsed-bar';
        bar.innerHTML =
          '<span class="feat-mobile-collapsed-info">' +
            '<img class="feat-mobile-collapsed-icon" alt="" hidden>' +
            '<span class="feat-mobile-collapsed-text"></span>' +
          '</span>' +
          '<span class="feat-mobile-collapsed-action">🔄 Đổi Game / Tool ▾</span>';
        bar.addEventListener('click', () => {
          window.txMobilePickerCollapse.expand();
        });
        picker.insertBefore(bar, picker.firstChild);
      }

      const iconEl = bar.querySelector('.feat-mobile-collapsed-icon');
      const textEl = bar.querySelector('.feat-mobile-collapsed-text');
      if (iconEl) {
        if (iconSrc) {
          iconEl.src = iconSrc;
          iconEl.hidden = false;
        } else {
          iconEl.hidden = true;
        }
      }
      if (textEl) {
        const cleanGame = (gameLabel || '').trim();
        const cleanItem = (itemLabel || '').trim();
        textEl.textContent = cleanGame && cleanItem && cleanGame !== cleanItem
          ? `${cleanGame} · ${cleanItem}`
          : (cleanItem || cleanGame || 'Đã chọn mục');
      }
      picker.classList.add('is-collapsed');
    },
    expand() {
      const picker = document.getElementById('featMobilePicker');
      if (picker) picker.classList.remove('is-collapsed');
    }
  };

  // ------------------------------------------------------------------------
  // IMAGE LIGHTBOX (Bấm vào ảnh hướng dẫn để phóng to xem rõ)
  // ------------------------------------------------------------------------
  (function initImageLightbox() {
    const IMAGE_SELECTOR = '.docs-article-panel .doc-step-image img, .docs-article-panel .markdown img, .docs-article-panel figure img';
    let overlay = null;
    let stage = null;
    let imgEl = null;
    let captionTextEl = null;
    let zoomBtn = null;
    let prevBodyOverflow = '';

    function ensureLightbox() {
      if (overlay) return overlay;
      overlay = document.createElement('div');
      overlay.id = 'docsImageLightbox';
      overlay.className = 'docs-lightbox-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Xem ảnh phóng to');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML =
        '<div class="docs-lightbox-toolbar">' +
          '<button type="button" class="docs-lightbox-btn zoom-btn" id="docsLightboxZoomBtn">🔍 Phóng to 100%</button>' +
          '<button type="button" class="docs-lightbox-btn close-btn" id="docsLightboxCloseBtn" aria-label="Đóng ảnh" title="Đóng (ESC)">×</button>' +
        '</div>' +
        '<div class="docs-lightbox-stage" id="docsLightboxStage">' +
          '<img class="docs-lightbox-img" id="docsLightboxImg" alt="">' +
        '</div>' +
        '<div class="docs-lightbox-caption">' +
          '<span id="docsLightboxCaptionText"></span>' +
          '<span class="docs-lightbox-hint">Bấm vào ảnh để phóng to 100% • Nhấn ESC hoặc bấm ra ngoài để đóng</span>' +
        '</div>';
      document.body.appendChild(overlay);

      stage = overlay.querySelector('#docsLightboxStage');
      imgEl = overlay.querySelector('#docsLightboxImg');
      captionTextEl = overlay.querySelector('#docsLightboxCaptionText');
      zoomBtn = overlay.querySelector('#docsLightboxZoomBtn');
      const closeBtn = overlay.querySelector('#docsLightboxCloseBtn');

      function setZoom(zoomed) {
        overlay.classList.toggle('is-zoomed', zoomed);
        if (zoomBtn) {
          zoomBtn.textContent = zoomed ? '🔎 Thu gọn' : '🔍 Phóng to 100%';
        }
        if (stage) {
          stage.scrollTop = 0;
          stage.scrollLeft = 0;
        }
      }

      function closeLightbox() {
        if (!overlay || !overlay.classList.contains('is-open')) return;
        overlay.classList.remove('is-open', 'is-zoomed');
        overlay.setAttribute('aria-hidden', 'true');
        if (zoomBtn) zoomBtn.textContent = '🔍 Phóng to 100%';
        document.body.style.overflow = prevBodyOverflow;
      }

      if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
      if (zoomBtn) {
        zoomBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          setZoom(!overlay.classList.contains('is-zoomed'));
        });
      }
      if (imgEl) {
        imgEl.addEventListener('click', (e) => {
          e.stopPropagation();
          setZoom(!overlay.classList.contains('is-zoomed'));
        });
      }
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target === stage) {
          closeLightbox();
        }
      });
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay && overlay.classList.contains('is-open')) {
          closeLightbox();
        }
      });

      overlay._openWith = function (src, alt) {
        prevBodyOverflow = document.body.style.overflow;
        imgEl.src = src;
        imgEl.alt = alt || 'Ảnh hướng dẫn';
        if (captionTextEl) captionTextEl.textContent = alt || '';
        setZoom(false);
        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };

      return overlay;
    }

    document.addEventListener('click', (e) => {
      const targetImg = e.target.closest ? e.target.closest(IMAGE_SELECTOR) : null;
      if (!targetImg || targetImg.closest('a')) return;
      const src = targetImg.currentSrc || targetImg.getAttribute('src');
      if (!src) return;
      e.preventDefault();
      ensureLightbox()._openWith(src, targetImg.getAttribute('alt') || '');
    });
  })();
})();
