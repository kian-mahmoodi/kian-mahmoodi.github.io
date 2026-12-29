(() => {
  const dialog = document.querySelector('.viewer');
  if (!dialog?.showModal) return;
  const header = dialog.querySelector('h2');
  const picture = dialog.querySelector('.viewer-image');
  const img = picture.querySelector('img');
  const zoom = dialog.querySelector('.viewer-zoom');
  const index = dialog.querySelector('.viewer-index');
  const prev = dialog.querySelector('.prev');
  const next = dialog.querySelector('.next');
  const position = dialog.querySelector('.viewer-position');
  const caption = dialog.querySelector('p');
  let active;

  function setZoom(enabled) {
    picture.classList.toggle('zoomed', enabled);
    zoom.textContent = enabled ? 'Zoom out' : 'Zoom in';
    picture.scrollLeft = (picture.scrollWidth - picture.clientWidth) / 2;
    picture.scrollTop = (picture.scrollHeight - picture.clientHeight) / 2;
  }

  function toggleZoom() {
    setZoom(!picture.classList.contains('zoomed'));
  }
  zoom.addEventListener('click', toggleZoom);
  picture.addEventListener('click', toggleZoom);

  function swipe(element, move) {
    let start;
    element.addEventListener('touchstart', event => {
      start = !element.classList.contains('zoomed') && event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    element.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(45, 1.5 * Math.abs(dy))) {
        if (event.cancelable) event.preventDefault();
        move(dx < 0 ? 1 : -1);
      }
    }, {passive: false});
  }

  function arrow(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return 0;
    return event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
  }

  // Keep the figure selected in the viewer on the page when the viewer closes.
  function show(i) {
    active.select(i);
    const {slides, current} = active;
    const slide = slides[current];
    setZoom(false);
    img.alt = slide.alt;
    img.src = slide.src;
    position.textContent = (current + 1) + ' / ' + slides.length;
    caption.textContent = slide.caption;
    Array.from(index.children).forEach((thumb, n) => {
      thumb.setAttribute('aria-pressed', String(n === current));
    });
    const selected = index.children[current];
    if (selected) index.scrollLeft = selected.offsetLeft - (index.clientWidth - selected.clientWidth) / 2;
  }

  function open(gallery, start) {
    active = gallery;
    header.textContent = gallery.title;
    const multiple = gallery.slides.length > 1;
    prev.hidden = next.hidden = index.hidden = position.hidden = !multiple;
    index.replaceChildren();
    if (multiple) {
      gallery.slides.forEach((slide, i) => {
        const thumb = document.createElement('button');
        thumb.type = 'button';
        thumb.setAttribute('aria-label', 'Figure ' + (i + 1) + '. ' + slide.name);
        const preview = new Image();
        preview.alt = '';
        preview.src = slide.thumb;
        thumb.append(preview);
        thumb.addEventListener('click', () => show(i));
        index.append(thumb);
      });
    }
    dialog.showModal();
    show(start);
    window.umami?.track?.('Gallery open', { project: gallery.title });
  }

  for (const project of document.querySelectorAll('.project')) {
    const figure = project.querySelector('.gallery');
    const frames = figure.querySelector('.gallery-frames');
    const controls = figure.querySelector('.gallery-controls');
    const slides = Array.from(frames.querySelectorAll('a.figure'), link => ({
      ...link.dataset,
      src: link.href,
      alt: link.querySelector('img').alt
    }));
    let render;
    const gallery = {
      title: project.querySelector('h3').textContent,
      slides,
      current: 0,
      select(i) {
        this.current = (i + slides.length) % slides.length;
        if (controls) render(this.slides[this.current], this.current);
      }
    };

    // Without scripting the figures remain ordinary links to the originals.
    if (controls) {
      const name = controls.querySelector('.inline-name');
      const count = controls.querySelector('.inline-count');
      const advance = document.createElement('button');
      advance.type = 'button';
      advance.className = 'advance';
      const image = frames.querySelector('img');
      advance.append(image);
      frames.replaceChildren(advance);
      render = (slide, i) => {
        image.alt = slide.alt;
        if (image.src !== slide.src) image.src = slide.src;
        advance.setAttribute('aria-label', slide.name + '. Show next figure');
        name.textContent = slide.name;
        count.textContent = (i + 1) + ' / ' + slides.length;
      };
      const move = delta => gallery.select(gallery.current + delta);
      advance.addEventListener('click', () => move(1));
      controls.querySelector('.backward').addEventListener('click', () => move(-1));
      controls.querySelector('.forward').addEventListener('click', () => move(1));
      controls.querySelector('.gallery-open').addEventListener('click', () => open(gallery, gallery.current));
      figure.addEventListener('keydown', event => {
        const delta = arrow(event);
        if (!delta) return;
        event.preventDefault();
        move(delta);
      });
      swipe(frames, move);
      gallery.select(0);
      controls.hidden = false;
    }

    // Links in the write-up can open a specific figure directly.
    for (const a of project.querySelectorAll('a')) {
      const start = slides.findIndex(slide => slide.src === a.href);
      if (start === -1) continue;
      a.setAttribute('aria-haspopup', 'dialog');
      a.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        open(gallery, start);
      });
    }
  }

  prev.addEventListener('click', () => show(active.current - 1));
  next.addEventListener('click', () => show(active.current + 1));
  dialog.querySelector('.close-viewer').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.target === picture && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      toggleZoom();
      return;
    }
    if (event.target === picture && picture.classList.contains('zoomed')) return;
    const delta = arrow(event);
    if (!delta || active.slides.length === 1) return;
    event.preventDefault();
    show(active.current + delta);
    if (index.contains(document.activeElement)) index.children[active.current].focus({preventScroll: true});
  });
  swipe(picture, delta => {
    if (active.slides.length > 1) show(active.current + delta);
  });
})();
