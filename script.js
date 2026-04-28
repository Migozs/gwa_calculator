// --- ARRAYS TO STORE SUBJECT DATA ---
var grades = [];
var units = [];
var products = [];

// --- GET ELEMENTS FROM THE PAGE ---
var subjectList = document.getElementById("subjectList");
var gwaValueElement = document.getElementById("gwaValue");
var gradeSelect = document.getElementById("gradeSelect");
var unitSelect = document.getElementById("unitSelect");
var honorStatusElement = document.getElementById("honorStatus");

// --- TICKER ANIMATION VARIABLES ---
var tickerInterval = null;
var currentDisplayValue = 0;

// --- TICKER ANIMATION FUNCTION ---
// Counts up or down from the old GWA value to the new GWA value step by step
function animateTicker(targetValue) {

    // Stop any animation that is already running
    if (tickerInterval !== null) {
        clearInterval(tickerInterval);
        tickerInterval = null;
    }

    var startValue = currentDisplayValue;
    var totalSteps = 40;
    var stepTime = 20; // milliseconds per step (40 steps x 20ms = 800ms total)
    var currentStep = 0;

    // Calculate how much to add each step
    var stepAmount = (targetValue - startValue) / totalSteps;

    tickerInterval = setInterval(function() {
        currentStep = currentStep + 1;

        var newValue = startValue + (stepAmount * currentStep);

        // Show the current rolling value with 2 decimal places
        gwaValueElement.innerText = newValue.toFixed(2);

        // When all steps are done, stop and lock to the exact target
        if (currentStep >= totalSteps) {
            clearInterval(tickerInterval);
            tickerInterval = null;
            gwaValueElement.innerText = targetValue.toFixed(2);
            currentDisplayValue = targetValue;
        }

    }, stepTime);
}


// --- A. ADD BUTTON CLICK ---
document.getElementById("addBtn").addEventListener("click", function() {

    var gradeValue = gradeSelect.value;
    var unitValue = unitSelect.value;

    // Check that both dropdowns have a selection
    if (gradeValue === "" || unitValue === "") {
        alert("Please select both grade and units.");
        return;
    }

    var parsedGrade = parseFloat(gradeValue);
    var parsedUnit = parseInt(unitValue);

    // Add to arrays
    grades.push(parsedGrade);
    units.push(parsedUnit);
    products.push(parsedGrade * parsedUnit);

    // Recalculate and re-render
    calculateGWA();
    renderSubjectList();

    // Reset dropdowns back to placeholder
    gradeSelect.selectedIndex = 0;
    unitSelect.selectedIndex = 0;
});


// --- B. RENDER SUBJECT LIST ---
function renderSubjectList() {

    // Wipe the list clean
    subjectList.innerHTML = "";

    // Loop through every subject and create a row for it
    var i = 0;
    while (i < grades.length) {

        var item = document.createElement("div");
        item.className = "subject-item";

        // Left side: grade and units text
        var infoDiv = document.createElement("div");
        infoDiv.className = "subject-info";

        var gradeSpan = document.createElement("span");
        gradeSpan.innerText = grades[i].toFixed(2);

        var unitSpan = document.createElement("span");
        unitSpan.innerText = units[i] + " Units";

        infoDiv.appendChild(gradeSpan);
        infoDiv.appendChild(unitSpan);

        // Right side: delete button
        var deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.setAttribute("data-index", i);
        deleteBtn.innerText = "";

        // Assemble the row
        item.appendChild(infoDiv);
        item.appendChild(deleteBtn);

        subjectList.appendChild(item);

        i = i + 1;
    }
}


// --- C. DELETE BUTTON CLICK (Event Delegation on subjectList) ---
subjectList.addEventListener("click", function(event) {

    // Check if the clicked element is a delete button
    if (event.target.className === "delete-btn") {

        var indexToDelete = parseInt(event.target.getAttribute("data-index"));

        // Remove from all three arrays at the same index
        grades.splice(indexToDelete, 1);
        units.splice(indexToDelete, 1);
        products.splice(indexToDelete, 1);

        // Recalculate and re-render
        calculateGWA();
        renderSubjectList();
    }
});


// --- D. GWA CALCULATION ---
function calculateGWA() {

    // If there are no subjects, clear the display and stop
    if (grades.length === 0) {
        if (tickerInterval !== null) {
            clearInterval(tickerInterval);
            tickerInterval = null;
        }
        currentDisplayValue = 0;
        gwaValueElement.innerText = "";
        honorStatusElement.innerText = "";
        return;
    }

    // Add up all weighted grades (grade x units) manually
    var totalWeighted = 0;
    var i = 0;
    while (i < products.length) {
        totalWeighted = totalWeighted + products[i];
        i = i + 1;
    }

    // Add up all units manually
    var totalUnits = 0;
    var j = 0;
    while (j < units.length) {
        totalUnits = totalUnits + units[j];
        j = j + 1;
    }

    // Compute GWA
    var gwa = totalWeighted / totalUnits;

    // Find the worst (highest number) grade manually
    var worstGrade = grades[0];
    var k = 1;
    while (k < grades.length) {
        if (grades[k] > worstGrade) {
            worstGrade = grades[k];
        }
        k = k + 1;
    }

    // --- HONOR CLASSIFICATION ---
    // In Philippine grading: lower number = better grade
    // Summa Cum Laude:  GWA 1.00 to 1.20, no grade worse than 2.00
    // Magna Cum Laude:  GWA 1.21 to 1.45, no grade worse than 2.25
    // Cum Laude:        GWA 1.46 to 1.75, no grade worse than 2.50

    var honor = "";

    if (gwa >= 1.00 && gwa <= 1.20 && worstGrade <= 2.00) {
        honor = "Top Achiever";
    }

    if (gwa >= 1.21 && gwa <= 1.45 && worstGrade <= 2.25) {
        honor = "Excellent Performer";
    }

    if (gwa >= 1.46 && gwa <= 1.75 && worstGrade <= 2.50) {
        honor = "Great Standing";
    }

    // Animate the GWA display rolling to the new value
    animateTicker(gwa);

    // Update honor text immediately
    honorStatusElement.innerText = honor;
}


// --- E. THEME TOGGLE ---
document.getElementById("themeSwitch").addEventListener("change", function() {
    if (document.body.className === "light") {
        document.body.className = "";
    } else {
        document.body.className = "light";
    }
});