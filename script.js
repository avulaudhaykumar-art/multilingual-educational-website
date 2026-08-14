const scenes = [

  {
    id: 0,
    dur: 10000,

    enter: () => show(0),

    sentences: [
      {
        t: "Welcome to the video presentation module.",
        r: 0.9,
        p: 1.0
      },

      {
        t: "In this introduction slide, we will review our core goal configurations.",
        r: 0.9,
        p: 1.0
      }
    ]
  },

  {
    id: 1,
    dur: 11000,

    enter: () => show(1),

    sentences: [
      {
        t: "Every card panel acts as a placeholder for technical concepts.",
        r: 0.9,
        p: 1.0
      },

      {
        t: "The highlighted box in the center features critical takeaways effortlessly.",
        r: 0.88,
        p: 1.05
      }
    ]
  },

  {
    id: 2,
    dur: 11000,

    enter: () => show(2),

    sentences: [
      {
        t: "Grid architectures let you view example data next to quick tips simultaneously.",
        r: 0.9,
        p: 1.0
      }
    ]
  },

  {
    id: 3,
    dur: 9000,

    enter: () => show(3),

    sentences: [
      {
        t: "Now we transition smoothly over into Part Two of the masterclass outline.",
        r: 0.9,
        p: 1.0
      }
    ]
  },

  {
    id: 4,
    dur: 11000,

    enter: () => show(4),

    sentences: [
      {
        t: "You can create as many slides as you want by extending this scenes data grid array object.",
        r: 0.9,
        p: 1.0
      }
    ]
  }

];


/* Background Stars */

const sEl = document.getElementById('stars');

for (let i = 0; i < 60; i++) {

  const s = document.createElement('div');

  s.className = 'star';

  const sz = Math.random() * 2 + .5;

  s.style.cssText =
    `width:${sz}px;
     height:${sz}px;
     top:${Math.random() * 100}%;
     left:${Math.random() * 100}%;
     --d:${2 + Math.random() * 4}s;
     animation-delay:${Math.random() * 5}s`;

  sEl.appendChild(s);
}


/* Slide Dots */

const dotsEl =
  document.getElementById('slide-dots');

scenes.forEach((_, i) => {

  const d = document.createElement('div');

  d.className = 'dot';

  d.onclick = () => jumpTo(i);

  dotsEl.appendChild(d);

});


const updateDots = i => {

  document
    .querySelectorAll('.dot')
    .forEach((d, j) => {

      d.classList.toggle(
        'on',
        j === i
      );

    });

};


/* Show Slide */

function show(n) {

  document
    .querySelectorAll('.slide')
    .forEach(s =>
      s.classList.remove('active')
    );

  const el =
    document.getElementById('s' + n);

  if (el) {
    el.classList.add('active');
  }

  updateDots(n);

}


/* Voice Variables */

let selectedVoice = null;

let voiceEnabled = false;

