// Club shirts use classic colours with our own lettering and shield.
const white = '#fffaf3',
  navy = '#122342',
  ink = '#161725',
  gold = '#ffcb36';
const red = '#e11b37',
  blue = '#1353c4',
  sky = '#6dc9ff',
  green = '#00874c';
const denim = '#354362',
  sand = '#e4bb83',
  tan = '#864a30';
const kit = (club, top, trim, print, pattern = 'plain', alt = trim, legs = navy) => ({
  outfit: 'tee',
  top,
  trim,
  legs,
  shoes: white,
  scarf: false,
  kit: {club, print, pattern, alt},
});
const summer = (top, print, legs = sand, outfit = 'shirt') => ({
  outfit,
  top,
  print,
  legs,
  wear: 'summer',
  shoes: white,
  scarf: false,
  shorts: true,
});
const tee = (top, trim, stripe, legs = denim) => ({
  outfit: 'tee',
  top,
  trim,
  stripe,
  legs,
  wear: 'summer',
  shoes: white,
  scarf: false,
});
const coat = (top, scarf, outfit = 'wool', legs = navy) => ({
  outfit,
  top,
  legs,
  scarf,
  wear: 'winter',
  shoes: tan,
});
const jumper = (top, print, legs = denim) => ({
  outfit: 'tee',
  top,
  trim: top,
  print,
  legs,
  wear: 'winter',
  shoes: tan,
  fairIsle: true,
  scarf: false,
});
const tux = (top, tie, legs = ink) => ({
  outfit: 'cardigan',
  top,
  legs,
  tie,
  wear: 'formal',
  shoes: ink,
  scarf: false,
  trim: ink,
});
const looks = {
  kiritimati: [summer('#008d95', white), summer('#fe7a51', gold, navy)],
  auckland: [kit('AKL', ink, white, white, 'stripes', blue), tee('#c73f47', navy, white)],
  suva: [summer(white, '#2589ba', navy), tee('#20adaa', gold, navy)],
  sydney: [kit('SFC', sky, navy, navy), kit('WSW', red, ink, white, 'hoops', ink)],
  adelaide: [tee(white,red), kit('AUFC', red, navy, white)],
  brisbane: [kit('ROAR', '#ff7316', ink, ink), summer('#14705e', white)],
  darwin: [summer('#ffb033', '#ae3428', denim), tee('#2a92b9', navy, white)],
  tokyo: [kit('TOKYO', blue, white, white, 'stripes', red), coat('#343561', red, 'duffel')],
  seoul: [coat('#eee6db', '#214ba1', 'puffer'), kit('SEOUL', ink, red, white, 'stripes', red)],
  eucla: [tee('#f4ba53', tan, white), tee(navy,white,gold)],
  manila: [
    {...summer(red, null, navy), dots: white},
    {...summer(navy, null), dots: gold},
  ],
  taipei: [tux('#175357', gold), coat('#b22936', white, 'duffel')],
  singapore: [tux(white, ink), tux('#241c36', red)],
  bangkok: [summer('#6f49b5', '#ffbd5b'), summer('#097b77', '#f7eed2', navy)],
  jakarta: [kit('PERSIJA', red, white, white), summer('#174887', gold)],
  yangon: [tee(white, green), summer('#7b2c38', sand, navy)],
  dhaka: [tee('#007551', red, white), summer('#fdc65d', '#9c3425', navy)],
  kathmandu: [jumper('#ad2b40', white), coat('#15497a', '#ffc842', 'puffer')],
  kochi: [kit('KBFC', '#ffde22', blue, blue), summer('#098994', '#ffd853')],
  almaty: [coat('#ffc33c', navy, 'puffer'), jumper('#275979', white)],
  kabul: [coat('#736050', sand, 'duffel'), coat('#284b47', '#a3c6b8')],
  dubai: [tux(ink, gold), tux('#fff5dd', '#8f1936')],
  tbilisi: [jumper(white, '#a12142'), coat('#73263d', sand)],
  tehran: [kit('EST', blue, white, white), kit('PFC', red, white, white)],
  istanbul: [kit('GS', '#ac1436', '#ffa622', white, 'halves'), kit('FB', navy, gold, white, 'stripes', gold)],
  nairobi: [tee(red, green, ink), summer(green, white, navy)],
  athens: [kit('PAO', green, white, white), kit('AEK', gold, ink, ink)],
  capetown: [summer('#139e91', gold, white), tux('#262754', '#e4745a')],
  helsinki: [kit('HJK', white, blue, navy, 'stripes', blue), coat('#3b5695', white, 'puffer')],
  cairo: [kit('AHLY', red, white, white), kit('ZSC', white, red, red, 'bands')],
  stockholm: [kit('AIK', '#12141c', gold, gold), kit('DIF', '#123d85', sky, white, 'stripes', sky)],
  madrid: [kit('REAL', white, '#dca731', '#443390'), kit('ATLETI', red, blue, navy, 'stripes', white)],
  copenhagen: [kit('FCK', white, blue, blue), jumper('#c52c3b', white)],
  paris: [kit('PSG', '#132455', white, white, 'centre', red), tux(ink, '#cf2853')],
  rome: [kit('ROMA', '#9c1b33', '#ffaf16', '#ffca4a'), kit('LAZIO', sky, white, navy)],
  berlin: [kit('UNION', red, white, white), kit('BSC', blue, white, navy, 'stripes', white)],
  amsterdam: [kit('AJAX', white, red, white, 'panel', red), coat('#f77b1b', navy, 'puffer')],
  edinburgh: [kit('HEARTS', '#711d3e', white, white), kit('HIBS', green, white, white, 'sleeves')],
  london: [kit('AFC', red, white, white, 'sleeves'), kit('THFC', white, navy, navy)],
  reykjavik: [jumper('#252f58', white), jumper('#f1e4c4', '#9d2638', ink)],
  lisbon: [kit('SCP', green, white, white, 'hoops', white), kit('SLB', red, white, white)],
  mindelo: [summer('#235eb5', white), summer('#d94250', '#ffdd7d', white)],
  pontadelgada: [coat('#203f67', sand), kit('CDSC', red, white, white)],
  nuuk: [coat('#e83932', white, 'puffer'), jumper('#255751', '#f3d9a8')],
  noronha: [{...tee(white,white), shorts:true}, summer(white, green, white)],
};

// Dress existing locals without adding actors or changing their stage cues.
export function dressCrowd(city, people) {
  const outfits = looks[city];
  if (!outfits) return people;
  const eligible = people.filter(p => !p.kid && !p.scarfHead && !['strike','drum','guitar','still'].includes(p.act));
  // Prefer people in the open crowd. In seated or linked scenes, use the
  // front of the fixed cast instead.
  eligible.sort((a,b) => (b.fixed?.[1] ?? 10) - (a.fixed?.[1] ?? 10));
  return people.map(p => {
    const index = eligible.indexOf(p);
    const outfit = outfits[index];
    if (!outfit) return p;
    return {...p, stripe: false, dots: false, dress: false, ...outfit, number: index ? '7' : '10'};
  });
}
