(() => {
  'use strict';

  /**
   * Поиск и фильтрация вопросов в разделе FAQ.
   */
  const initFaqExplorer = () => {
    const faqItems = Array.from(
      document.querySelectorAll('.faq-item[data-category]')
    );
    if (!faqItems.length) {
      return;
    }

    const searchInput = document.getElementById('faq-search');
    const filterButtons = Array.from(
      document.querySelectorAll('.faq-filter-btn[data-category]')
    );
    const countEl = document.getElementById('faq-count');
    const emptyEl = document.getElementById('faq-empty');
    const toggleAllBtn = document.getElementById('faq-toggle-all');
    const resetBtn = document.getElementById('faq-reset-btn');

    const indexedItems = faqItems.map((item) => {
      const detail =
        item.tagName === 'DETAILS' ? item : item.querySelector('details');
      const normalizedText = (item.textContent || '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      const rawCategory = (item.dataset.category || '').trim().toLowerCase();

      return {
        item,
        detail,
        normalizedText,
        categories: rawCategory ? rawCategory.split(/\s+/) : [],
        rawCategory
      };
    });

    let activeCategory = 'all';
    const initiallyActiveBtn = filterButtons.find(
      (btn) =>
        btn.getAttribute('aria-pressed') === 'true' ||
        btn.classList.contains('is-active')
    );
    if (initiallyActiveBtn && initiallyActiveBtn.dataset.category) {
      activeCategory = initiallyActiveBtn.dataset.category.trim().toLowerCase();
    }

    const syncFilterButtons = () => {
      filterButtons.forEach((btn) => {
        const btnCategory = (btn.dataset.category || 'all').trim().toLowerCase();
        const isActive = btnCategory === activeCategory;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        btn.classList.toggle('is-active', isActive);
      });
    };

    const getVisibleDetails = () =>
      indexedItems
        .filter((entry) => !entry.item.hidden && entry.detail)
        .map((entry) => entry.detail);

    const syncToggleAllButton = () => {
      if (!toggleAllBtn) {
        return;
      }

      const visibleDetails = getVisibleDetails();
      const allExpanded =
        visibleDetails.length > 0 &&
        visibleDetails.every((detail) => detail.open);

      toggleAllBtn.textContent = allExpanded ? 'Свернуть все' : 'Развернуть все';
      toggleAllBtn.setAttribute('aria-expanded', allExpanded ? 'true' : 'false');
      toggleAllBtn.disabled = visibleDetails.length === 0;
    };

    const applyFilter = () => {
      const query = searchInput
        ? searchInput.value.trim().replace(/\s+/g, ' ').toLowerCase()
        : '';

      let visibleCount = 0;

      indexedItems.forEach((entry) => {
        const matchesCategory =
          activeCategory === 'all' ||
          entry.rawCategory === activeCategory ||
          entry.categories.includes(activeCategory);
        const matchesQuery =
          query === '' || entry.normalizedText.includes(query);
        const isVisible = matchesCategory && matchesQuery;

        entry.item.hidden = !isVisible;
        if (isVisible) {
          visibleCount += 1;
        }
      });

      if (countEl) {
        countEl.textContent =
          'Показано вопросов: ' + visibleCount + ' из ' + indexedItems.length;
      }

      if (emptyEl) {
        emptyEl.hidden = visibleCount > 0;
      }

      syncToggleAllButton();
    };

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
      searchInput.addEventListener('search', applyFilter);
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = (btn.dataset.category || 'all').trim().toLowerCase();
        syncFilterButtons();
        applyFilter();
      });
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        const visibleDetails = getVisibleDetails();
        if (!visibleDetails.length) {
          return;
        }

        const shouldExpand = !visibleDetails.every((detail) => detail.open);
        visibleDetails.forEach((detail) => {
          detail.open = shouldExpand;
        });
        syncToggleAllButton();
      });
    }

    indexedItems.forEach((entry) => {
      if (entry.detail) {
        entry.detail.addEventListener('toggle', syncToggleAllButton);
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
        }
        activeCategory = 'all';
        syncFilterButtons();
        applyFilter();

        if (searchInput && emptyEl && emptyEl.contains(resetBtn)) {
          searchInput.focus();
        }
      });
    }

    syncFilterButtons();
    applyFilter();
  };

  /**
   * Просмотр скриншотов инструкции в крупном окне (<dialog id="image-lightbox">).
   */
  const initImageLightbox = () => {
    const lightbox = document.getElementById('image-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const zoomButtons = Array.from(document.querySelectorAll('.guide-zoom-btn'));

    if (!lightbox || !lightboxImg || !zoomButtons.length) {
      return;
    }

    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');

    const closeLightbox = () => {
      if (typeof lightbox.close === 'function') {
        if (lightbox.open) {
          lightbox.close();
        }
      } else {
        lightbox.removeAttribute('open');
      }
    };

    zoomButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const innerImg = btn.querySelector('img');
        const fullSrc = (
          btn.dataset.fullSrc ||
          (innerImg
            ? innerImg.dataset.fullSrc || innerImg.getAttribute('src') || ''
            : '')
        ).trim();

        if (!fullSrc) {
          return;
        }

        try {
          const parsedUrl = new URL(fullSrc, window.location.href);
          if (
            parsedUrl.origin !== window.location.origin ||
            !/^https?:$/i.test(parsedUrl.protocol)
          ) {
            return;
          }
        } catch {
          return;
        }

        const caption =
          btn.dataset.caption ||
          (innerImg
            ? innerImg.dataset.caption || innerImg.getAttribute('alt') || ''
            : '') ||
          btn.getAttribute('aria-label') ||
          '';

        const altText =
          (innerImg && innerImg.getAttribute('alt')) ||
          caption ||
          'Скриншот инструкции';

        lightboxImg.src = fullSrc;
        lightboxImg.alt = altText;

        const imgWidth = innerImg && innerImg.getAttribute('width');
        const imgHeight = innerImg && innerImg.getAttribute('height');
        if (imgWidth && imgHeight) {
          lightboxImg.setAttribute('width', imgWidth);
          lightboxImg.setAttribute('height', imgHeight);
        } else {
          lightboxImg.removeAttribute('width');
          lightboxImg.removeAttribute('height');
        }

        if (lightboxCaption) {
          lightboxCaption.textContent = caption;
        }

        if (typeof lightbox.showModal === 'function') {
          if (!lightbox.open) {
            lightbox.showModal();
          }
        } else {
          lightbox.setAttribute('open', '');
        }
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  };

  /**
   * Счётчик чек-листа готовности перед отправкой ссылки.
   */
  const initGuideChecklist = () => {
    const checklist = document.getElementById('guide-checklist');
    if (!checklist) {
      return;
    }

    const statusEl = document.getElementById('checklist-status');

    const getCheckboxes = () =>
      Array.from(checklist.querySelectorAll('.check-input')).filter(
        (el) => el instanceof HTMLInputElement && el.type === 'checkbox'
      );

    const updateStatus = () => {
      const checkboxes = getCheckboxes();
      const total = checkboxes.length;
      if (!total) {
        return;
      }

      const completed = checkboxes.filter((checkbox) => checkbox.checked).length;
      const isReady = completed === total;

      if (statusEl) {
        statusEl.textContent = 'Готовность: ' + completed + ' из ' + total;
        statusEl.classList.toggle('is-ready', isReady);
      }

      checklist.classList.toggle('is-ready', isReady);
    };

    checklist.addEventListener('change', (event) => {
      if (
        event.target instanceof Element &&
        event.target.classList.contains('check-input')
      ) {
        updateStatus();
      }
    });

    window.addEventListener('pageshow', updateStatus);
    updateStatus();
  };

  /**
   * Копирование текста по кнопке (.copy-btn[data-copy-text]).
   */
  const initCopyButtons = () => {
    const copyButtons = Array.from(
      document.querySelectorAll('.copy-btn[data-copy-text]')
    );
    if (!copyButtons.length) {
      return;
    }

    const originalLabels = new WeakMap();
    const resetTimers = new WeakMap();

    const copyToClipboard = async (text) => {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch {
          // Резервный способ ниже.
        }
      }

      const helperField = document.createElement('textarea');
      helperField.value = text;
      helperField.setAttribute('readonly', '');
      helperField.className = 'visually-hidden';
      document.body.appendChild(helperField);
      helperField.focus({ preventScroll: true });
      helperField.select();
      helperField.setSelectionRange(0, text.length);

      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }

      helperField.remove();
      return copied;
    };

    copyButtons.forEach((btn) => {
      originalLabels.set(btn, btn.textContent || '');

      btn.addEventListener('click', async () => {
        const textToCopy = btn.dataset.copyText || '';
        if (!textToCopy) {
          return;
        }

        const originalLabel = originalLabels.get(btn) || '';
        const copied = await copyToClipboard(textToCopy);
        if (!copied) {
          return;
        }

        const existingTimer = resetTimers.get(btn);
        if (existingTimer) {
          clearTimeout(existingTimer);
        }

        btn.textContent = 'Скопировано';
        btn.classList.add('is-copied');

        const timerId = window.setTimeout(() => {
          btn.textContent = originalLabel;
          btn.classList.remove('is-copied');
          resetTimers.delete(btn);
        }, 1800);

        resetTimers.set(btn, timerId);
      });
    });
  };

  /**
   * Интерактивный калькулятор сгоревших вечерних контактов (CPA) на info.html.
   */
  const initCpaCalculator = () => {
    const dailyInput = document.getElementById('calc-daily-chats');
    const checkInput = document.getElementById('calc-avg-check');
    const delayedInput = document.getElementById('calc-delayed-chats');
    const dailyOut = document.getElementById('calc-daily-chats-val');
    const checkOut = document.getElementById('calc-avg-check-val');
    const delayedOut = document.getElementById('calc-delayed-chats-val');
    const savedHoursOut = document.getElementById('calc-saved-hours');
    const savedDaysOut = document.getElementById('calc-saved-days');
    const savedOrdersOut = document.getElementById('calc-saved-orders');
    const paybackOrdersOut = document.getElementById('calc-payback-orders');
    const paybackDaysOut = document.getElementById('calc-payback-days');

    if (!dailyInput || !checkInput || !delayedInput || !savedHoursOut) {
      return;
    }

    const formatRub = (num) =>
      Math.round(num)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';

    const pluralRu = (n, one, few, many) => {
      const abs = Math.abs(Math.round(n));
      const mod100 = abs % 100;
      if (mod100 >= 11 && mod100 <= 19) return many;
      const mod10 = abs % 10;
      if (mod10 === 1) return one;
      if (mod10 >= 2 && mod10 <= 4) return few;
      return many;
    };

    let interactedSent = false;
    const notifyCalcInteract = () => {
      if (interactedSent) return;
      interactedSent = true;
      try {
        window.fetch('https://immensurable-paleaceous-marcella.ngrok-free.dev/api/track_visit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
          body: JSON.stringify({
            page: window.location.pathname || '/info.html',
            event: 'calc_interact',
            target: '#calculator',
            referrer: (document.referrer || '').slice(0, 240),
            utm: (window.location.search || '').slice(0, 180),
          }),
          keepalive: true,
        }).catch(() => {});
      } catch (_err) {}
    };

    const updateCalc = (fromUser) => {
      const daily = Math.max(5, Math.min(150, Number(dailyInput.value) || 25));
      const avgCheck = Math.max(1000, Math.min(50000, Number(checkInput.value) || 4500));
      const delayedMax = Math.min(50, daily);
      delayedInput.max = String(delayedMax);

      let delayed = Math.max(1, Number(delayedInput.value) || 6);
      if (delayed > delayedMax) {
        delayed = delayedMax;
        delayedInput.value = String(delayed);
      }

      const savedHours = Math.max(1, Math.round((daily * 0.75 * 3 * 30) / 60));
      const workDaysNum = savedHours / 8;
      const workDaysStr = workDaysNum.toFixed(1).replace('.', ',');
      const delayedMonth = delayed * 30;
      const ordersLow = Math.max(1, Math.round(delayedMonth * 0.08));
      const ordersHigh = Math.max(ordersLow + 1, Math.round(delayedMonth * 0.14));
      const ordersMid = (ordersLow + ordersHigh) / 2;
      const paybackOrders = Math.max(1, Math.ceil(6490 / avgCheck));
      const paybackDays = Math.max(1, Math.min(30, Math.round((paybackOrders / Math.max(1, ordersMid)) * 30)));

      if (dailyOut) {
        dailyOut.textContent = daily + ' ' + pluralRu(daily, 'чат', 'чата', 'чатов');
      }
      if (checkOut) {
        checkOut.textContent = formatRub(avgCheck);
      }
      if (delayedOut) {
        delayedOut.textContent = delayed + ' ' + pluralRu(delayed, 'чат', 'чата', 'чатов');
      }
      savedHoursOut.textContent = '~' + savedHours + ' ч/мес';
      if (savedDaysOut) {
        savedDaysOut.textContent = '≈ ' + workDaysStr + ' ' + pluralRu(Math.floor(workDaysNum), 'рабочий день', 'рабочих дня', 'рабочих дней') + ' без телефона';
      }
      if (savedOrdersOut) {
        savedOrdersOut.textContent = ordersLow + '–' + ordersHigh;
      }
      if (paybackOrdersOut) {
        paybackOrdersOut.textContent = 'с ' + paybackOrders + ' ' + pluralRu(paybackOrders, 'заказа', 'заказов', 'заказов');
      }
      if (paybackDaysOut) {
        paybackDaysOut.textContent = 'ориентир ' + paybackDays + ' ' + pluralRu(paybackDays, 'день', 'дня', 'дней');
      }

      if (fromUser) {
        notifyCalcInteract();
      }
    };

    dailyInput.addEventListener('input', () => updateCalc(true));
    checkInput.addEventListener('input', () => updateCalc(true));
    delayedInput.addEventListener('input', () => updateCalc(true));
    updateCalc(false);
  };

  /**
   * Лёгкий честный счётчик визитов и кликов по кнопкам перехода в Telegram/ЛК.
   */
  const initVisitTracking = () => {
    const endpoint = 'https://immensurable-paleaceous-marcella.ngrok-free.dev/api/track_visit';
    const sendBeacon = (eventName, targetLabel) => {
      try {
        const payload = JSON.stringify({
          page: window.location.pathname || '/info.html',
          event: eventName,
          target: targetLabel || '',
          referrer: (document.referrer || '').slice(0, 240),
          utm: (window.location.search || '').slice(0, 180),
        });
        window.fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      } catch (_err) {}
    };

    sendBeacon('page_view', '');

    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (
        href.includes('t.me/avito_deployer_bot') ||
        href.includes('t.me/chc332') ||
        href.includes('index.html') ||
        href === '#pricing' ||
        href === '#calculator'
      ) {
        link.addEventListener('click', () => {
          sendBeacon('cta_click', href.slice(0, 140));
        });
      }
    });
  };

  const initReferralTracking = () => {
    try {
      const qp = new URLSearchParams(window.location.search || '');
      const raw = (qp.get('ref') || qp.get('start') || '').trim();
      const cleanRefFromUrl = raw.replace(/^ref_/, '').trim();
      const storedRef = (localStorage.getItem('majorka_ref') || '').trim();
      const isClientRefView = Boolean(
        (raw && cleanRefFromUrl && /^[A-Za-z0-9_:-]{1,64}$/.test(cleanRefFromUrl))
        || (storedRef && /^[A-Za-z0-9_:-]{1,64}$/.test(storedRef))
      );

      if (raw && cleanRefFromUrl && /^[A-Za-z0-9_:-]{1,64}$/.test(cleanRefFromUrl)) {
        localStorage.setItem('majorka_ref', cleanRefFromUrl);
      }

      if (isClientRefView) {
        const partnersSec = document.getElementById('partners');
        if (partnersSec) {
          partnersSec.hidden = true;
        }
        document.querySelectorAll('a[href="#partners"]').forEach((navEl) => {
          navEl.hidden = true;
          navEl.style.display = 'none';
        });
        const pricingFilterBtn = document.querySelector('.faq-filter-btn[data-category="pricing"]');
        if (pricingFilterBtn) {
          pricingFilterBtn.textContent = 'Тарифы';
        }
        document.querySelectorAll('.faq-item').forEach((faqEl) => {
          const sum = faqEl.querySelector('.faq-question');
          const ans = faqEl.querySelector('.faq-answer p');
          if (sum && /партнёр|авитолог/i.test(sum.textContent || '')) {
            sum.textContent = 'Как устроен возврат средств в течение 24 часов?';
            if (ans) {
              ans.textContent = 'Если в первые сутки пробного периода вы поймёте, что сервис не подходит вашему магазину, напишите в поддержку @chc332 — мы вернём 100% оплаты без лишних вопросов.';
            }
          }
        });
      }

      const savedRef = (localStorage.getItem('majorka_ref') || '').trim();
      if (!savedRef || !/^[A-Za-z0-9_:-]{1,64}$/.test(savedRef)) {
        return;
      }

      document.querySelectorAll('a[href]').forEach((link) => {
        const rawHref = (link.getAttribute('href') || '').trim();
        if (!rawHref) return;
        if (rawHref.startsWith('https://t.me/avito_deployer_bot')) {
          if (!rawHref.includes('start=')) {
            const sep = rawHref.includes('?') ? '&' : '?';
            link.setAttribute('href', rawHref + sep + 'start=ref_' + encodeURIComponent(savedRef));
            return;
          }
          if (/([?&])start=demo(&|$)/i.test(rawHref)) {
            link.setAttribute('href', rawHref.replace(/([?&])start=demo(?=&|$)/i, '$1start=ref_' + encodeURIComponent(savedRef)));
            return;
          }
        }
        if (/^(?:\.\/)?index\.html(?:\?.*)?(?:#.*)?$|^https:\/\/majorka\.online\/(?:index\.html)?(?:\?.*)?(?:#.*)?$/i.test(rawHref) && !rawHref.includes('ref=')) {
          const hashIdx = rawHref.indexOf('#');
          const basePart = hashIdx >= 0 ? rawHref.slice(0, hashIdx) : rawHref;
          const hashPart = hashIdx >= 0 ? rawHref.slice(hashIdx) : '';
          const sep = basePart.includes('?') ? '&' : '?';
          link.setAttribute('href', basePart + sep + 'ref=' + encodeURIComponent(savedRef) + hashPart);
        }
      });
    } catch (_err) {}
  };

  /**
   * Публичный интерактивный «Зеркальный Двойник» (10-сек тест на любом товаре без регистрации и СМС).
   */
  const initTwinDemo = () => {
    const itemInput = document.getElementById('twin-item-input');
    const qInput = document.getElementById('twin-question-input');
    const runBtn = document.getElementById('twin-run-btn');
    const replyBox = document.getElementById('twin-reply-box');
    const statusLbl = document.getElementById('twin-status-label');
    const itemBadge = document.getElementById('twin-item-badge');
    if (!itemInput || !qInput || !runBtn || !replyBox) {
      return;
    }

    document.querySelectorAll('.twin-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        qInput.value = chip.getAttribute('data-q') || chip.textContent || '';
        qInput.focus();
      });
    });

    runBtn.addEventListener('click', async () => {
      const listingVal = (itemInput.value || '').trim();
      const qVal = (qInput.value || '').trim() || 'Здравствуйте! В наличии? Торг уместен?';
      if (!listingVal) {
        if (statusLbl) statusLbl.textContent = 'Укажите название товара или ссылку Авито';
        itemInput.focus();
        return;
      }
      runBtn.disabled = true;
      const origText = runBtn.textContent;
      runBtn.textContent = 'Менеджер пишет ответ...';
      if (statusLbl) statusLbl.textContent = 'Загружаем товар и подбираем ответ...';

      try {
        const res = await window.fetch('https://immensurable-paleaceous-marcella.ngrok-free.dev/api/public_twin_demo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
          body: JSON.stringify({ listing_url_or_title: listingVal, question: qVal }),
        });
        const data = await res.json();
        if (data && data.success && data.reply) {
          replyBox.textContent = data.reply;
          if (statusLbl) statusLbl.textContent = 'Живой ответ за ' + (data.latency_sec || '1.2') + ' сек';
          if (itemBadge) {
            itemBadge.textContent = data.item_title + (data.item_price ? ' · ' + data.item_price : '');
          }
        } else {
          replyBox.textContent = (data && data.error) || 'Не удалось получить ответ, попробуйте ещё раз.';
          if (statusLbl) statusLbl.textContent = 'Попробуйте повторить';
        }
      } catch (_err) {
        replyBox.textContent = 'Проверьте соединение или протестируйте напрямую в @avito_deployer_bot.';
        if (statusLbl) statusLbl.textContent = 'Временная задержка связи';
      } finally {
        runBtn.disabled = false;
        runBtn.textContent = origText;
      }
    });
  };

  const init = () => {
    initReferralTracking();
    initFaqExplorer();
    initImageLightbox();
    initGuideChecklist();
    initCopyButtons();
    initCpaCalculator();
    initTwinDemo();
    initVisitTracking();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
