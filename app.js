const API_URL = "https://oracleapex.com/ords/revision_training/hr/employees/";

const tableBody = document.getElementById("tableBody");
const tableWrap = document.getElementById("tableWrap");
const state = document.getElementById("state");
const stats = document.getElementById("stats");
const searchInput = document.getElementById("searchInput");
const refreshBtn = document.getElementById("refreshBtn");

let employees = [];

const formatName = (employee) => employee.ename || "—";

const updateStats = (list) => {
  const count = list.length;
  const departments = new Set(list.map((item) => item.deptno).filter(Boolean));
  stats.textContent = `${count} employees across ${departments.size} departments.`;
};

const renderRows = (list) => {
  tableBody.innerHTML = "";

  if (!list.length) {
    state.textContent = "No employees match your search.";
    state.hidden = false;
    tableWrap.hidden = true;
    return;
  }

  const rows = list
    .map((employee) => {
      const name = formatName(employee);
      const salary = employee.sal ? `$${employee.sal}` : "—";
      const commission = employee.comm ? ` (comm $${employee.comm})` : "";
      return `
        <tr class="fade-in">
          <td>
            <div class="employee">
              <span class="employee__name">${name}</span>
              <span class="muted">#${employee.empno || "—"}</span>
            </div>
          </td>
          <td>
            <span class="badge">${employee.job || "—"}</span>
          </td>
          <td>${employee.deptno || "—"}</td>
          <td>${employee.mgr || "—"}</td>
          <td>${salary}${commission}</td>
        </tr>
      `;
    })
    .join("");

  tableBody.innerHTML = rows;
  state.hidden = true;
  tableWrap.hidden = false;
};

const applySearch = () => {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) {
    renderRows(employees);
    updateStats(employees);
    return;
  }

  const filtered = employees.filter((employee) => {
    const haystack = [
      formatName(employee),
      employee.empno,
      employee.job,
      employee.deptno,
      employee.mgr,
      employee.hiredate,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  });

  renderRows(filtered);
  updateStats(filtered);
};

const setLoading = (message) => {
  state.textContent = message;
  state.hidden = false;
  tableWrap.hidden = true;
};

const setError = (message) => {
  state.textContent = message;
  state.hidden = false;
  tableWrap.hidden = true;
};

const loadEmployees = async () => {
  setLoading("Fetching employees...");
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const data = await response.json();
    employees = Array.isArray(data.items) ? data.items : [];
    renderRows(employees);
    updateStats(employees);
  } catch (error) {
    setError("Unable to load employees right now. Try again soon.");
    console.error(error);
  }
};

searchInput.addEventListener("input", applySearch);
refreshBtn.addEventListener("click", loadEmployees);

loadEmployees();
