const latlon = document.getElementById("latlon");
const course = document.getElementById("course");
const hole = document.getElementById("hole");
const front = document.getElementById("front");
const center = document.getElementById("center");
const back = document.getElementById("back");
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
  console.log(url);
  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;
  const accuracy = position.coords.accuracy;
  // const show = true;
  console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
  latlon.textContent = `${latitude},${longitude}`;
  // fetch(`http://127.0.0.1:8047/green/13??lat=${latitude}&lon=${longitude}`)
  let green = 17;
  let track = "trails";
  fetch(
    //`http://bandonapi.debbout.info/green/13?lat=${latitude}&lon=${longitude}`,
    `${url}/measure?track=${track}&green=${green}&lat=${latitude}&lon=${longitude}`,
  )
    .then((response) => response.json())
    .then((data) => {
      course.textContent = data.course;
      hole.textContent = data.hole;
      front.textContent = data.front;
      center.textContent = data.center;
      back.textContent = data.back;
    })
    .catch((error) => console.log(error));
}

function error() {
  alert("Unable to retrieve your location");
}
