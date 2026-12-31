const imagePreview = document.querySelector('.jobe-image-preview');

if (imagePreview && typeof imagePreview.showModal === 'function') {
    const image = imagePreview.querySelector('img');
    let trigger;

    document.querySelectorAll('[data-image-preview]').forEach(link => {
        link.addEventListener('click', event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
                return;
            }

            event.preventDefault();
            trigger = link;
            image.src = link.href;
            image.alt = link.querySelector('img').alt;
            imagePreview.showModal();
        });
    });

    imagePreview.addEventListener('click', event => {
        if (event.target === imagePreview) {
            imagePreview.close();
        }
    });

    imagePreview.addEventListener('close', () => {
        image.removeAttribute('src');
        trigger?.focus();
    });
}
