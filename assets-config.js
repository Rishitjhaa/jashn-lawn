// MEDIA SETTINGS - replace paths here. Keep the keys used by the layouts.
// For a real photo use photo('assets/jashn/lawn.webp', 1600, 1000, 'The lawn', 'Describe the view', false).
// The last argument defaults to true for stock. Use the actual pixel dimensions.
const heroMedia = {
  video: 'assets/editorial/reception-wide.mp4',
  portraitVideo: 'assets/editorial/reception-portrait.mp4',
  poster: 'assets/editorial/candlelight.jpg',
  stock: true
};
const galleryMedia = {
  // Lawn and arrival
  lawn: photo('assets/editorial/evening-lawn.jpg',960,1440,'An evening on the lawn','Lawn seating beneath a tree strung with warm lights'),
  seats: photo('assets/editorial/lawn-seating.jpg',1440,960,'Open-air seating','White chairs set out for a garden ceremony'),
  mandap: photo('assets/editorial/mandap.jpg',960,1440,'The mandap','A red floral mandap framed by a courtyard arch'),
  dining: photo('assets/editorial/evening-table.jpg',960,1440,'Dinner under the lights','An outdoor table framed by flowers and warm evening lights'),
  walkway: photo('assets/editorial/garden-arch.jpg',1080,1440,'A garden walkway','A path through a tunnel of white flowers and greenery'),
  gateway: photo('assets/editorial/marigold-gate.jpg',960,1440,'A marigold welcome','Marigolds hanging over a pink carpet at a courtyard entrance'),
  garden: photo('assets/editorial/garden.jpg',1200,1800,'A garden ceremony','Garden ceremony with a flower-lined aisle'),
  couple: photo('assets/editorial/garden-couple.jpg',960,1440,'Garden portraits','Newlyweds walking across a lawn under flowering trees'),
  table: photo('assets/editorial/table.jpg',1200,800,'At the table','Reception table with flowers and glassware'),
  // Stage and celebrations
  hall: photo('assets/editorial/wedding-stage.jpg',1440,1034,'A floral wedding stage','Wedding couple seated beneath chandeliers against a white floral backdrop'),
  stage: photo('assets/editorial/lights.jpg',2000,1331,'An evening reception','Chandeliers beneath a canopy of lights and drapes'),
  aisle: photo('assets/editorial/floral-aisle.jpg',960,1440,'A flower-lined aisle','White flowers and sweeping palm fronds framing a wedding aisle'),
  mehndi: photo('assets/editorial/mehndi.jpg',1600,1067,'Mehndi','Mehndi and marigold bracelets around a circle of flowers'),
  wedding: photo('assets/editorial/wedding.jpg',1600,1103,'Wedding day','Wedding couple holding hands'),
  ceremony: photo('assets/editorial/ceremony.jpg',1600,1067,'Family traditions','Hands holding flowers and leaves during a wedding ritual'),
  bouquet: photo('assets/editorial/bouquet.jpg',1200,800,'The bouquet','Sunlight falling on a wedding bouquet')
};
// End of media settings. The homepage, viewer and catalogue share the records above.
function photo(src,width,height,title,alt,stock=true) {
  return {src,width,height,title,alt,stock,grade:'saturate(.92)'};
}
window.ASSETS = {
  logo: '',
  ...heroMedia,
  gallery: galleryMedia,
  editorial: Object.fromEntries(Object.entries({...galleryMedia, lights:galleryMedia.stage}).map(([key,p])=>[key,p.src]))
};
