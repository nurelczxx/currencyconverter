const API_URL = "https://open.er-api.com/v6/latest/USD";
const amount = document.getElementById("amount");
const result = document.getElementById("result");
const from = document.getElementById("from");
const to = document.getElementById("to");
const rateText = document.getElementById("rate");
const updatedText = document.getElementById("updated");
let rates = {};
let currencyNames = {};

const flagCountries = {
  USD:"us", EUR:"eu", GBP:"gb", JPY:"jp", CNY:"cn", CAD:"ca", AUD:"au",
  CHF:"ch", NZD:"nz", SGD:"sg", HKD:"hk", INR:"in", KRW:"kr", RUB:"ru",
  KGS:"kg", KZT:"kz", TRY:"tr", AED:"ae", SAR:"sa", THB:"th", VND:"vn",
  UAH:"ua", PLN:"pl", SEK:"se", NOK:"no", DKK:"dk", MXN:"mx", BRL:"br",
  ZAR:"za", ISK:"is", CZK:"cz", HUF:"hu", RON:"ro", BGN:"bg", GEL:"ge",
  AMD:"am", AZN:"az", BYN:"by", MDL:"md", UZS:"uz", PKR:"pk", BDT:"bd",
  IDR:"id", MYR:"my", PHP:"ph", TWD:"tw", ILS:"il", EGP:"eg", NGN:"ng",
  KES:"ke", GHS:"gh", XOF:"sn", XAF:"cm", CLP:"cl", COP:"co", ARS:"ar",
  PEN:"pe", DOP:"do", CRC:"cr", JMD:"jm", LKR:"lk", NPR:"np"
};
const names = {
  USD:"Доллар США", EUR:"Евро", GBP:"Фунт стерлингов", JPY:"Японская иена",
  CNY:"Китайский юань", KGS:"Киргизский сом", KZT:"Казахстанский тенге",
  RUB:"Российский рубль", TRY:"Турецкая лира", AED:"Дирхам ОАЭ",
  INR:"Индийская рупия", CHF:"Швейцарский франк", CAD:"Канадский доллар",
  AUD:"Австралийский доллар", SGD:"Сингапурский доллар", KRW:"Южнокорейская вона",
  UZS:"Узбекский сум", GEL:"Грузинский лари", UAH:"Украинская гривна",
  PLN:"Польский злотый", THB:"Тайский бат", VND:"Вьетнамский донг"
};

function flagUrl(code) {
  const country = flagCountries[code];
  return country ? `https://flagcdn.com/w40/${country}.png` : "";
}
function showFlag(id, code) {
  const img = document.getElementById(id);
  img.src = flagUrl(code);
  img.alt = flagCountries[code] ? `Флаг: ${code}` : "";
  img.hidden = !flagCountries[code];
}
function fillSelect(select, query = "") {
  const current = select.value;
  const q = query.trim().toLowerCase();
  const entries = Object.keys(rates).filter(code =>
    !q || code.toLowerCase().includes(q) || (names[code] || "").toLowerCase().includes(q)
  );
  select.replaceChildren();
  entries.forEach(code => {
    select.add(new Option(`${code} — ${names[code] || code}`, code));
  });
  if (entries.includes(current)) select.value = current;
  else if (entries.length) select.value = entries[0];
}
function convert() {
  if (!rates[from.value] || !rates[to.value]) return;
  const rate = rates[to.value] / rates[from.value];
  rateText.textContent = `1 ${from.value} = ${rate.toFixed(4)} ${to.value}`;
  result.value = amount.value !== "" && Number(amount.value) >= 0
    ? (Number(amount.value) * rate).toFixed(2) : "";
  showFlag("fromFlag", from.value);
  showFlag("toFlag", to.value);
}
function swap() {
  const oldFrom = from.value;
  from.value = to.value;
  to.value = oldFrom;
  convert();
}
async function loadRates() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Network error");
    const data = await response.json();
    rates = data.rates || {};
    fillSelect(from);
    fillSelect(to);
    from.value = rates.SGD ? "SGD" : "USD";
    to.value = rates.USD ? "USD" : Object.keys(rates)[0];
    convert();
    updatedText.textContent = `Обновлено: ${new Date(data.time_last_update_utc || Date.now()).toLocaleString("ru-RU")}`;
  } catch (error) {
    rateText.textContent = "Не удалось загрузить курсы. Проверьте интернет и обновите страницу.";
  }
}
document.getElementById("fromSearch").addEventListener("input", e => { fillSelect(from, e.target.value); convert(); });
document.getElementById("toSearch").addEventListener("input", e => { fillSelect(to, e.target.value); convert(); });
amount.addEventListener("input", convert);
from.addEventListener("change", convert);
to.addEventListener("change", convert);
document.getElementById("swap").addEventListener("click", swap);
loadRates();
