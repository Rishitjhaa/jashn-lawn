(() => {
  const S = window.SITE, photos = ASSETS.gallery;
  const address = S.street + ', ' + S.city;
  Object.assign(S, {
    showPlaceholders: false,
    logo: {banner:'assets/jashn/wordmark.svg'},
    whatsapp: S.phone,
    contact: {phone:S.displayPhone, address},
    nav: [['Location','#location'],['The Venue','#venue'],['Celebrations','#celebrate'],['Gallery','#gallery']],
    hero: {img: ASSETS.poster, video: ASSETS.video, title:'Jashn Lawns', sub:'Weddings and social gatherings in Khargapur, Lucknow.'},
    location: {title:'Visit Jashn Lawns',intro:'Find us on Khargapur Road, behind Green Palm Lawn. Call ahead to arrange a visit.', streetAddress:address, embedUrl:S.embed, directionsUrl:S.directions},
    intro: {eyebrow:'Welcome to Jashn Lawns',title:'Room to gather.',text:'Bring both sides of the family together for a wedding, or gather your closest friends for an evening on the lawn. Jashn Lawns is a spacious event venue in Gomti Nagar, Lucknow.'},
    venues: [
      {name:'The Lawn',img:ASSETS.poster,text:'An open-air setting for weddings and family gatherings.'},
      {name:'The Indoor Stage',img:photos.hall.src,text:'A closer look at the draped stage and indoor seating.'}
    ],
    details: [
      {id:'lawn',label:'Open air',fields:[['Location','Khargapur, Gomti Nagar'],['Enquiries','Share your preferred date and guest count.']],accommodation:[]},
      {id:'indoor',label:'Indoors',fields:[['In the gallery','Stage décor and seating'],['Enquiries','Ask about arrangements for your ceremony.']],accommodation:[]}
    ],
    celebrate:['welcome','swing','towers','car','ganesh','stage'].map(k=>[photos[k].title,photos[k].src]),
    statement:{quote:'An invitation to celebrate together.',text:'Tell us when you would like to gather and how many guests you expect. We’ll help you plan a visit and discuss your celebration.',stats:[]},
    gallery:Object.values(photos).filter(p=>p!==photos.hall).map(p=>[p.src,p.alt]),
    catalogue:{title:'Explore Our Venue',intro:'The lawn, the indoor stage and celebrations at Jashn Lawns.',backLabel:'Back to home',groups:[
      {id:'lawn',name:'The Lawn',photos:['gateway','dining','walkway','welcome','towers','car'].map(k=>photos[k])},
      {id:'indoor',name:'Stage & Décor',photos:['hall','stage','flowers','aisle','ganesh','swing','carriage'].map(k=>photos[k])}
    ]},
    seo:{sameAs:[S.directions]}
  });
  const grades = new Map(Object.values(photos).map(p=>[p.src,p.grade]));
  const style = document.createElement('style');
  style.textContent = Array.from(grades, ([src,grade])=>'img[src$="'+src+'"]{filter:'+grade+'}').join('\n');
  document.head.append(style);
})();