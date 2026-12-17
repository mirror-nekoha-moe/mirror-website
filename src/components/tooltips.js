import { Tooltip } from 'bootstrap/dist/js/bootstrap.bundle.min.js';

let element = null;
let tooltip = null;

document.addEventListener('pointerover', (e) => {
    if (tooltip) {
        if (element.title) {
            element.removeAttribute('data-bs-original-title');
        }
        tooltip.dispose();
        tooltip = null;
    }

    element = e.target.closest('[title]');
    if (element && e.pointerType !== 'touch') {
        tooltip = new Tooltip(element, { trigger: 'manual', animation: false });
        tooltip.show();
    }
});