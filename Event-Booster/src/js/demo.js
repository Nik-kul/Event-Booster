const samples = [
  ['Eurovision 2021 finals!', '2021-05-13', 'Palace of Ukraine', 'Eurovision', 'eurovision', 'https://eurovision.tv/'],
  ['Atlas Weekend', '2021-06-09', 'VDNH', 'The Black Eyed Peas', 'atlas', 'https://atlasfestival.com/'],
  ['LP', '2021-07-27', 'Palace of Ukraine', 'LP', 'lp', 'https://www.iamlp.com/'],
  ['MONATIK', '2021-07-17', 'VDNH', 'MONATIK', 'monatik', 'https://monatik.com/']
];
const photos = {
  eurovision: new URL('../images/eurovision.jpg', import.meta.url).href,
  atlas: new URL('../images/atlas.jpg', import.meta.url).href,
  lp: new URL('../images/lp.jpg', import.meta.url).href,
  monatik: new URL('../images/monatik.jpg', import.meta.url).href
};
const order = [0,1,2,3,3,2,1,0,1,0,3,2,0,3,2,1,2,1,3,0];
export const demoEvents = Array.from({length:60}, (_, i) => {
  const [name,date,venue,artist,photo,url] = samples[order[i%20]];
  return {id:`demo-${i}`,name, demo:true, demoUrl:url,images:[{url:photos[photo],width:324,height:408}],dates:{start:{localDate:date,localTime:'20:00:00'}}, info: photo==='atlas'?'Atlas Weekend is a music festival in Ukraine. This sample event illustrates the original design.':'Sample event from the 2021 Event Booster design.', _embedded:{venues:[{name:venue,city:{name:'Kyiv'},country:{name:'Ukraine',countryCode:'UA'}}],attractions:[{id:`demo-artist-${photo}`,name:artist}]},priceRanges:[{type:'standard',min:300,max:500,currency:'UAH'},{type:'vip',min:1000,max:1500,currency:'UAH'}]};
});
