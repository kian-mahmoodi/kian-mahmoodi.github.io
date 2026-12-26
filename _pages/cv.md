---
layout: profile
title: Curriculum vitae
description: "Kian Mahmoodi’s curriculum vitae."
permalink: /cv/
redirect_from:
  - /resume
---

{% assign cv = '/files/CV_kian-mahmoodi.pdf' | relative_url %}
<header class="page-title cv-heading">
  <h1>{{ page.title }}</h1>
  <div class="cv-links">
    <a href="{{ cv }}">Open PDF <span aria-hidden="true">↗</span></a>
    <a href="{{ cv }}" download="Kian-Mahmoodi-CV.pdf">Download PDF</a>
  </div>
</header>

<!-- Regenerate after updating the PDF with pdftocairo -svg files/CV_kian-mahmoodi.pdf images/cv-preview.svg -->
<a class="cv-document" href="{{ cv }}">
  <img src="{{ '/images/cv-preview.svg' | relative_url }}" alt="Open Kian Mahmoodi’s one-page CV as a PDF" width="612" height="792">
</a>
