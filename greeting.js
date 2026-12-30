const V=[
["ஜனவரி","இன்று முதல் உன்னை நான் ஆசீர்வதித்திடுவேன்","ஆகாய் 2:19",220],
["பிப்ரவரி","ஆண்டவர் தொடர்ந்து உன்னை வழிநடத்துவார்","எசா 58:11",340],
["மார்ச்","இதோ, என் உள்ளங்கையில் உன்னைப் பொறித்து வைத்துள்ளேன்","எசா 49:16",160],
["ஏப்ரல்","நீங்கள் கடவுளால் தேர்ந்து கொள்ளப்பட்டவர்கள்","கொலோ 3:12",275],
["மே","உன் கையைப் பற்றிப்பிடித்து உன்னைப் பாதுகாப்பேன்","எசா 42:6",195],
["ஜூன்","உனக்கு ஆசி வழங்குவேன். உன் பெயரை நான் சிறப்புறச் செய்வேன். நீயோ ஆசியாக விளங்குவாய்","தொ.நூ 12:2",25],
["ஜூலை","என் நீதியின் வலக்கரத்தால் உன்னைத் தாங்குவேன்","எசா 41:10",230],
["ஆகஸ்ட்","என் பார்வையில் நீ விலையேறப் பெற்றவர்","எசா 43:4",315],
["செப்டம்பர்","அஞ்சாதே, நான் உன்னோடு இருக்கிறேன்","எசா 41:10",140],
["அக்டோபர்","நான் உனக்கு அறிவு புகட்டுவேன். நீ நடக்க வேண்டிய வழியை உனக்குக் காட்டுவேன்","தி.பா 32:8",260],
["நவம்பர்","என் அருள் உனக்குப் போதும்","2 கொரி 12:9",355],
["டிசம்பர்","கடவுள் உங்களை எல்லா வரங்களாலும் நிரப்ப வல்லவர்","2 கொரி 9:8",210]];

const byId = id => document.getElementById(id);
const main = document.querySelector('main');
const gate = byId('gate');
const coin = byId('coin');
const end = byId('end');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

for (const [month, text, reference, hue] of V) {
  end.insertAdjacentHTML('beforebegin', `
    <section class="month" style="--h:${hue}">
      <div class="arch">
        <svg class="cross" aria-hidden="true"><use href="#cross"/></svg>
        <h2>${month}</h2>
        <p class="verse">“${text}”</p>
        <p class="ref">${reference}</p>
      </div>
      <button class="next" aria-label="கீழே நகர்த்துங்கள்"><svg aria-hidden="true"><use href="#down"/></svg></button>
    </section>`);
}

// WebKit can retain a pixel offset instead of the active month on rotation.
let activePage = main.firstElementChild;
let pageHeight = innerHeight;
let rotating = false;
let restoreFrame;
main.addEventListener('scroll', () => {
  if (rotating || main.hidden || main.clientHeight !== pageHeight) return;
  const center = main.scrollTop + pageHeight / 2;
  activePage = Array.from(main.children).find(page => page.offsetTop + page.offsetHeight > center) || end;
}, {passive: true});
window.addEventListener('resize', () => {
  if (main.hidden) return;
  rotating = true;
  pageHeight = main.clientHeight;
  cancelAnimationFrame(restoreFrame);
  restoreFrame = requestAnimationFrame(() => {
    main.scrollTo({top: activePage.offsetTop, behavior: 'instant'});
    rotating = false;
  });
});

main.addEventListener('click', event => {
  const next = event.target.closest('.next')?.closest('section').nextElementSibling;
  if (!next) return;
  activePage = next;
  next.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  next.querySelector('button').focus({ preventScroll: true });
});

const song = byId('song');
const mute = byId('mute');
const volume = byId('vol');
let muted = false;
let started = false;
let audioContext, gain, volumeTimer;

