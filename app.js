const source = new URL("https://latitude.app.br/presentation/?imoveis=361643%2C359179%2C162193%2C160015%2C121010%2C106206%2C399241%2C363748%2C330474%2C141177%2C74198&empresaId=45bdffcb-bb59-43a1-9edf-258c3aa5177e&corretorId=3aeebd6f-336b-4a74-aa22-6a1e41354920");
const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});
const grid = document.querySelector('#grid');
const count = document.querySelector('#count');
const sort = document.querySelector('#sort');
const filters = [...document.querySelectorAll('[data-filter]')];
const detail = document.querySelector('#detail');
const detailPhoto = document.querySelector('#detail-photo');
const position = document.querySelector('#position');
const featured = homes.find(home => home.code === '359179');
let activeCondo = 0;
let selectedHome;
let photoIndex = 0;
let openingButton;

document.querySelector('#hero-photo').src = featured.photos[0];

function element(tag, className, text) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text) result.textContent = text;
  return result;
}

function houseFacts(home, full = false) {
  const facts = [home.area + ' m² construídos', home.suites + ' suítes'];
  if (full) {
    facts.push(home.bedrooms + ' quartos', home.lot + ' m² de terreno', 'Ref. ' + home.code);
  }
  if (home.parking) facts.push(home.parking + ' vagas');
  return facts.map(fact => element('li', '', fact));
}

function card(home) {
  const article = element('article', 'card');
  article.dataset.code = home.code;
  const media = element('div', 'card-media');
  const image = element('img');
  image.src = home.photos[0];
  image.alt = 'Foto do imóvel ' + home.code;
  image.loading = 'lazy';
  media.append(image, element('span', 'condo', 'Alphaville ' + home.condo));

  const body = element('div', 'card-body');
  const facts = element('ul', 'facts');
  facts.append(...houseFacts(home));
  const button = element('button', '', 'Ver fotos e detalhes');
  button.type = 'button';
  button.setAttribute('aria-label', 'Ver fotos e detalhes: ' + home.title);
  button.addEventListener('click', () => openDetail(home, button));
  body.append(element('h3', '', home.title), element('p', 'price', money.format(home.price)), facts, button);
  article.append(media, body);
  return article;
}

function render() {
  const results = homes.filter(home => !activeCondo || home.condo === activeCondo);
  const metric = value => Number(value.replace(',', '.'));
  const orders = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'area-desc': (a, b) => metric(b.area) - metric(a.area),
  };
  results.sort(orders[sort.value]);
  grid.replaceChildren(...results.map(card));
  count.textContent = results.length + (results.length === 1 ? ' imóvel' : ' imóveis');
}

function showPhoto(index) {
  const total = selectedHome.photos.length;
  photoIndex = (index + total) % total;
  detailPhoto.src = selectedHome.photos[photoIndex];
  detailPhoto.alt = 'Foto ' + (photoIndex + 1) + ' do imóvel ' + selectedHome.code;
  position.textContent = (photoIndex + 1) + ' de ' + total;
}

function openDetail(home, button) {
  selectedHome = home;
  openingButton = button;
  document.querySelector('#detail-condo').textContent = 'Alphaville ' + home.condo + ' · Granja Marileusa';
  document.querySelector('#detail-title').textContent = home.title;
  document.querySelector('#detail-price').textContent = money.format(home.price);
  document.querySelector('#detail-description').textContent = home.rent
    ? home.description + ' Também anunciada para locação por ' + money.format(home.rent) + ' por mês.'
    : home.description;
  document.querySelector('#detail-facts').replaceChildren(...houseFacts(home, true));
  const message = 'Olá! Gostaria de informações sobre o imóvel ' + home.code + ' no Alphaville ' + home.condo + ', em Uberlândia.';
  document.querySelector('#detail-contact').href = 'https://wa.me/5534998609660?text=' + encodeURIComponent(message);
  const listing = new URL(source);
  listing.searchParams.set('imoveis', home.code);
  document.querySelector('#detail-origin').href = listing.href;
  showPhoto(0);
  detail.showModal();
  detail.scrollTop = 0;
}

for (const filter of filters) {
  filter.addEventListener('click', () => {
    activeCondo = Number(filter.dataset.filter);
    for (const item of filters) item.setAttribute('aria-pressed', String(item === filter));
    render();
  });
}
sort.addEventListener('change', render);
document.querySelector('#prev').addEventListener('click', () => showPhoto(photoIndex - 1));
document.querySelector('#next').addEventListener('click', () => showPhoto(photoIndex + 1));
document.querySelector('.close').addEventListener('click', () => detail.close());
detail.addEventListener('close', () => openingButton?.focus());
detail.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});
render();
