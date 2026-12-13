function $(selector) {
  return document.getElementById(selector);
}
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
  generateToast({
    message: "👊 you got this, kid! 👊",
  });
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(measure, error, options);
  } else {
    console.log("Geolocation not supported");
  }
}
function measure(position) {
  // const url = "{{base_url}}"
  const url = "https://rest.bandoncaddy.org";
  // console.log(position.coords);
  const { latitude, longitude, accuracy } = position.coords;
  const latlon = $("latlon");
  latlon.textContent = `${latitude},${longitude}`;

  const track = "pacific";
  const green = 0;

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
    })
    .catch((error) => console.log(error));
}

function error() {
  alert("Unable to retrieve your location");
}
