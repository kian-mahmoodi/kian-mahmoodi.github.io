// Umami strips the query string from both the page URL and the referrer.
// Restore only campaign tags on the current page, never the full query string.
window.addCampaignTags = function (type, payload) {
  if (!payload.url || !location.search) return payload;

  const tags = new URLSearchParams(location.search);
  const page = new URL(payload.url, location.origin);
  for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const value = tags.get(name);
    if (value) page.searchParams.set(name, value);
  }
  payload.url = page.href;
  return payload;
};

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
