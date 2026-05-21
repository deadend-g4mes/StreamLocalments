import { io } from "https://cdn.socket.io/4.4.1/socket.io.esm.min.js";


const socket = io('http://127.0.0.1:6969');

// Attach spin button handler only if the element and handler exist
const _spinBtn = document.getElementById('spin-button');
if (_spinBtn && typeof startSpin === 'function') {
    _spinBtn.addEventListener('click', startSpin);
}

socket.emit('broadcaster_account')

socket.emit('bot_account')

socket.emit('app_credentials', {
    app_id: 'your_app_id',
    app_secret: 'your_app_secret'
})

// Ensure certain auth buttons all match the width of the widest one
function matchButtonWidths() {
    console.log('Matching button widths');
    const selector = '.broadcaster_auth, .bot_auth, .twitch_connect, .setup_app';
    const els = Array.from(document.querySelectorAll(selector));
    if (!els.length) return;
    // Reset any previously set inline widths so we measure natural sizes
    els.forEach(el => el.style.width = 'auto');
    // Measure widths
    let max = 0;
    els.forEach(el => {
        const w = Math.ceil(el.getBoundingClientRect().width);
        if (w > max) max = w;
    });
    if (max > 0) {
        els.forEach(el => el.style.width = max + 'px');
    }
}

// Run on load and on resize (debounced)
document.addEventListener('DOMContentLoaded', matchButtonWidths);
let _resizeTimer = null;
window.addEventListener('resize', () => {
    clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(matchButtonWidths, 120);
});