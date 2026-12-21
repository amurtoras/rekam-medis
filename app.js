const today = new Date();
const todayISO = formatISODate(today);

const patients = [
  { id: 1, record: "RM-2026-001", name: "Nadia Putri", birthDate: "1998-04-12", gender: "Perempuan", phone: "08•• •••• 1842", visitDate: todayISO, status: "Menunggu" },
  { id: 2, record: "RM-2026-002", name: "Rizky Pratama", birthDate: "1989-11-03", gender: "Laki-laki", phone: "08•• •••• 2051", visitDate: todayISO, status: "Konsultasi" },
  { id: 3, record: "RM-2026-003", name: "Siti Rahmawati", birthDate: "1976-07-26", gender: "Perempuan", phone: "08•• •••• 3190", visitDate: todayISO, status: "Selesai" },
  { id: 4, record: "RM-2026-004", name: "Andi Saputra", birthDate: "2001-02-18", gender: "Laki-laki", phone: "08•• •••• 4773", visitDate: shiftDate(today, 1), status: "Menunggu" }
];

const elements = {
  total: document.querySelector("#total-patients"),
  visits: document.querySelector("#today-visits"),
  waiting: document.querySelector("#waiting-patients"),
  completed: document.querySelector("#completed-patients"),
  navCount: document.querySelector("#nav-count"),
  table: document.querySelector("#patient-table-body"),
  empty: document.querySelector("#empty-state"),
  results: document.querySelector("#results-count"),
  search: document.querySelector("#patient-search"),
  filter: document.querySelector("#status-filter"),
  modal: document.querySelector("#patient-modal"),
  form: document.querySelector("#patient-form"),
  toast: document.querySelector("#toast"),
  agenda: document.querySelector("#agenda-list"),
  agendaEmpty: document.querySelector("#agenda-empty")
};

function formatISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(date, amount) {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + amount);
  return formatISODate(shifted);
}

function formatDate(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat("id-ID", options).format(new Date(`${value}T00:00:00`));
}

function patientAge(birthDate) {
  const born = new Date(`${birthDate}T00:00:00`);
  let age = today.getFullYear() - born.getFullYear();
  const birthdayPending = today.getMonth() < born.getMonth()
    || (today.getMonth() === born.getMonth() && today.getDate() < born.getDate());
  if (birthdayPending) age -= 1;
  return age;
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function statusClass(status) {
  return `status-${status.toLowerCase()}`;
}

function renderPatientRow(patient) {
  const row = document.createElement("tr");
  const nameCell = document.createElement("td");
  const nameWrap = document.createElement("div");
  const avatar = document.createElement("span");
  const nameCopy = document.createElement("span");
  const name = document.createElement("strong");
  const details = document.createElement("span");
  const recordCell = document.createElement("td");
  const visitCell = document.createElement("td");
  const statusCell = document.createElement("td");
  const actionCell = document.createElement("td");
  const status = document.createElement("span");
  const removeButton = document.createElement("button");

  nameWrap.className = "patient-name-cell";
  avatar.className = "patient-avatar";
  avatar.textContent = initials(patient.name);
  avatar.setAttribute("aria-hidden", "true");
  nameCopy.className = "patient-name-copy";
  name.textContent = patient.name;
  details.textContent = `${patientAge(patient.birthDate)} tahun · ${patient.gender}`;
  nameCopy.append(name, details);
  nameWrap.append(avatar, nameCopy);
  nameCell.append(nameWrap);

  recordCell.className = "record-number";
  recordCell.textContent = patient.record;
  visitCell.textContent = formatDate(patient.visitDate);
  status.className = `status-pill ${statusClass(patient.status)}`;
  status.textContent = patient.status;
  statusCell.append(status);

  removeButton.className = "row-action";
  removeButton.type = "button";
  removeButton.textContent = "×";
  removeButton.setAttribute("aria-label", `Hapus ${patient.name}`);
  removeButton.addEventListener("click", () => removePatient(patient.id));
  actionCell.append(removeButton);

  row.append(nameCell, recordCell, visitCell, statusCell, actionCell);
  return row;
}

function renderPatients() {
  const query = elements.search.value.trim().toLocaleLowerCase("id");
  const selectedStatus = elements.filter.value;
  const matching = patients.filter((patient) => {
    const matchesQuery = patient.name.toLocaleLowerCase("id").includes(query)
      || patient.record.toLocaleLowerCase("id").includes(query);
    return matchesQuery && (selectedStatus === "all" || patient.status === selectedStatus);
  });

  elements.table.replaceChildren(...matching.map(renderPatientRow));
  elements.empty.hidden = matching.length > 0;
  elements.results.textContent = `Menampilkan ${matching.length} dari ${patients.length} pasien`;
  elements.navCount.textContent = String(patients.length);
  renderStats();
  renderAgenda();
}

function renderStats() {
  const visits = patients.filter((patient) => patient.visitDate === todayISO);
  elements.total.textContent = String(patients.length);
  elements.visits.textContent = String(visits.length);
  elements.waiting.textContent = String(visits.filter((patient) => patient.status === "Menunggu").length);
  elements.completed.textContent = String(visits.filter((patient) => patient.status === "Selesai").length);
}

function renderAgenda() {
  const visits = patients.filter((patient) => patient.visitDate === todayISO);
  elements.agenda.replaceChildren();
  elements.agendaEmpty.hidden = visits.length > 0;

  visits.slice(0, 4).forEach((patient, index) => {
    const item = document.createElement("div");
    const time = document.createElement("span");
    const line = document.createElement("span");
    const copy = document.createElement("span");
    const name = document.createElement("strong");
    const status = document.createElement("span");
    item.className = "agenda-item";
    time.className = "agenda-time";
    time.textContent = `${String(9 + index * 2).padStart(2, "0")}:00`;
    line.className = "agenda-line";
    copy.className = "agenda-copy";
    name.textContent = patient.name;
    status.textContent = patient.status;
    copy.append(name, status);
    item.append(time, line, copy);
    elements.agenda.append(item);
  });
}

function openModal() {
  elements.modal.hidden = false;
  document.body.style.overflow = "hidden";
  elements.form.elements.name.focus();
}

function closeModal() {
  elements.modal.hidden = true;
  document.body.style.overflow = "";
  document.querySelector("#add-patient-button").focus();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => elements.toast.classList.remove("show"), 2800);
}

