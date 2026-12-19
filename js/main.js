// Navigation scroll effect
const nav = document.querySelector('.nav');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }

    lastScroll = currentScroll;
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Fade in elements on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe sections for fade-in effect
document.querySelectorAll('.section').forEach(section => {
    observer.observe(section);
});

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
    current = cards.indexOf(card);

    lightboxImg.src = card.href;
    lightboxImg.alt = card.querySelector('img').alt;
    lightboxTitle.textContent = card.querySelector('h3').textContent;
    lightboxDesc.textContent = card.querySelector('p').textContent;

    lightboxPosition.textContent = `${current + 1} of ${cards.length}`;

    // Load the neighbors now, so the next step is immediate
    [current - 1, current + 1].forEach(i => { new Image().src = cardAt(i).href; });
}

cards.forEach((card, index) => {
    card.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // keep "open in new tab"
        e.preventDefault();
        showMap(index);
        lightbox.showModal();
        document.body.style.overflow = 'hidden';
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
