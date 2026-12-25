// Lightbox: cycles through every map on the page, in page order
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('.lightbox-img');
const lightboxTitle = lightbox.querySelector('h3');
const lightboxDesc = lightbox.querySelector('p');
const lightboxPosition = lightbox.querySelector('.lightbox-position');
const cards = [...document.querySelectorAll('.map-card')];
let current = 0;

function cardAt(index) {
    return cards[(index + cards.length) % cards.length];
}

function showMap(index) {
    const card = cardAt(index);
    const words = card.closest('.map').querySelector('figcaption');
    current = cards.indexOf(card);

    lightboxImg.src = card.href;
    lightboxImg.alt = card.querySelector('img').alt;
    lightboxTitle.textContent = words.querySelector('h3').textContent;
    lightboxDesc.textContent = words.querySelector('p').textContent;

    lightboxPosition.textContent = `${current + 1} of ${cards.length}`;

    // Load the neighbors now, so the next step is immediate
    [current - 1, current + 1].forEach(i => { new Image().src = cardAt(i).href; });
}

function openMap(index) {
    showMap(index);
    lightbox.showModal();
    document.body.style.overflow = 'hidden';
}

cards.forEach((card, index) => {
    card.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // keep "open in new tab"
        e.preventDefault();
        openMap(index);
    });
});

lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showMap(current - 1));
lightbox.querySelector('.lightbox-next').addEventListener('click', () => showMap(current + 1));
lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
});

// The browser closes a dialog on Escape and returns focus to the card
lightbox.addEventListener('close', () => {
    document.body.style.overflow = '';
});

lightbox.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') showMap(current - 1);
    if (e.key === 'ArrowRight') showMap(current + 1);
});

// Swipe, for one finger that moves mostly sideways
let touchStart = null;

lightbox.addEventListener('touchstart', (e) => {
    const zoomed = window.visualViewport && window.visualViewport.scale > 1;
    touchStart = e.touches.length === 1 && !zoomed ? e.touches[0] : null;
}, { passive: true });

lightbox.addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) {
        showMap(current + (dx < 0 ? 1 : -1));
    }
});

// A link such as maps/#sky-islands opens that map
const linked = cards.findIndex(card => card.closest('.map').id === location.hash.slice(1));
if (linked >= 0) openMap(linked);
