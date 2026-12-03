(() => {
  'use strict';

  const rooms = [
    {
      id: 'a', name: '奶油绘本', english: 'CREAM STORYBOOK', href: './version-a/',
      copy: '奶油色、圆滚滚的窗框，和小八一起把晚饭翻成温柔的一页。'
    },
    {
      id: 'b', name: '暖灯食堂', english: 'WARM LIGHT DINER', href: './version-b/',
      copy: '窗外城市还没睡，窗内热汤已经上桌，为晚归的人留一盏灯。'
    },
    {
      id: 'c', name: '生活手帐', english: 'EVERYDAY JOURNAL', href: './version-c/',
      copy: '把菜单、照片和粗茶淡饭的小事贴进纸页，认真收藏普通的一天。'
    },
    {
      id: 'd', name: '像素小食堂', english: 'PIXEL SUPPER CLUB', href: './version-d/',
      copy: '按下开始键，走进昼夜不打烊的像素小馆，今晚也由你开局。'
    },
    {
      id: 'e', name: '今晚开映', english: 'DINNER AT THE MOVIES', href: './version-e/',
      copy: '放下手机，灯光渐暗，一顿好饭就是今晚最值得期待的正片。'
    },
    {
      id: 'f', name: '玻璃花房', english: 'THE GLASSHOUSE', href: './version-f/',
      copy: '阳光穿过玻璃和叶子，在满屋绿意里，把这一餐慢慢吃完。'
    },
    {
      id: 'g', name: '街角便利食堂', english: 'THE CORNER STORE', href: './version-g/',
      copy: '不用走远，也不必隆重，街角亮着灯的便利食堂总有熟悉味道。'
    },
    {
      id: 'h', name: '立体折叠屋', english: 'A LITTLE FOLDING HOME', href: './version-h/',
      copy: '折起屋顶，摆好桌椅，用纸张的棱角搭出一顿晚饭的小小家。'
    }
  ];

  const tabs = rooms.map((room) => document.querySelector(`.room-select[data-room="${room.id}"]`));
  const panels = rooms.map((room) => document.querySelector(`.preview-room[data-panel="${room.id}"]`));
  const stage = document.querySelector('.room-stage[data-stage]');
  const stageCount = document.querySelector('#stage-count');
  const stageKicker = document.querySelector('#stage-kicker');
  const stageTitle = document.querySelector('#stage-title');
  const stageCopy = document.querySelector('#stage-copy');
  const enterRoom = document.querySelector('#enter-room');
  const enterLabel = document.querySelector('#enter-label');
  const randomButton = document.querySelector('#random-room');
  const randomResult = document.querySelector('#random-result');
  const randomMessage = document.querySelector('#random-message');
  const randomLink = document.querySelector('#random-link');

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
    if (stageCount) stageCount.textContent = `${String(nextIndex + 1).padStart(2, '0')} — 08`;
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

  function randomIndex() {
    try {
      if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
        const value = new Uint32Array(1);
        const ceiling = Math.floor(0x100000000 / rooms.length) * rooms.length;
        do {
          window.crypto.getRandomValues(value);
        } while (value[0] >= ceiling);
        let index = value[0] % rooms.length;
        if (index === activeIndex) index = (index + 1 + (value[0] % (rooms.length - 1))) % rooms.length;
        return index;
      }
    } catch (_) {
      // Local-file browsers may restrict cryptographic randomness.
    }
    const offset = 1 + Math.floor(Math.random() * (rooms.length - 1));
    return (activeIndex + offset) % rooms.length;
  }

  if (randomButton && randomResult && randomMessage && randomLink) {
    randomButton.addEventListener('click', () => {
      const index = randomIndex();
      const room = rooms[index];
      selectRoom(index, { reveal: true });
      randomMessage.textContent = `今晚抽到 ${room.id.toUpperCase()} 号「${room.name}」，要去看看吗？`;
      randomLink.href = roomUrl(room);
      randomLink.querySelector('span').textContent = `去${room.name}`;
      randomLink.setAttribute('aria-label', `进入随机选中的${room.name}`);
      randomResult.hidden = false;
    });

    randomLink.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.location.assign(randomLink.href);
    });
  }

  selectRoom(activeIndex);
})();
