const upload = document.getElementById("upload");
const colorControls = document.getElementById("color-controls");
const filterControls = document.getElementById("filter-controls");
const sortSelect = document.getElementById("sort-select");
const legend = document.getElementById("legend");
const plotDiv = document.getElementById("plot");

let rawData = null; // full parsed data
let headers = []; // CSV headers in lowercase
let columnTypes = {}; // { columnName: "number" | "string" }
let colorMap = {}; // { subjectName: color }
let selectedSubjects = new Set();

// --- CSV Parsing ---
function parseCSV(text) {
  const lines = text.trim().split("\n");
  headers = lines[0].split(",").map((h) => h.trim().toLowerCase());

  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    if (cols.length < headers.length) continue;
    let row = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx];
    });
    data.push(row);
  }
  return data;
}

// --- Detect if columns are number or string ---
function detectColumnTypes(data, headers) {
  headers.forEach((h) => {
    const isNumeric = data.every((d) => !isNaN(parseFloat(d[h])));
    columnTypes[h] = isNumeric ? "number" : "string";
  });
}

// --- Build color pickers for subjects ---
function getDefaultColor(index) {
  const colors = [
    "#1f77b4",
    "#ff7f0e",
    "#2ca02c",
    "#d62728",
    "#9467bd",
    "#8c564b",
    "#e377c2",
    "#7f7f7f",
    "#bcbd22",
    "#17becf",
  ];
  return colors[index % colors.length];
}

function buildColorControls(subjects) {
  colorMap = {};
  colorControls.innerHTML = "<h4>Adjust Colors:</h4>";
  subjects.forEach((subject, i) => {
    const color = getDefaultColor(i);
    colorMap[subject] = color;

    const div = document.createElement("div");
    div.classList.add("color-picker-group");

    const label = document.createElement("label");
    label.textContent = subject;

    const input = document.createElement("input");
    input.type = "color";
    input.value = color;
    input.dataset.subject = subject;

    input.addEventListener("input", (e) => {
      colorMap[subject] = e.target.value;
      updateLegend();
      drawPlot();
    });

    div.appendChild(label);
    div.appendChild(input);
    colorControls.appendChild(div);
  });
}

// --- Build filter checkboxes ---
function buildFilterControls(subjects) {
  filterControls.innerHTML = "<h4>Filter by Subject:</h4>";
  subjects.forEach((subject) => {
    const div = document.createElement("div");
    div.classList.add("filter-group");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `filter-${subject}`;
    checkbox.value = subject;
    checkbox.checked = true;
    selectedSubjects.add(subject);

    checkbox.addEventListener("change", (e) => {
      if (e.target.checked) {
        selectedSubjects.add(subject);
      } else {
        selectedSubjects.delete(subject);
      }
      drawPlot();
    });

    const label = document.createElement("label");
    label.htmlFor = checkbox.id;
    label.textContent = subject;

    div.appendChild(checkbox);
    div.appendChild(label);
    filterControls.appendChild(div);
  });
}

// --- Build dynamic sort options ---
function buildSortOptions(headers) {
  sortSelect.innerHTML = ""; // clear current options
  headers.forEach((h) => {
    const label = h.charAt(0).toUpperCase() + h.slice(1);
    if (columnTypes[h] === "number") {
      // number asc + desc
      const ascOpt = document.createElement("option");
      ascOpt.value = `${h}_asc`;
      ascOpt.textContent = `${label} (asc)`;
      const descOpt = document.createElement("option");
      descOpt.value = `${h}_desc`;
      descOpt.textContent = `${label} (desc)`;
      sortSelect.appendChild(ascOpt);
      sortSelect.appendChild(descOpt);
    } else {
      // string asc + desc
      const ascOpt = document.createElement("option");
      ascOpt.value = `${h}_asc`;
      ascOpt.textContent = `${label} (A-Z)`;
      const descOpt = document.createElement("option");
      descOpt.value = `${h}_desc`;
      descOpt.textContent = `${label} (Z-A)`;
      sortSelect.appendChild(ascOpt);
      sortSelect.appendChild(descOpt);
    }
  });

  // Select a default sort (try test_asc or first option)
  if (headers.includes("test")) {
    sortSelect.value = "test_asc";
  } else {
    sortSelect.selectedIndex = 0;
  }
}

