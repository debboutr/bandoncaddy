const url = "https://rest.bandoncaddy.org";
// const url = "http://localhost:8047";

const courseNames = {
  bandon: "Bandon Dunes",
  pacific: "Pacific Dunes",
  trails: "Bandon Trails",
  oldmac: "Old Macdonald",
  sheep: "Sheep Ranch",
};

function $(selector) {
  return document.getElementById(selector);
}

window.addEventListener("DOMContentLoaded", () => {
  if ("geolocation" in navigator) {
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        console.log(pos.coords.latitude, pos.coords.longitude);
        findMeasure(pos, watchId);
      },
      (err) => console.error(err.message),
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 },
    );
  }
});

// Runs after the full page (including images) has loaded
window.addEventListener("load", () => {
  const on_site = JSON.parse(localStorage.getItem("on_site"));
  const course = localStorage.getItem("course");
  // if (on_site) {
  //   generateToast({
  //     message: `Welcome to ${course}! Play well!`,
  //   });
  // } else {
  //   generateToast({
  //     message: `Poke the Bear below v and find out how far you are from any hole @ the resort!`,
  //     length: "5000ms",
  //   });
  // }
  const s = $("holes");
  for (let i = 1; i < 19; i++) {
    let o = document.createElement("option");
    o.value = i;
    o.textContent = `#${i}`;
    o.setAttribute("data-hole", i);
    s.appendChild(o);
  }
});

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

function clickedMeasure(position, track, green) {
  // this request uses a known track and hole!
  const { latitude, longitude, accuracy } = position.coords;
  fetch(
    `${url}/measure?track=${track}&green=${green}&lat=${latitude}&lon=${longitude}`,
  )
    .then((response) => response.json())
    .then((data) => {
      console.log(data.course);
      assignData(data);
    })
    .catch((error) => console.log(error));
}

function assignData(d) {
  const stats = ["course", "yards", "par", "sq_ft", "front", "center", "back"];
  for (const stat of stats) {
    let e = $(stat);
    if (stat == "course") {
      e.textContent = courseNames[d[stat]];
    } else {
      e.textContent = d[stat].toLocaleString("en-US"); // add commas 16,666
    }
  }
}

function findMeasure(position, watchId) {
  // here is where we have to deal w/ starting watcher
  const { latitude, longitude, accuracy } = position.coords;
  const stats = ["par", "front", "center", "back"];
  fetch(`${url}/measure?lat=${latitude}&lon=${longitude}`)
    .then((response) => response.json())
    .then((data) => {
      // localStorage.setItem("on_site", data.on_site);
      // console.log(data.on_site);
      // console.log(typeof data.on_site);
      if (!data.on_site) {
        // console.log(data);
        navigator.geolocation.clearWatch(watchId);
        // alert("navigator is off!");
      }
      assignData(data);
      let holes = $("holes");
      holes.value = data.hole;
      const course = $(data.course);
      stageImage(course);
    })
    .catch((error) => console.log(error));
}

function courseMenuToggle() {
  let menu = $("course-container");
  let v = menu.style.display;
  // menu.style.visibility = v == "visible" ? "hidden" : "visible";
  menu.style.display = v == "none" ? "flex" : "none";
}

function stageImage(el) {
  let btnImg = $("shorty");
  btnImg.src = el.children[0].src;
  courseMenuToggle();
}

function clickNav(el) {
  localStorage.setItem("course", el.dataset.course);
  stageImage(el);
  getFromMenu();
}

$("holes").addEventListener("click", () => {
  getFromMenu();
});

async function getFromMenu() {
  const position = await getPosition();
  const track = localStorage.getItem("course") ?? "bandon";
  const green = $("holes");
  console.log("from getFromMenu()", green.value, track);
  clickedMeasure(position, track, green.value);
}

function getPosition(
  options = {
    enableHighAccuracy: true,
    timeout: 5000,
    maximumAge: 0,
  },
) {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });
}