function removePatient(id) {
  const index = patients.findIndex((patient) => patient.id === id);
  if (index < 0) return;
  const [removed] = patients.splice(index, 1);
  renderPatients();
  showToast(`Data demo ${removed.name} telah dihapus.`);
}

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(today);
document.querySelector("#calendar-day").textContent = new Intl.DateTimeFormat("id-ID", { day: "numeric" }).format(today);
document.querySelector("#calendar-full-date").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
}).format(today);
document.querySelector("#current-year").textContent = String(today.getFullYear());

document.querySelector("#add-patient-button").addEventListener("click", openModal);
document.querySelector("#close-modal").addEventListener("click", closeModal);
document.querySelector("#cancel-modal").addEventListener("click", closeModal);
elements.modal.addEventListener("click", (event) => {
  if (event.target === elements.modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !elements.modal.hidden) closeModal();
});
elements.search.addEventListener("input", renderPatients);
elements.filter.addEventListener("change", renderPatients);
elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!elements.form.reportValidity()) return;

  const formData = new FormData(elements.form);
  const nextId = Math.max(0, ...patients.map((patient) => patient.id)) + 1;
  patients.unshift({
    id: nextId,
    record: `RM-${today.getFullYear()}-${String(nextId).padStart(3, "0")}`,
    name: String(formData.get("name")).trim(),
    birthDate: String(formData.get("birthDate")),
    gender: String(formData.get("gender")),
    phone: String(formData.get("phone")).trim() || "—",
    visitDate: String(formData.get("visitDate")),
    status: String(formData.get("status"))
  });

  elements.form.reset();
  closeModal();
  elements.search.value = "";
  elements.filter.value = "all";
  renderPatients();
  showToast("Pasien demo berhasil ditambahkan.");
});

document.querySelectorAll(".side-nav .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".side-nav .nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    document.querySelector("#current-page").textContent = link.dataset.section === "patients" ? "Data pasien" : "Dashboard";
    document.querySelector(".sidebar").classList.remove("is-open");
  });
});
document.querySelector("#view-all-button").addEventListener("click", () => {
  elements.search.value = "";
  elements.filter.value = "all";
  renderPatients();
  elements.search.focus();
});
document.querySelector("#menu-toggle").addEventListener("click", () => {
  document.querySelector(".sidebar").classList.toggle("is-open");
});

elements.form.elements.visitDate.value = todayISO;
elements.form.elements.birthDate.max = todayISO;
renderPatients();