// --- Sorting data ---
function sortData(data, method) {
  const [col, direction] = method.split("_");
  const sorted = [...data];
  if (!col) return sorted;

  if (columnTypes[col] === "number") {
    sorted.sort((a, b) => {
      const aVal = parseFloat(a[col]);
      const bVal = parseFloat(b[col]);
      return direction === "asc" ? aVal - bVal : bVal - aVal;
    });
  } else {
    sorted.sort((a, b) => {
      const aVal = a[col];
      const bVal = b[col];
      if (aVal < bVal) return direction === "asc" ? -1 : 1;
      if (aVal > bVal) return direction === "asc" ? 1 : -1;
      return 0;
    });
  }
  return sorted;
}

// --- Update legend ---
function updateLegend() {
  legend.innerHTML = "<strong>Legend:</strong>";
  Object.entries(colorMap).forEach(([subject, color]) => {
    if (!selectedSubjects.has(subject)) return; // show only visible
    const item = document.createElement("div");
    item.className = "legend-item";

    const swatch = document.createElement("div");
    swatch.className = "legend-color";
    swatch.style.backgroundColor = color;

    const label = document.createElement("span");
    label.textContent = subject;

    item.appendChild(swatch);
    item.appendChild(label);
    legend.appendChild(item);
  });
}

// --- Draw plot ---
function drawPlot() {
  if (!rawData) return;

  console.log("Drawing surface plot...");

  // Determine key columns
  const subjectCol = headers.includes("subject")
    ? "subject"
    : headers.find((h) => columnTypes[h] === "string") || headers[0];

  const numericHeaders = headers.filter((h) => columnTypes[h] === "number");
  const xCol = headers.includes("test")
    ? "test"
    : numericHeaders[0] || headers[0];
  const yCol = headers.includes("grade")
    ? "grade"
    : numericHeaders.find((h) => h !== xCol) || headers[1];

  // Filter and sort
  const filteredData = rawData.filter((d) =>
    selectedSubjects.has(d[subjectCol]),
  );
  const sortedData = sortData(filteredData, sortSelect.value);

  // Get unique X and Y values
  const xValues = [...new Set(sortedData.map((d) => d[xCol]))]
    .map(Number)
    .filter((v) => !isNaN(v))
    .sort((a, b) => a - b);

  const yValues = [...new Set(sortedData.map((d) => d[subjectCol]))].sort();

  // Build Z matrix [y][x] = grade
  const zMatrix = yValues.map((subject) =>
    xValues.map((xVal) => {
      const match = sortedData.find(
        (d) => d[subjectCol] === subject && parseFloat(d[xCol]) === xVal
      );
      const val = match ? parseFloat(match[yCol]) : null;
      return isNaN(val) ? null : val;
    })
  );

  // Debug logs
  console.log("xValues:", xValues);
  console.log("yValues:", yValues);
  console.log("zMatrix:", zMatrix);

  const trace = {
    type: "surface",
    x: xValues,
    y: yValues,
    z: zMatrix,
    colorscale: "Viridis",
    showscale: true,
    hovertemplate: "X: %{x}<br>Y: %{y}<br>Z: %{z}<extra></extra>",
  };

  const layout = {
    margin: { l: 0, r: 0, b: 0, t: 0 },
    scene: {
      xaxis: { title: xCol.charAt(0).toUpperCase() + xCol.slice(1) },
      yaxis: { title: subjectCol.charAt(0).toUpperCase() + subjectCol.slice(1) },
      zaxis: { title: yCol.charAt(0).toUpperCase() + yCol.slice(1) },
    },
  };

  Plotly.newPlot(plotDiv, [trace], layout);
  updateLegend();
}

// --- Event Listeners ---
upload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    rawData = parseCSV(event.target.result);
    if (!rawData || rawData.length === 0) {
      alert("No valid data found in CSV.");
      return;
    }

    detectColumnTypes(rawData, headers);
    buildSortOptions(headers);

    // Determine subject column and unique subjects
    const subjectCol = headers.includes("subject")
      ? "subject"
      : headers.find((h) => columnTypes[h] === "string") || headers[0];
    const subjects = Array.from(
      new Set(rawData.map((d) => d[subjectCol])),
    ).sort();

    selectedSubjects = new Set(subjects);

    buildColorControls(subjects);
    buildFilterControls(subjects);

    drawPlot();
  };
  reader.readAsText(file);
});

sortSelect.addEventListener("change", () => {
  drawPlot();
});
