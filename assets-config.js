// Keep dimensions and alt text in sync when replacing a file.
// The last three values control saturation, brightness and contrast in CSS.
function photo(file, width, height, group, title, alt, saturation, brightness, contrast) {
  return { src: 'assets/jashn/' + file + '.png', width, height, group, title, alt,
    grade: 'saturate(' + saturation + ') brightness(' + brightness + ') contrast(' + contrast + ')' };
}
window.ASSETS = {
  logo: '',
  editorial: {
    mehndi:'assets/editorial/mehndi.jpg',
    wedding:'assets/editorial/wedding.jpg',
    ceremony:'assets/editorial/ceremony.jpg',
    bouquet:'assets/editorial/bouquet.jpg',
    table:'assets/editorial/table.jpg',
    garden:'assets/editorial/garden.jpg',
    lights:'assets/editorial/lights.jpg'
  },
  video: 'assets/editorial/reception-wide.mp4',
  portraitVideo: 'assets/editorial/reception-portrait.mp4',
  poster: 'assets/editorial/candlelight.jpg',
  gallery: {
    gateway: photo('gateway',200,143,'Venue','The entrance','Illuminated Jashn Lawn sign above a red and gold entrance',.84,1.08,1.04),
    stage: photo('gold-stage',200,143,'Décor','Florals in gold','White flowers and red circular frames around the wedding sofa',.8,.99,1.03),
    dining: photo('dining',200,143,'Venue','Dinner on the lawn','Dining tables and gold chairs beside the lawn',.91,1.03,1.06),
    hall: photo('hall',720,540,'Venue','The indoor stage','Pink drapes, a floral canopy and rows of chairs facing the indoor stage',.79,1.06,1.045),
    welcome: photo('welcome',141,235,'Celebrations','A festive welcome','Guest on a flower-lined path under pink illuminated arches',.84,1,1.04),
    towers: photo('towers',141,176,'Décor','Evening lights','Three tall light installations around flowers and lanterns',.82,.98,1.03),
    swing: photo('bridal-swing',141,176,'Celebrations','Bridal portrait','Bride seated within a circular floral frame under a chandelier',.94,1.09,1.02),
    ganesh: photo('ganesh',141,235,'Décor','A traditional welcome','Ganesha statue between red panels and hanging flowers',.86,1.06,1.03),
    walkway: photo('walkway',141,101,'Venue','Canopied seating','White lounge chairs beneath pink and yellow fabric',.81,1,1.04),
    aisle: photo('pink-aisle',141,101,'Décor','The ceremony aisle','Central aisle leading to a pink flower-covered stage',.88,1.04,1.03),
    car: photo('vintage-car',141,101,'Celebrations','Wedding arrival','Wedding couple beside a red vintage convertible',.78,1.06,1.02),
    carriage: photo('carriage',141,101,'Décor','Carriage in lights','Decorative carriage outlined in blue and green lights',.87,1.04,1.04),
    flowers: photo('floral-stage',141,101,'Décor','A floral backdrop','Flower garlands hanging over a brightly lit green and gold stage',.76,.94,1.01)
  }
};
