(function () {
  'use strict';

  var DHIKR = [
    { text: 'سبحان الله', transliteration: 'Subhan Allah', target: 33 },
    { text: 'الحمد لله', transliteration: 'Alhamdulillah', target: 33 },
    { text: 'لا إله إلا الله', transliteration: 'La ilaha illa Allah', target: 33 },
    { text: 'الله أكبر', transliteration: 'Allahu Akbar', target: 33 },
    { text: 'لا حول ولا قوة إلا بالله العلي العظيم', transliteration: 'La hawla wa la quwwata illa billah al-Aliyy al-Azim', target: 33 },
    { text: 'سبحان الله وبحمده سبحان الله العظيم', transliteration: 'Subhan Allahi wa bihamdihi, Subhan Allahi al-Azim', target: 33 },
    { text: 'أشهد أن لا إله إلا الله وأشهد أن سيدنا محمد رسول الله', transliteration: 'Ashhadu an la ilaha illa Allah, wa ashhadu anna sayyidana Muhammadan rasul Allah', target: 33 },
    { text: 'اللهم صل وسلم وبارك على سيدنا محمد', transliteration: 'Allahumma salli wa sallim wa barik ala sayyidina Muhammad', target: 33 },
    { text: 'اللهم إنك عفو كريم تحب العفو فاعفو عنا', transliteration: 'Allahumma innaka afuwwun karimun tuhibbul-afwa fa\'fu anna', target: 33 },
    { text: 'استغفر الله العظيم وأتوب إليه', transliteration: 'Astaghfirullah al-Azim wa atubu ilayh', target: 33 }
  ];

  var STORAGE_KEY = 'tasbih.state.v1';
  var RING_CIRCUMFERENCE = 282.74;

  var el = {
    dhikrText: document.getElementById('dhikr-text'),
    dhikrTranslit: document.getElementById('dhikr-translit'),
    counter: document.getElementById('counter'),
    count: document.getElementById('count'),
    progress: document.getElementById('progress'),
    progressLabel: document.getElementById('progress-label'),
    reset: document.getElementById('reset'),
    next: document.getElementById('next'),
    toast: document.getElementById('toast')
  };

  var index = 0;
  var count = 0;
  var toastTimer = null;

  function current() {
    return DHIKR[index];
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved && typeof saved.index === 'number' && saved.index >= 0 && saved.index < DHIKR.length) {
        index = Math.floor(saved.index);
      }
      if (saved && typeof saved.count === 'number' && saved.count >= 0) {
        count = Math.min(Math.floor(saved.count), current().target);
      }
    } catch (error) {
      /* a blocked or broken store just means we start fresh */
    }
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        index: index,
        count: count,
        updatedAt: new Date().toISOString()
      }));
    } catch (error) {
      /* private mode or a full store: the app keeps working, it just will not resume */
    }
  }

  function haptic() {
    try {
      if (window.navigator && typeof window.navigator.vibrate === 'function') {
        window.navigator.vibrate(10);
      }
    } catch (error) {
      /* iOS Safari has no vibration: tap silently */
    }
  }

  function render() {
    var dhikr = current();
    var ratio = dhikr.target > 0 ? count / dhikr.target : 0;
    if (ratio < 0) ratio = 0;
    if (ratio > 1) ratio = 1;

    el.dhikrText.textContent = dhikr.text;
    el.dhikrTranslit.textContent = dhikr.transliteration;
    el.count.textContent = String(count);
    el.progressLabel.textContent = count + ' of ' + dhikr.target;
    el.progress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    el.counter.setAttribute('aria-label', dhikr.transliteration + ', ' + count + ' of ' + dhikr.target + '. Count');
  }

  function showToast() {
    el.toast.classList.add('show');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.toast.classList.remove('show');
    }, 2200);
  }

  function increment() {
    var dhikr = current();
    if (count + 1 >= dhikr.target) {
      count = dhikr.target;
      render();
      save();
      haptic();
      showToast();
      return;
    }
    count += 1;
    render();
    save();
    haptic();
  }

  function reset() {
    count = 0;
    render();
    save();
    haptic();
  }

  function next() {
    index = (index + 1) % DHIKR.length;
    count = 0;
    render();
    save();
    haptic();
  }

  el.counter.addEventListener('click', increment);
  el.reset.addEventListener('click', reset);
  el.next.addEventListener('click', next);

  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') save();
  });

  load();
  render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {
        /* offline support is a bonus; the app still runs online */
      });
    });
  }
})();
