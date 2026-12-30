// 名前の横のキャラの絵。表示、画像の読み込み、位置と大きさの調整を受け持つ。
// 選んだ画像はこの端末のブラウザに保存し、ログイン中は store.js を通して自分の同期先にも送る。
// 公開ページやGitHubには送らない。
const $ = (id) => document.getElementById(id);

const FRAME_RATIO = 300 / 230;     // 枠の縦横比(css/portrait.css の .portrait と合わせる)
const MAX_SIDE = 900;              // 保存する画像の長い辺(px)
const MAX_LENGTH = 700_000;        // 保存する文字数の上限。同期先の1件の上限(1MB)に収めるため
const NO_IMAGE = { image: null, isCutout: true, zoom: 1, x: 0, y: 0, flip: false };

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('この画像は開けませんでした。PNG、JPEG、WebPの画像を選んでください。'));
    image.src = url;
  });
}

// 透明な部分の割合と、絵が描かれている範囲を調べる
function inspect(canvas) {
  const { width, height } = canvas;
  const { data } = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height);
  let clear = 0;
  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < 16) {
        clear += 1;
      } else {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
  }
  return { isCutout: clear / (width * height) > 0.05, isBlank: right < 0, box: [left, top, right - left + 1, bottom - top + 1] };
}

function draw(source, [x, y, width, height], scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext('2d', { willReadFrequently: true }).drawImage(source, x, y, width, height, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// 保存できる大きさになるまで縮めて、文字列にする
function encode(canvas, isCutout) {
  for (let scale = 1; scale > 0.1; scale *= 0.8) {
    const small = draw(canvas, [0, 0, canvas.width, canvas.height], scale);
    let url = small.toDataURL('image/webp', 0.88);
    // iPhone・iPadのChromeはWebPで書き出せないことがある
    if (!url.startsWith('data:image/webp')) url = isCutout ? small.toDataURL('image/png') : small.toDataURL('image/jpeg', 0.88);
    if (url.length <= MAX_LENGTH) return url;
  }
  throw new Error('画像が大きすぎて保存できません。別の画像を選んでください。');
}

// 最初の位置と大きさ。縦に長い画像は、顔のある上のほうが見えるようにする
function fit(ratio, isCutout) {
  const zoom = isCutout
    ? Math.min(2.6, Math.max(0.8, 0.78 / ratio))
    : Math.min(4, Math.max(1, FRAME_RATIO / ratio));
  return { zoom, x: 0, y: zoom > 1 ? (isCutout ? 96 : 100) - zoom * 100 : 0, flip: false };
}

async function readFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const width = image.naturalWidth || MAX_SIDE;   // 大きさの書かれていないSVGは0になる
    const height = image.naturalHeight || MAX_SIDE;
    const canvas = draw(image, [0, 0, width, height], Math.min(1, MAX_SIDE / Math.max(width, height)));
    const { isCutout, isBlank, box } = inspect(canvas);
    if (isBlank) throw new Error('何も描かれていない画像です。別の画像を選んでください。');
    const trimmed = isCutout ? draw(canvas, box, 1) : canvas;
    return { image: encode(trimmed, isCutout), isCutout, ...fit(trimmed.width / trimmed.height, isCutout) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function createPortrait({ character, onMessage, onSave }) {
  const key = `sf6-combo-memo:portrait:${character.id}`;
  const frame = $('portrait');
  const image = $('portrait-image');
  const sliders = { zoom: $('portrait-zoom'), x: $('portrait-x'), y: $('portrait-y') };
  let saved = load();
  let settings = saved;

  function load() {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? NO_IMAGE;
    } catch {
      return NO_IMAGE;
    }
  }

  function show() {
    const hasImage = Boolean(settings.image);
    frame.hidden = !hasImage;
    $('portrait-open').hidden = !hasImage;
    if (!hasImage) image.removeAttribute('src');
    else if (image.getAttribute('src') !== settings.image) image.src = settings.image;
    for (const name of ['zoom', 'x', 'y']) {
      frame.style.setProperty(`--${name}`, settings[name]);
      sliders[name].value = settings[name];
      sliders[name].disabled = !hasImage;
    }
    frame.style.setProperty('--flip', settings.flip ? -1 : 1);
    frame.classList.toggle('cutout', hasImage && settings.isCutout);
    frame.classList.toggle('photo', hasImage && !settings.isCutout);
    $('portrait-flip').checked = settings.flip;
    $('portrait-blur').checked = !settings.isCutout;
    $('portrait-flip').disabled = !hasImage;
    $('portrait-blur').disabled = !hasImage;
    $('portrait-reset').hidden = !hasImage;
    $('portrait-save').disabled = !hasImage && !saved.image;
  }

  function change(values) {
    settings = { ...settings, ...values };
    show();
  }

  function open() {
    document.body.classList.add('portrait-editing');
    $('portrait-editor').hidden = false;
    scrollTo({ top: 0 });
    $('portrait-title').focus({ preventScroll: true });
  }

  function close() {
    settings = saved;
    show();
    document.body.classList.remove('portrait-editing');
    $('portrait-editor').hidden = true;
  }

  function save() {
    const next = { ...settings, updatedAt: Date.now() };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      onMessage('絵を保存できませんでした。ブラウザの設定で、このサイトのデータ保存が止められていないか、空き容量があるか確認してください。');
      return;
    }
    saved = next;
    close();
    onSave(setting);
    onMessage(saved.image ? 'キャラの絵を保存しました。' : 'キャラの絵を外しました。');
  }

  // 同期で使う窓口。get は保存した内容(まだなければ null)、apply は別の端末で保存された内容の反映
  const setting = {
    name: `portrait-${character.id}`,
    get: () => (saved.updatedAt ? saved : null),
    apply(data) {
      saved = data;
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch {
        // 端末に控えを残せなくても、同期先から届いた絵は表示できる
      }
      if (!document.body.classList.contains('portrait-editing')) {
        settings = saved;
        show();
      }
    },
  };

  const limit = (name, value) => Math.min(Number(sliders[name].max), Math.max(Number(sliders[name].min), value));

  // 枠の中央に見えている部分を動かさずに、大きさを変える
  function zoomTo(zoom) {
    const rate = zoom / settings.zoom;
    change({ zoom, x: limit('x', settings.x * rate), y: limit('y', 50 - (50 - settings.y) * rate) });
  }

  // 絵を直接つかんで動かす
  function startDrag(event) {
    if (!document.body.classList.contains('portrait-editing')) return;
    event.preventDefault();
    frame.setPointerCapture(event.pointerId);
    const from = { left: event.clientX, top: event.clientY, x: settings.x, y: settings.y };
    frame.onpointermove = (move) => change({
      x: limit('x', from.x + ((move.clientX - from.left) / frame.clientWidth) * 100),
      y: limit('y', from.y - ((move.clientY - from.top) / frame.clientHeight) * 100),
    });
    frame.onpointerup = frame.onpointercancel = () => { frame.onpointermove = null; };
  }

  $('portrait-file').addEventListener('change', async (event) => {
    const [file] = event.target.files;
    event.target.value = '';   // 同じ画像をもう一度選べるようにする
    if (!file) return;
    try {
      change(await readFile(file));
    } catch (error) {
      onMessage(error.message);
    }
  });
  sliders.zoom.addEventListener('input', () => zoomTo(Number(sliders.zoom.value)));
  for (const name of ['x', 'y']) {
    sliders[name].addEventListener('input', () => change({ [name]: Number(sliders[name].value) }));
  }
  $('portrait-flip').addEventListener('change', (event) => change({ flip: event.target.checked }));
  $('portrait-blur').addEventListener('change', (event) => change({ isCutout: !event.target.checked }));
  $('portrait-reset').addEventListener('click', () => { settings = NO_IMAGE; show(); });
  $('portrait-cancel').addEventListener('click', close);
  $('portrait-save').addEventListener('click', save);
  $('portrait-open').addEventListener('click', open);
  $('portrait-change').addEventListener('click', open);
  frame.addEventListener('pointerdown', startDrag);
  show();
  return setting;
}
