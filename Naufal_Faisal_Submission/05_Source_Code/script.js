/* =====================================================================
   SCRIPT.JS - how the page BEHAVES.
   The DOM = the browser's live copy of the HTML that JavaScript can change.
   Pattern used everywhere:  find an element  ->  listen for an event  ->  change something.
   ===================================================================== */

/* ---------- 1. MOBILE MENU ---------- */
// getElementById finds ONE element by its id. const = a variable that is never reassigned.
const menuBtn = document.getElementById('menu-btn');
const nav = document.getElementById('nav');

// addEventListener('click', fn) = "when this is clicked, run fn"
menuBtn.addEventListener('click', function () {
  // classList.toggle adds the class 'open' if missing, removes it if present.
  // It returns true when the class is now ON. CSS shows the menu when .open exists.
  const isOpen = nav.classList.toggle('open');
  // aria-expanded tells screen readers whether the menu is open.
  menuBtn.setAttribute('aria-expanded', isOpen);
});

// Close the menu after a link is chosen. e.target = the exact element that was clicked.
nav.addEventListener('click', function (e) {
  if (e.target.tagName === 'A') {
    nav.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
});

/* ---------- 2. PROJECT FILTER ---------- */
// querySelectorAll finds EVERY match and returns a list.
const cards = document.querySelectorAll('.card');
const filterButtons = document.querySelectorAll('#filters button');
const search = document.getElementById('search');
const emptyMessage = document.getElementById('empty');
let category = 'all';      // let = a variable that CAN change (the selected category)

function applyFilter() {
  const text = search.value.trim().toLowerCase();   // trim removes spaces; lowercase ignores capitals
  let shown = 0;                                    // counts the visible cards
  cards.forEach(function (card) {                   // forEach = do this for every card
    // dataset.category reads the HTML attribute data-category="NLP"
    const matchesCategory = category === 'all' || card.dataset.category === category;
    // includes() checks whether the card's text contains the search text
    const matchesText = card.textContent.toLowerCase().includes(text);
    // A card shows only if BOTH are true (&& means AND). ! means NOT.
    card.hidden = !(matchesCategory && matchesText);
    if (!card.hidden) shown++;
  });
  // EMPTY STATE: if no card is visible, show the "No projects match" message.
  emptyMessage.hidden = shown > 0;
}

filterButtons.forEach(function (btn) {
  btn.addEventListener('click', function () {
    category = btn.dataset.filter;                  // remember which button was pressed
    // Mark only the clicked button as pressed (CSS styles it dark)
    filterButtons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
    applyFilter();
  });
});
search.addEventListener('input', applyFilter);      // 'input' fires on every keystroke

// Reset button: go back to "all" and clear the search box
document.getElementById('reset').addEventListener('click', function () {
  category = 'all';
  search.value = '';
  filterButtons.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === 'all'); });
  applyFilter();
});

/* ---------- 3. OPEN THE RIGHT CASE STUDY ---------- */
// A link like href="#case-marine" puts '#case-marine' in location.hash.
// We find the <details> with that id and open it.
function openCaseStudy() {
  const target = document.querySelector(location.hash || '#none');
  if (target && target.tagName === 'DETAILS') target.open = true;
}
window.addEventListener('hashchange', openCaseStudy);  // runs whenever the # part changes
openCaseStudy();                                       // also runs once when the page loads

/* ---------- 4. CONTACT FORM VALIDATION ---------- */
// This is a DEMO form: nothing is sent to a server. The brief forbids a fake "Message sent".
const form = document.getElementById('form');
const statusMsg = document.getElementById('status');

// Small helper: read a field's text without extra spaces
function val(id) { return document.getElementById(id).value.trim(); }

// Checks ONE field. Returns true if valid, false if not.
function checkField(id) {
  const input = document.getElementById(id);
  const error = document.getElementById(id + '-error');   // the <span> that shows the message
  const value = val(id);
  let message = '';
  if (value === '') {
    message = 'This field is required.';                  // required-field validation
  } else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    // REGEX = a text pattern: some non-space/non-@ characters, an @, more characters, a dot, more characters.
    // It checks the FORMAT only; it cannot prove the address exists.
    message = 'Enter a valid email address, like name@example.com.';
  }
  error.textContent = message;                            // show (or clear) the field-level error
  input.setAttribute('aria-invalid', message !== '');     // lets CSS and screen readers flag it
  return message === '';
}

form.addEventListener('submit', function (e) {
  e.preventDefault();       // stop the browser's normal submit so WE can validate first
  let allValid = true;
  ['name', 'email', 'subject', 'message'].forEach(function (id) {
    if (!checkField(id)) allValid = false;                // check every field, even after one fails
  });
  if (!allValid) {
    // We never clear the fields, so the user's typing is preserved.
    statusMsg.textContent = 'Please fix the highlighted fields.';
    return;                                               // stop here
  }
  const body = 'From: ' + val('name') + ' (' + val('email') + ')\n\n' + val('message');
  // Honest feedback: we say nothing was sent.
  statusMsg.textContent = 'Your email app should open. Nothing was sent from this page.';
  // mailto: opens the visitor's email app. encodeURIComponent makes spaces and symbols URL-safe.
  location.href = 'mailto:cjoe3659@gmail.com?subject=' + encodeURIComponent(val('subject')) +
                  '&body=' + encodeURIComponent(body);
});

/* ---------- 5. BACK-TO-TOP BUTTON AND ACTIVE SECTION ---------- */
const topBtn = document.getElementById('top');
const sections = document.querySelectorAll('main section');
const navLinks = document.querySelectorAll('#nav a');

window.addEventListener('scroll', function () {          // fires continuously while scrolling
  topBtn.hidden = window.scrollY < 500;                  // show the button after 500px of scrolling
  let current = '';
  sections.forEach(function (s) {
    // getBoundingClientRect().top = distance from the top of the screen.
    // The last section that has reached the top is the "current" one.
    if (s.getBoundingClientRect().top <= 120) current = s.id;
  });
  navLinks.forEach(function (a) {
    // classList.toggle(name, true/false) adds or removes 'active' based on the comparison
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});
topBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
