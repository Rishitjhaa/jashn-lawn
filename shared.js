const footer = document.querySelector('footer');
footer.innerHTML = `
  <nav aria-label="Footer">
    <a href="./#venue">The venue</a>
    <a href="venue-catalogue.html">Photo catalogue</a>
    <a href="./#celebrations">Celebrations</a>
    <a href="./#traditions">Traditions</a>
    <a href="./#location">Location</a>
  </nav>
  <div class="foot-contact">
    <a href="tel:+${SITE.phone}">${SITE.displayPhone}</a>
    <a data-chat>Enquire on WhatsApp</a>
    <a href="${SITE.directions}" target="_blank" rel="noopener">Google Maps</a>
  </div>
  <a class="brand" href="./">Jashn Lawns</a>
  <p>Khargapur Road &middot; Gomti Nagar &middot; Lucknow</p>
  <div class="foot-base"><span>&copy; ${new Date().getFullYear()} Jashn Lawns</span><a href="#top">Back to top &uarr;</a></div>`;
document.querySelectorAll('[data-chat]').forEach(link => {
  const enquiry = link.dataset.chat || 'I would like to enquire about hosting an event at your venue.';
  link.href = 'https://wa.me/' + SITE.phone + '?text=' + encodeURIComponent('Hello ' + SITE.brand + ', ' + enquiry);
  link.target = '_blank';
  link.rel = 'noopener';
});