function updateSound() {
  mute.setAttribute('aria-pressed', String(muted));
  mute.setAttribute('aria-label', muted ? 'இசையை இயக்கு' : 'இசையை நிறுத்து');
  const level = Number(volume.value) / 100;
  if (gain) gain.gain.value = level;
  else song.volume = level;
  if (muted || !started || document.hidden) {
    song.pause();
    return;
  }
  // Mobile Safari uses device volume, so route through a gain node when needed.
  if (song.volume !== level && !gain && window.AudioContext && location.protocol !== 'file:') {
    try {
      audioContext = new AudioContext();
      const control = audioContext.createGain();
      control.gain.value = level;
      control.connect(audioContext.destination);
      audioContext.createMediaElementSource(song).connect(control);
      gain = control;
    } catch { /* Native playback can still use device volume. */ }
  }
  if (audioContext?.state === 'suspended') audioContext.resume().catch(() => {});
  if (song.paused) song.play().catch(error => {
    if (error.name !== 'AbortError' && !document.hidden && started) {
      muted = true;
      updateSound();
    }
  });
}
function showVolume() {
  volume.hidden = false;
  clearTimeout(volumeTimer);
  volumeTimer = setTimeout(() => {
    if (!volume.matches(':focus-visible')) volume.hidden = true;
  }, 3200);
}
mute.addEventListener('click', () => {
  muted = !muted;
  if (!muted && !Number(volume.value)) volume.value = 40;
  updateSound();
  showVolume();
});
volume.addEventListener('input', () => {
  muted = !Number(volume.value);
  updateSound();
  showVolume();
});
volume.addEventListener('blur', () => { volume.hidden = true; });
document.addEventListener('visibilitychange', updateSound);

// Fine rays and a few points of light above the painted sky.
byId('rays').innerHTML = Array.from({length: 144}, (_, i) =>
  `<path d="M0 120V${i % 3 ? 127 + Math.random()*14 : 149 + Math.random()*20}" opacity="${i%3 ? .32 : .62}" transform="rotate(${i * 2.5})"/>`
).join('');
for (let i = 0; i < 34; i++) {
  const light = document.createElement('i');
  light.style.cssText = `left:${Math.random()*99}%;top:${Math.random()*85}%;animation-delay:-${Math.random()*7}s`;
  byId('stars').append(light);
}

const canvas = byId('fx');
const ctx = canvas.getContext('2d');
let particles = [];
let frame, lastTime, finale;
function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
resize();
window.addEventListener('resize', resize);
function burst(x, y, count) {
  if (reduced.matches || document.hidden) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random()*Math.PI*2;
    const speed = (0.8 + Math.random()*6) * Math.min(innerWidth/620, 1);
    particles.push({x, y, vx: Math.cos(a)*speed, vy: Math.sin(a)*speed,
      life: 1, size: .6 + Math.random()*2, color: i%3 ? '#ffcf69' : '#fff7cf'});
  }
  if (!frame) {
    lastTime = performance.now();
    frame = requestAnimationFrame(draw);
  }
}
function draw(now) {
  const step = Math.min((now-lastTime)/16.67, 3);
  lastTime = now;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter(p => p.life > 0);
  for (const p of particles) {
    p.x += p.vx*step;
    p.y += p.vy*step;
    p.vx *= .984**step;
    p.vy = p.vy*.984**step + .042*step;
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
    ctx.fill();
    p.life -= .012*step;
  }
  frame = particles.length ? requestAnimationFrame(draw) : null;
}
new IntersectionObserver(([entry]) => {
  clearInterval(finale);
  if (entry.isIntersecting && !reduced.matches) {
    const light = () => burst(innerWidth*(.15+Math.random()*.7),innerHeight*(.1+Math.random()*.36),55);
    light();
    finale = setInterval(light, 1100);
  }
}, {root: main, threshold:.45}).observe(end);

coin.addEventListener('click', () => {
  if (started) return;
  started = true;
  updateSound();
  volume.hidden = true;
  gate.classList.add('opening');
  const bounds = coin.querySelector('img').getBoundingClientRect();
  setTimeout(() => {
    burst(innerWidth/2, bounds.top + bounds.height/2, 165);
    document.body.classList.add('open');
    main.hidden = false;
    activePage = main.firstElementChild;
    pageHeight = main.clientHeight;
    main.scrollTop = 0;
    main.focus({preventScroll:true});
  }, reduced.matches ? 0 : 520);
  setTimeout(() => { gate.hidden = true; }, reduced.matches ? 0 : 920);
});
document.querySelector('.again').addEventListener('click', () => {
  clearInterval(finale);
  particles = [];
  started = false;
  updateSound();
  song.currentTime = 0;
  main.hidden = true;
  document.body.classList.remove('open');
  gate.classList.remove('opening');
  gate.hidden = false;
  coin.focus({preventScroll:true});
});
