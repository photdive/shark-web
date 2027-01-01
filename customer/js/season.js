/* Summer look for the home page, switched from /admin (S.theme). The markup is the winter one;
   this swaps the seasonal words and artwork before the page script runs, so every feature stays. */
(function () {
  var S = null;
  try { S = window.SHARK_PUBLIC ? (window.SHARK_DATA || {}).sharkCat : JSON.parse(localStorage.getItem('sharkCat') || 'null'); } catch (e) {}
  if (!S || S.theme !== 'summer') return;
  document.documentElement.classList.add('summer');
  var nav = document.querySelector('header a[href$="#winter"]');
  if (nav) nav.textContent = 'الصيف';
  var copy = document.getElementById('rCopy');
  if (!copy) return;
  document.title = 'SHARK Home Appliances';
  var p = copy.querySelectorAll('p');
  p[0].textContent = 'موسم الصيف';
  copy.querySelector('h2').innerHTML = 'صيف بغداد.<br>احنا جاهزين.';
  p[1].textContent = 'مكيفات، مبردات ومراوح تتحمل حر العراق.';
  var cards = [['مكيفات', 'سبلت عمودي 3 طن', 'acs'], ['مبردات', 'مبردة هواء موديل 23000', 'fans']];
  [].forEach.call(copy.querySelectorAll('a'), function (a, i) {
    var span = a.querySelectorAll('span');
    span[0].textContent = cards[i][0];
    span[1].textContent = cards[i][1];
    a.setAttribute('href', 'shark-category.html#' + cards[i][2]);
  });
  var end = document.querySelectorAll('#rEnd p');
  if (end.length === 2) { end[0].innerHTML = 'هوا بارد.<br>صيف أهدأ.'; end[1].textContent = 'مبردات ومراوح شارك'; }
  var svg = document.getElementById('rSvg');
  if (svg) {
    svg.setAttribute('aria-label', 'مروحة تدور');
    svg.innerHTML = '<circle cx="100" cy="100" r="88" fill="none" stroke="#3A3E80" stroke-width="2"/><circle cx="100" cy="100" r="72" fill="none" stroke="#3A3E80" stroke-width="1" stroke-dasharray="3 6"/><g id="rBlades"><g class="blades" fill="#DC5A34"><path d="M100 100 C 92 70, 100 40, 120 34 C 128 56, 118 84, 100 100 Z"/><path d="M100 100 C 92 70, 100 40, 120 34 C 128 56, 118 84, 100 100 Z" transform="rotate(120 100 100)"/><path d="M100 100 C 92 70, 100 40, 120 34 C 128 56, 118 84, 100 100 Z" transform="rotate(240 100 100)"/></g></g><circle cx="100" cy="100" r="11" fill="#FFFEFC"/>';
  }
})();
