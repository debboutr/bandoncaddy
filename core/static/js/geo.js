function getPosition(options = {}) {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}
const url = "http://localhost:8047";

function $(selector) {
  return document.getElementById(selector);
}

// Runs after the full page (including images) has loaded
window.addEventListener("load", () => {
  // repeaterClick();
  const on_site = JSON.parse(localStorage.getItem("on_site"));
  const course = localStorage.getItem("course");
  if (on_site) {
    generateToast({
      message: `Welcome to ${course}! Play well!`,
    });
  } else {
    generateToast({
      message: `Poke the Bear below v and find out how far you are from any hole @ the resort!`,
      length: "5000ms",
    });
  }
  const s = document.getElementById("holes");
  for (let i = 1; i < 19; i++) {
    let o = document.createElement("option");
    o.value = i;
    o.textContent = `#${i}`;
    o.setAttribute("data-hole", i);
    s.appendChild(o);
  }
});

const options = {
  enableHighAccuracy: true,
  timeout: 5000,
  maximumAge: 0,
};

function generateToast({
  message,
  background = "black",
  color = "#fffffe",
  length = "2000ms",
}) {
  toastContainer.insertAdjacentHTML(
    "beforeend",
    `<p
	class="toast"
	style="background-color: ${background};
	color: ${color};
	animation-duration: ${length}">
	${message}</p>`,
  );
  const toast = toastContainer.lastElementChild;
  toast.addEventListener("animationend", () => toast.remove());
}

(function initToast() {
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<div class="toast-container"></div>`,
  );
  toastContainer = document.querySelector(".toast-container");
})();

function new_measure(position, track, green) {
  const { latitude, longitude, accuracy } = position.coords;
  const stats = ["par", "sq_ft", "front", "center", "back"];
  fetch(
    `${url}/measure?track=${track}&green=${green}&lat=${latitude}&lon=${longitude}`,
  )
    .then((response) => response.json())
    .then((data) => {
      console.log(data.course);
      for (const stat of stats) {
        let e = $(stat);
        e.textContent = data[stat];
      }
      let holes = $("holes");
      holes.value = data.hole;
      let course = $(data.course);
    })
    .catch((error) => console.log(error));
}

function measure(position, course, hole) {
  // const url = "{{base_url}}"
  // const url = "https://rest.bandoncaddy.org";
  console.log(position.coords);
  const { latitude, longitude, accuracy } = position.coords;
  const latlon = $("latlon");
  latlon.textContent = `${latitude},${longitude}`;
  const track = "trails";
  const green = 12;
  const stats = ["par", "front", "center", "back"];
  console.log(green, track);
  fetch(
    `${url}/measure?track=${track}&green=${green}&lat=${latitude}&lon=${longitude}`,
  )
    .then((response) => response.json())
    .then((data) => {
      console.log(data);
      localStorage.setItem("on_site", data.on_site);
      for (const stat of stats) {
        let e = $(stat);
        e.textContent = data[stat];
      }
      let holes = $("holes");
      holes.value = data.hole;
      let course = $(data.course);
      console.log(data.course);
      fixUpImage(course);
      courseMenuToggle();
    })
    .catch((error) => console.log(error));
}

function error() {
  alert("Unable to retrieve your location");
}

function courseMenuToggle() {
  let menu = $("course-container");
  let v = menu.style.visibility;
  menu.style.visibility = v == "visible" ? "hidden" : "visible";
}

function fixUpImage(el) {
  let btnImg = $("shorty");
  btnImg.src = el.children[0].src;
  courseMenuToggle();
}

function clickNav(el) {
  localStorage.setItem("course", el.dataset.course);
  fixUpImage(el);
  getFromMenu();
}

$("holes").addEventListener("click", () => {
  getFromMenu();
});

async function getFromMenu() {
  const position = await getPosition();
  const track = localStorage.getItem("course") ?? "bandon";
  // the 2 lines below is for when they start clicking on holes before selecting a course
  localStorage.getItem("course") ?? fixUpImage($("bandon"));
  localStorage.getItem("course") ?? courseMenuToggle();
  const green = $("holes");
  console.log(position.coords.latitude, position.coords.longitude);
  console.log(green.value, track);
  new_measure(position, track, green.value);
}
