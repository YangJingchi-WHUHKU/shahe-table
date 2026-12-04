(async () => {
  'use strict';

  const rooms = [
    {
      id: 'a', name: '奶油绘本', english: 'CREAM STORYBOOK', href: './version-a/',
      copy: '奶油色、圆角窗框，以及小八主题装饰。'
    },
    {
      id: 'c', name: '生活手帐', english: 'EVERYDAY JOURNAL', href: './version-c/',
      copy: '手帐式布局，集中查看菜单、食材和餐食记录。'
    }
  ];

  if (window.ShaheOrderSync && typeof window.ShaheOrderSync.capturePairHash === 'function') {
    try {
      await window.ShaheOrderSync.capturePairHash();
    } catch (error) {
      // Pairing failures stay unconnected; room navigation and local demos still work.
    }
  }

  const requestedVersion = /^#version-(a|c)$/.exec(window.location.hash);
  const choose = new URLSearchParams(window.location.search).get('choose') === '1';

  if (requestedVersion || !choose) {
    if (window.__themeRedirectPending) return;
    const version = requestedVersion ? requestedVersion[1] : (Math.random() < 0.5 ? 'a' : 'c');
    const target = `./version-${version}/`;
    window.location.replace(window.location.protocol === 'file:' ? `${target}index.html` : target);
    return;
  }

  const tabs = rooms.map((room) => document.querySelector(`.room-select[data-room="${room.id}"]`));
  const panels = rooms.map((room) => document.querySelector(`.preview-room[data-panel="${room.id}"]`));
  const stage = document.querySelector('.room-stage[data-stage]');
  const stageCount = document.querySelector('#stage-count');
  const stageKicker = document.querySelector('#stage-kicker');
  const stageTitle = document.querySelector('#stage-title');
  const stageCopy = document.querySelector('#stage-copy');
  const enterRoom = document.querySelector('#enter-room');
  const enterLabel = document.querySelector('#enter-label');

  if (!stage || tabs.some((tab) => !tab) || panels.some((panel) => !panel)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));

  function roomUrl(room) {
    return new URL(room.href, window.location.href).href;
  }

  function selectRoom(index, options = {}) {
    const nextIndex = (index + rooms.length) % rooms.length;
    const room = rooms[nextIndex];
    activeIndex = nextIndex;

    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === nextIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel, panelIndex) => {
      panel.hidden = panelIndex !== nextIndex;
    });

    stage.dataset.stage = room.id;
    stage.setAttribute('aria-label', `当前房间：${room.name}的风格预览`);
    if (stageCount) stageCount.textContent = `${String(nextIndex + 1).padStart(2, '0')} — 02`;
    if (stageKicker) stageKicker.textContent = `${room.id.toUpperCase()} / ${room.english}`;
    if (stageTitle) stageTitle.textContent = room.name;
    if (stageCopy) stageCopy.textContent = room.copy;
    if (enterRoom) {
      enterRoom.href = roomUrl(room);
      enterRoom.setAttribute('aria-label', `走进${room.name}`);
    }
    if (enterLabel) enterLabel.textContent = `走进${room.name}`;

    if (options.focus) tabs[nextIndex].focus({ preventScroll: true });
    if (options.reveal) {
      tabs[nextIndex].scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: reducedMotion.matches ? 'auto' : 'smooth'
      });
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectRoom(index, { reveal: true }));
    tab.addEventListener('keydown', (event) => {
      let nextIndex;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = activeIndex + 1;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = activeIndex - 1;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = rooms.length - 1;
      if (nextIndex === undefined) return;
      event.preventDefault();
      selectRoom(nextIndex, { focus: true, reveal: true });
    });
  });

  selectRoom(activeIndex);
})();