const speedMults =
  [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

let speedMult = 1.0;

let speechQueue = [];

let queuePos = 0;

let activeSpeaking = false;

let stopRequested = false;


/* Speed Menu */

const spdMenuEl =
  document.getElementById('spd-menu');

speedMults.forEach(v => {

  const b =
    document.createElement('button');

  b.textContent = v + '×';

  b.dataset.v = v;

  if (v === speedMult) {
    b.classList.add('on');
  }

  b.onclick = (e) => {

    e.stopPropagation();

    setSpeed(v);

  };

  spdMenuEl.appendChild(b);

});


/* Build Speech Queue */

function buildQueue(fromScene = 0) {

  const q = [];

  for (
    let si = fromScene;
    si < scenes.length;
    si++
  ) {

    scenes[si].sentences.forEach(
      (sent, si2) => {

        q.push({

          text: sent.t,

          rate: sent.r * speedMult,

          pitch: sent.p,

          sceneIdx: si,

          isFirstOfScene:
            si2 === 0,

          gapAfter:
            si2 === 0 && si > 0
              ? 120
              : 55

        });

      }
    );

  }

  return q;

}


/* Speech Queue */

function speakQueue(
  queue,
  startPos = 0
) {

  stopRequested = false;

  queuePos = startPos;

  activeSpeaking = true;

  speakNext(queue);

}


function speakNext(queue) {

  if (
    stopRequested ||
    !voiceEnabled ||
    queuePos >= queue.length
  ) {

    activeSpeaking = false;

    if (
      !stopRequested &&
      playing
    ) {

      playing = false;

      document
        .getElementById('playBtn')
        .textContent = '▶';

    }

    return;

  }


  const item =
    queue[queuePos];


  if (item.isFirstOfScene) {

    scenes[item.sceneIdx].enter();

    setSub(item.sceneIdx);

    updateDots(item.sceneIdx);

    cur = item.sceneIdx;

    scStart =
      performance.now();

    scElapsed = 0;

  }


  highlightSentence(
    item.sceneIdx,
    queuePos
  );


  try {

    const u =
      new SpeechSynthesisUtterance(
        item.text
      );


    if (selectedVoice) {

      u.voice =
        selectedVoice;

      u.lang =
        selectedVoice.lang;

    }


    u.rate =
      Math.min(
        3.5,
        Math.max(
          0.4,
          item.rate
        )
      );


    u.pitch =
      Math.min(
        1.8,
        Math.max(
          0.5,
          item.pitch
        )
      );


    u.onend = () => {

      if (stopRequested) {

        activeSpeaking = false;

        return;

      }

      queuePos++;

      setTimeout(
        () =>
          speakNext(queue),
        item.gapAfter
      );

    };


    u.onerror = () => {

      queuePos++;

      setTimeout(
        () =>
          speakNext(queue),
        80
      );

    };


    window.speechSynthesis
      .speak(u);


  } catch (err) {

    queuePos++;

    setTimeout(
      () =>
        speakNext(queue),
      80
    );

  }

}


/* Subtitles */

function setSub(sceneIdx) {

  const txt =
    scenes[sceneIdx]
      .sentences
      .map(s => s.t)
      .join(' ');

  document
    .getElementById(
      'subtitle-text'
    )
    .textContent = txt;

}


/* Highlight Sentence */

function highlightSentence(
  sceneIdx,
  queueItemPos
) {

  let offset = 0;

  for (
    let si = 0;
    si < sceneIdx;
    si++
  ) {

    offset +=
      scenes[si]
        .sentences
        .length;

  }


  let sentPos =
    queueItemPos - offset;


  document
    .getElementById(
      'subtitle-text'
    )
    .innerHTML =
      scenes[sceneIdx]
        .sentences
        .map((s, i) =>

          i === sentPos

            ? `<span style="color:#fbbf24;font-weight:700">${s.t}</span>`

            : `<span style="opacity:0.55">${s.t}</span>`

        )
        .join(' ');

}


/* Playback */

let cur = 0;

let playing = false;

let scTimer = null;

let scStart = 0;

let scElapsed = 0;


const totalDur =
  scenes.reduce(
    (a, b) =>
      a + b.dur,
    0
  );


const prefix = [];

let acc2 = 0;

scenes.forEach(s => {

  prefix.push(acc2);

  acc2 += s.dur;

});


function startSceneTimer(
  idx,
  fromEl = 0
) {

  if (
    idx >= scenes.length
  ) {

    stopPb();

    return;

  }


  cur = idx;

  scElapsed = fromEl;

  scStart =
    performance.now() -
    (fromEl / speedMult);


  if (scTimer) {
    clearTimeout(scTimer);
  }


  scTimer = setTimeout(
    () => {

      if (playing) {

        startSceneTimer(
          cur + 1,
          0
        );

      }

    },

    (scenes[idx].dur - fromEl) /
      speedMult

  );

}


function play() {

  if (playing) return;

  playing = true;

  document
    .getElementById('playBtn')
    .textContent = '⏸';


  startSceneTimer(
    cur,
    scElapsed
  );


  if (voiceEnabled) {

    if (
      window.speechSynthesis.paused
    ) {

      try {

        window.speechSynthesis.resume();

      } catch (e) {}

    }

    else if (!activeSpeaking) {

      speechQueue =
        buildQueue(cur);

      speakQueue(
        speechQueue,
        0
      );

    }

  }

  else {

    scenes[cur].enter();

    setSub(cur);

  }

}


function pause() {

  if (!playing) return;

  playing = false;

  document
    .getElementById('playBtn')
    .textContent = '▶';


  if (scTimer) {

    clearTimeout(scTimer);

    scTimer = null;

  }


  scElapsed =
    Math.min(
      (performance.now() -
        scStart) *
        speedMult,
      scenes[cur].dur
    );


  stopRequested = true;


  try {

    window.speechSynthesis.cancel();

  } catch (e) {}


  activeSpeaking = false;

}


function stopPb() {

  playing = false;

  document
    .getElementById('playBtn')
    .textContent = '▶';


  if (scTimer) {

    clearTimeout(scTimer);

    scTimer = null;

  }


  stopRequested = true;


  try {

    window.speechSynthesis.cancel();

  } catch (e) {}


  activeSpeaking = false;

}


/* Jump To Slide */

function jumpTo(idx) {

  const was = playing;

  stopPb();

  cur = idx;

  scElapsed = 0;

  scenes[idx].enter();

  setSub(idx);

  updateDots(idx);


  if (was) {

    setTimeout(
      () => play(),
      180
    );

  }

}


/* Progress Bar */

function updateProg() {

  const fill =
    document.getElementById(
      'prog-fill'
    );

  const thumb =
    document.getElementById(
      'prog-thumb'
    );

  const tEl =
    document.getElementById(
      'time-disp'
    );


  if (!fill) {

    requestAnimationFrame(
      updateProg
    );

    return;

  }


  const el =
    playing

      ? Math.min(
          (performance.now() -
            scStart) *
            speedMult,
          scenes[cur].dur
        )

      : scElapsed;


  const total =
    prefix[cur] + el;


  const pct =
    Math.min(
      total / totalDur * 100,
      100
    );


  fill.style.width =
    pct + '%';

  thumb.style.left =
    pct + '%';


  const fmt = ms => {

    const s =
      Math.floor(
        ms / 1000
      );

    return (
      Math.floor(s / 60) +
      ':' +
      (s % 60 + '')
        .padStart(2, '0')
    );

  };


  tEl.textContent =
    fmt(total) +
    ' / ' +
    fmt(totalDur);


  requestAnimationFrame(
    updateProg
  );

}


requestAnimationFrame(
  updateProg
);


/* Progress Click */

document
  .getElementById('prog-wrap')
  .addEventListener(
    'click',
    function(e) {

      const r =
        this.getBoundingClientRect();

      const pct =
        (e.clientX - r.left) /
        r.width;

      const tMs =
        pct * totalDur;


      let si = 0;

      for (
        let i = 0;
        i < prefix.length;
        i++
      ) {

        if (
          prefix[i] <= tMs
        ) {

          si = i;

        }

      }


      si =
        Math.min(
          si,
          scenes.length - 1
        );


      const was = playing;

      stopPb();

      cur = si;

      scElapsed =
        tMs - prefix[si];

      scenes[si].enter();

      setSub(si);

      updateDots(si);


      if (was) {

        setTimeout(
          () => play(),
          180
        );

      }

    }
  );


/* Buttons */

document
  .getElementById('playBtn')
  .onclick = () => {

    if (playing) {

      pause();

    } else {

      play();

    }

  };


document
  .getElementById('prevBtn')
  .onclick = () =>
    jumpTo(
      Math.max(
        0,
        cur - 1
      )
    );


document
  .getElementById('nextBtn')
  .onclick = () =>
    jumpTo(
      Math.min(
        scenes.length - 1,
        cur + 1
      )
    );


document
  .getElementById('rewindBtn')
  .onclick = () => {

    stopPb();

    cur = 0;

    scElapsed = 0;

    show(0);

    document
      .getElementById(
        'subtitle-text'
      )
      .textContent = '';

    updateDots(0);

  };


/* Speed */

function setSpeed(newMult) {

  if (
    newMult === speedMult
  ) {

    spdMenuEl
      .classList
      .remove('open');

    return;

  }


  document
    .getElementById('spd-btn')
    .textContent =
      newMult + '×';


  document
    .querySelectorAll(
      '#spd-menu button'
    )
    .forEach(b =>

      b.classList.toggle(
        'on',
        parseFloat(
          b.dataset.v
        ) === newMult
      )

    );


  if (playing) {

    const nominalElapsed =
      Math.min(
        (performance.now() -
          scStart) *
          speedMult,
        scenes[cur].dur
      );


    speedMult =
      newMult;

    scElapsed =
      nominalElapsed;

    stopPb();


    setTimeout(
      () => play(),
      120
    );

  }

  else {

    speedMult =
      newMult;

  }


  spdMenuEl
    .classList
    .remove('open');

}


document
  .getElementById('spd-btn')
  .onclick = function(e) {

    e.stopPropagation();

    spdMenuEl
      .classList
      .toggle('open');

  };


document.addEventListener(
  'click',
  () =>
    spdMenuEl
      .classList
      .remove('open')
);


/* Voice Selection */

const badgeHTML = l =>

  l.startsWith('en')

    ? '<span class="lang-badge te-b">English ✓</span>'

    : '<span class="lang-badge">Global Accent</span>';


function launchWithVoice(v) {

  selectedVoice =
    v || null;

  voiceEnabled = true;


  document
    .getElementById(
      'voice-overlay'
    )
    .style.display = 'none';


  show(0);

  setSub(0);

  updateDots(0);


  setTimeout(
    () => play(),
    300
  );

}


function launchSilent() {

  voiceEnabled = false;


  document
    .getElementById(
      'voice-overlay'
    )
    .style.display = 'none';


  show(0);

  setSub(0);


  setTimeout(
    () => play(),
    300
  );

}


/* Voice List */

function showVoiceList() {

  const container =
    document.getElementById(
      'voice-list-container'
    );


  container.innerHTML = '';


  const voices =
    window.speechSynthesis
      ? window.speechSynthesis
          .getVoices()
      : [];


  if (
    !voices ||
    voices.length === 0
  ) {

    launchWithVoice(null);

    return;

  }


  const sorted =
    [...voices].sort(
      (a, b) =>
        b.lang.startsWith('en') -
        a.lang.startsWith('en')
    );


  sorted.forEach(
    (v, i) => {

      const btn =
        document.createElement(
          'button'
        );


      btn.className =
        'vbtn';


      btn.innerHTML =
        badgeHTML(v.lang) +
        `${v.name}
        <span style="font-size:10px;color:#666">
        (${v.lang})
        </span>`;


      btn.onclick = () =>
        launchWithVoice(v);


      if (i === 0) {

        btn.classList.add(
          'selected'
        );

      }


      container.appendChild(
        btn
      );

    }
  );


  document
    .getElementById(
      'voice-select-wrap'
    )
    .style.display = 'block';

}


/* Start Voice */

document
  .getElementById(
    'startVoiceBtn'
  )
  .onclick = function() {

    if (
      !window.speechSynthesis
    ) {

      alert(
        'TTS Not Supported'
      );

      return;

    }


    const voices =
      window.speechSynthesis
        .getVoices();


    if (
      voices &&
      voices.length > 0
    ) {

      showVoiceList();

    }

    else {

      document
        .getElementById(
          'voice-select-wrap'
        )
        .style.display =
        'block';


      window
        .speechSynthesis
        .onvoiceschanged =
        () => {

          showVoiceList();

          window
            .speechSynthesis
            .onvoiceschanged =
            null;

        };

    }

  };


/* Silent Mode */

document
  .getElementById(
    'startSilentBtn'
  )
  .onclick =
    launchSilent;


/* Default Voice */

document
  .getElementById(
    'useDefaultVoiceBtn'
  )
  .onclick = () =>
    launchWithVoice(null);