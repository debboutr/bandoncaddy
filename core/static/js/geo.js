function $(selector) {
  return document.getElementById(selector);
}

// Runs after the full page (including images) has loaded
window.addEventListener("load", () => {
  const s = document.getElementById("holes");
  for (let i = 1; i < 19; i++) {
    let o = document.createElement("option");
    o.value = i;
    o.textContent = `#${i}`;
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
  background = "tomato",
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

function handleLocationClick() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(measure, error, options);
  } else {
    console.log("Geolocation not supported");
  }
  generateToast({
    message: "👊 you got this, kid! 👊",
  });
}
function measure(position) {
  // const url = "{{base_url}}"
  const url = "https://rest.bandoncaddy.org";
  console.log(position.coords);
  const { latitude, longitude, accuracy } = position.coords;
  const latlon = $("latlon");
  latlon.textContent = `${latitude},${longitude}`;

  const track = "trails";
  const green = 12;

  const stats = ["course", "hole", "front", "center", "back"];
  fetch(
    `${url}/measure?track=${track}&green=${green}&lat=${latitude}&lon=${longitude}`,
  )
    .then((response) => response.json())
    .then((data) => {
      for (const stat of stats) {
        let e = $(stat);
        e.textContent = data[stat];
      }
      let holes = $("holes");
      holes.value = data.hole;
      let course = $(data.course);
      fixUpImage(course);
      courseMenuToggle();
    })
    .catch((error) => console.log(error));
}

function error() {
  alert("Unable to retrieve your location");
}

function courseMenuToggle() {
  let menu = document.getElementById("course-container");
  let v = menu.style.visibility;
  menu.style.visibility = v == "visible" ? "hidden" : "visible";
}

function fixUpImage(el) {
  let btnImg = document.getElementById("shorty");
  btnImg.src = el.children[0].src;
  console.log(el.children[0].src);
  console.log(btnImg);
  courseMenuToggle();
}
