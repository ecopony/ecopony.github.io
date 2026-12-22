// Scroll story. Each .step names a sheet (data-map) and a camera shot
// (data-focus="x,y,zoom", where x and y are fractions of the sheet).
const viewport = document.querySelector('.story-viewport');
const camera = document.querySelector('.story-camera');
const sheets = [...camera.querySelectorAll('img')];
const steps = [...document.querySelectorAll('.step')];
const captionCount = document.querySelector('.story-caption-count');
const captionTitle = document.querySelector('.story-caption-title');
const captionLink = document.querySelector('.story-caption-link');

const NARROW_ZOOM = 1.35;        // small screens need a closer view to read labels
const narrow = window.matchMedia('(max-width: 800px)');
let active = -1;

function shotOf(step) {
    const [x, y, zoom] = step.dataset.focus.split(',').map(Number);
    return { map: Number(step.dataset.map), x, y, zoom };
}

// Sheets with the same frame move together, so their land stays aligned in a fade
function ratioOf(sheet) {
    return sheet.getAttribute('width') / sheet.getAttribute('height');
}

// The shot for a sheet: the active step, or the nearest step with the same frame.
// A sheet with another frame then waits in its place and only fades.
function shotFor(sheet, index) {
    const near = steps
        .map((step, i) => ({ step, distance: Math.abs(i - index) }))
        .filter(({ step }) => ratioOf(sheets[step.dataset.map]) === ratioOf(sheet))
        .sort((a, b) => a.distance - b.distance)[0];
    return shotOf(near.step);
}

// Offset that puts the focus at the center of the window, without a gap at an edge
function offset(windowSize, sheetSize, focus) {
    if (sheetSize <= windowSize) return (windowSize - sheetSize) / 2;
    const centered = windowSize / 2 - focus * sheetSize;
    return Math.min(0, Math.max(windowSize - sheetSize, centered));
}

function placeSheet(sheet, shot) {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;

    // At zoom 1 the whole sheet fits in the window
    const baseWidth = Math.min(width, height * ratioOf(sheet));
    const baseHeight = baseWidth / ratioOf(sheet);
    const zoom = shot.zoom > 1 && narrow.matches ? shot.zoom * NARROW_ZOOM : shot.zoom;

    const x = offset(width, baseWidth * zoom, shot.x);
    const y = offset(height, baseHeight * zoom, shot.y);

    sheet.style.width = `${baseWidth}px`;
    sheet.style.height = `${baseHeight}px`;
    sheet.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
}

function applyShot() {
    const index = Math.max(active, 0);
    const current = Number(steps[index].dataset.map);

    sheets.forEach((sheet, i) => {
        placeSheet(sheet, shotFor(sheet, index));
        sheet.classList.toggle('is-active', i === current);
    });
    captionCount.textContent = `Map ${current + 1} of ${sheets.length}`;
    captionTitle.textContent = sheets[current].dataset.title;
    captionLink.href = sheets[current].getAttribute('src');
}

// The active step is the last one whose top is above the trigger line
function pickStep() {
    const line = window.innerHeight * (narrow.matches ? 0.8 : 0.55);
    let index = 0;
    steps.forEach((step, i) => {
        if (step.getBoundingClientRect().top < line) index = i;
    });
    if (index === active) return;
    active = index;
    steps.forEach((step, i) => step.classList.toggle('is-active', i === active));
    applyShot();
}

let queued = false;
window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
        queued = false;
        pickStep();
    });
}, { passive: true });

new ResizeObserver(applyShot).observe(viewport);
pickStep();
