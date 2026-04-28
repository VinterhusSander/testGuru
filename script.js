const monthLabel = document.getElementById("monthLabel");
const calendarDays = document.getElementById("calendarDays");
const timeHeading = document.getElementById("timeHeading");
const timeSlotsContainer = document.getElementById("timeSlots");
const selectedInfo = document.getElementById("selectedInfo");
const confirmBtn = document.getElementById("confirmBtn");
const bookingForm = document.getElementById("bookingForm");
const confirmationSection = document.getElementById("confirmationSection");

const summaryName = document.getElementById("summaryName");
const summaryDateTime = document.getElementById("summaryDateTime");
const summaryEmail = document.getElementById("summaryEmail");
const summaryPhone = document.getElementById("summaryPhone");

const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

const today = new Date();
let currentDate = new Date(2026, 3, 1); // April 2026 som start
let selectedDate = null;
let selectedTime = null;

const availableTimes = [
  "09:00 - 09:45",
  "10:00 - 10:45",
  "11:00 - 11:45",
  "13:00 - 13:45",
  "14:00 - 14:45",
  "15:00 - 15:45"
];

const approvedBookings = [
  { date: "2026-04-14", time: "10:00 - 10:45" },
  { date: "2026-04-23", time: "11:00 - 11:45" }
];

function formatMonthYear(date) {
  return new Intl.DateTimeFormat("no-NO", {
    month: "long",
    year: "numeric"
  }).format(date);
}

function formatReadableDate(date) {
  return new Intl.DateTimeFormat("no-NO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(date);
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isPastDate(date) {
  const compare = new Date(date);
  compare.setHours(0, 0, 0, 0);

  const current = new Date(today);
  current.setHours(0, 0, 0, 0);

  return compare < current;
}

function renderCalendar() {
  calendarDays.innerHTML = "";
  monthLabel.textContent = capitalize(formatMonthYear(currentDate));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  let startDay = firstDay.getDay();
  startDay = startDay === 0 ? 6 : startDay - 1; // mandag som første dag

  for (let i = 0; i < startDay; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.className = "day empty";
    calendarDays.appendChild(emptyCell);
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    const date = new Date(year, month, day);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day";
    button.textContent = day;

    if (isPastDate(date)) {
      button.classList.add("disabled");
      button.disabled = true;
    }

    if (
      selectedDate &&
      formatDateKey(date) === formatDateKey(selectedDate)
    ) {
      button.classList.add("selected");
    }

    button.addEventListener("click", () => {
      if (button.disabled) return;

      selectedDate = date;
      selectedTime = null;
      renderCalendar();
      renderTimes();
      updateSelectionInfo();
    });

    calendarDays.appendChild(button);
  }
}

function renderTimes() {
  timeSlotsContainer.innerHTML = "";

  if (!selectedDate) {
    timeHeading.textContent = "Ingen dato valgt ennå.";
    return;
  }

  timeHeading.textContent = `Ledige tider ${formatReadableDate(selectedDate)}`;

  const dateKey = formatDateKey(selectedDate);

  const filteredTimes = availableTimes.filter((time) => {
    return !approvedBookings.some(
      (booking) => booking.date === dateKey && booking.time === time
    );
  });

  if (filteredTimes.length === 0) {
    timeSlotsContainer.innerHTML = "<p>Ingen ledige tider denne dagen.</p>";
    return;
  }

  filteredTimes.forEach((time) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "time-slot";
    button.textContent = time;

    if (selectedTime === time) {
      button.classList.add("selected");
    }

    button.addEventListener("click", () => {
      selectedTime = time;
      renderTimes();
      updateSelectionInfo();
    });

    timeSlotsContainer.appendChild(button);
  });
}

function updateSelectionInfo() {
  if (selectedDate && selectedTime) {
    selectedInfo.textContent = `Valgt tid: ${formatReadableDate(selectedDate)} kl. ${selectedTime}`;
    selectedInfo.classList.remove("warning");
    selectedInfo.classList.add("success");
    confirmBtn.disabled = false;
    confirmBtn.classList.remove("btn-disabled");
    confirmBtn.classList.add("btn-primary");
  } else {
    selectedInfo.textContent = "Vennligst velg en dato og tid først";
    selectedInfo.classList.add("warning");
    selectedInfo.classList.remove("success");
    confirmBtn.disabled = true;
    confirmBtn.classList.add("btn-disabled");
    confirmBtn.classList.remove("btn-primary");
  }
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!selectedDate || !selectedTime) {
    alert("Velg dato og tidspunkt først.");
    return;
  }

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();

  summaryName.textContent = name;
  summaryDateTime.textContent = `${formatReadableDate(selectedDate)} kl. ${selectedTime}`;
  summaryEmail.textContent = email;
  summaryPhone.textContent = phone;

  confirmationSection.classList.remove("hidden");
  confirmationSection.scrollIntoView({ behavior: "smooth" });

  bookingForm.reset();
  selectedDate = null;
  selectedTime = null;
  renderCalendar();
  renderTimes();
  updateSelectionInfo();
});

prevMonthBtn.addEventListener("click", () => {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  selectedDate = null;
  selectedTime = null;
  renderCalendar();
  renderTimes();
  updateSelectionInfo();
});

nextMonthBtn.addEventListener("click", () => {
  currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  selectedDate = null;
  selectedTime = null;
  renderCalendar();
  renderTimes();
  updateSelectionInfo();
});

renderCalendar();
renderTimes();
updateSelectionInfo();