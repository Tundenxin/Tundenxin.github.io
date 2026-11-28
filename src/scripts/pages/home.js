(function () {
  // ==========================================
  // BỘ LỌC TỪNG GAME & TÌM KIẾM TOOL WIBUZSTORE
  // ==========================================
  (function initGameCatalog() {
    const gameTabs = document.querySelectorAll(".game-tab-btn");
    const gameSections = document.querySelectorAll(".game-group-section");
    const searchInput = document.getElementById("shopToolSearchInput");
    const clearBtn = document.getElementById("clearSearchBtn");
    const noResults = document.getElementById("shopNoResults");

    let activeGame = "all";

    function filterShopTools() {
      const query = (searchInput ? searchInput.value : "").toLowerCase().trim();
      if (clearBtn) clearBtn.hidden = !query;

      let totalVisibleCards = 0;

      gameSections.forEach(section => {
        const sectionGameKey = section.dataset.gameKey;
        const matchesGameTab = (activeGame === "all" || activeGame === sectionGameKey);

        const cards = section.querySelectorAll(".tool-card");
        let visibleInThisSection = 0;

        cards.forEach(card => {
          const toolName = (card.dataset.toolName || "").toLowerCase();
          const titleEl = card.querySelector("h3");
          const titleText = titleEl ? titleEl.textContent.toLowerCase() : "";
          const copyEl = card.querySelector(".tool-copy");
          const copyText = copyEl ? copyEl.textContent.toLowerCase() : "";

          const matchesSearch = !query || 
            toolName.includes(query) || 
            titleText.includes(query) || 
            copyText.includes(query) || 
            sectionGameKey.includes(query);

          if (matchesGameTab && matchesSearch) {
            card.classList.remove("is-hidden");
            visibleInThisSection++;
            totalVisibleCards++;
          } else {
            card.classList.add("is-hidden");
          }
        });

        if (matchesGameTab && visibleInThisSection > 0) {
          section.classList.remove("is-hidden");
        } else {
          section.classList.add("is-hidden");
        }
      });

      if (noResults) {
        noResults.hidden = (totalVisibleCards > 0);
      }
    }

    gameTabs.forEach(btn => {
      btn.addEventListener("click", () => {
        gameTabs.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeGame = btn.dataset.filterGame || "all";
        filterShopTools();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", filterShopTools);
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        filterShopTools();
        searchInput.focus();
      });
    }
  })();

  // ==========================================
  // CUỘN MƯỢT XUỐNG KHO TOOL GAME (GO TO STORE)
  // ==========================================
  (function initGoToStoreScroll() {
    function scrollToTools(e) {
      const target = document.getElementById('tools');
      if (!target) return;
      if (e) e.preventDefault();
      const navPadding = parseInt(window.getComputedStyle(document.body).paddingTop, 10) || 76;
      const targetTop = target.getBoundingClientRect().top + window.pageYOffset - (navPadding + 10);
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: 'smooth'
      });
      if (history.pushState) {
        history.pushState(null, '', '#tools');
      }
    }

    const storeBtn = document.getElementById('heroGoStoreBtn') || document.querySelector('.shika-btn-store');
    if (storeBtn) {
      storeBtn.addEventListener('click', scrollToTools);
    }

    // Hỗ trợ các liên kết trỏ đến #tools trên trang chủ
    const toolLinks = document.querySelectorAll('a[href="#tools"], a[href="#tools-pc"]');
    toolLinks.forEach(link => {
      if (link !== storeBtn) {
        link.addEventListener('click', scrollToTools);
      }
    });
  })();
})();
