// Leave links and native PDF downloads to the browser, even if analytics is blocked.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link || event.defaultPrevented || !window.umami?.track) return;

  if (link.matches('.cv-links a, .cv-document')) {
    window.umami.track(link.hasAttribute('download') ? 'CV download click' : 'CV open');
  } else if (link.hostname === 'doi.org' || link.hostname === 'arxiv.org') {
    const title = link.closest('.paper')?.querySelector('h3, h4')?.textContent;
    window.umami.track('Paper click', {
      paper: title || link.pathname.slice(1),
      format: link.hostname === 'doi.org' ? 'DOI' : link.pathname.startsWith('/pdf/') ? 'PDF' : 'arXiv'
    });
  } else if (link.matches('.profiles a') && link.protocol === 'https:') {
    window.umami.track('Profile click', { site: link.hostname });
  } else if (link.pathname === '/files/asic-final-report.pdf') {
    window.umami.track('ASIC report open');
  }
});
