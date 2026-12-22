const selectedFilters = {};
let filtersExpanded = false;

function formatFilters(filters) {
    const final = {};
    final.mode = "ALL";
    final.filters = [];
    for (const field in filters) {
        const yesses = [];
        for (const i of filters[field]) {
            if (i[0] == "!") {
                final.filters.push({
                    mode: "NOT",
                    field: DATATYPE.fieldMap[field],
                    value: i.slice(1),
                });
            } else if (DATATYPE.ANDFilters.has(field)) {
                final.filters.push({
                    mode: "IS",
                    field: DATATYPE.fieldMap[field],
                    value: i,
                });
            } else {
                yesses.push({
                    mode: "IS",
                    field: DATATYPE.fieldMap[field],
                    value: i,
                });
            }
        }
        if (yesses.length) {
            final.filters.push({
                mode: "ANY",
                filters: yesses,
            })
        }
    }
    return final;
}

function clearFilters() {
    for (const key in selectedFilters) {
        selectedFilters[key] = [];
    }
    saveKey("selectedFilters");
    loadItems(formatFilters(selectedFilters));
    applyFilters();
    loadFilters();
}

const bsFilterModal = new bootstrap.Modal(filterModal);
function loadFilters() {
    const filterModal = document.getElementById("filterModal");
    const modalBody = filterModal.querySelector(".modal-body");
    document.getElementById("filtersContainer").innerHTML = "";
    let beganAdvancedFilters = false;
    let advancedBeginNode;
    for (const filter of DATATYPE.filterOptions) {
        const selected = selectedFilters[filter.name] || [];
        const pill = document.createElement("span");
        if (filter.name == DATATYPE.firstAdvancedFilter) {
            beganAdvancedFilters = true;
            advancedBeginNode = pill;
        }
        if (!filtersExpanded && beganAdvancedFilters) continue;
        pill.classList = "badge rounded-pill text-bg-primary filter-pill cursor-pointer";
        let label = filter.name + "";
        if (selected.length == 0) {
            pill.classList.remove("text-bg-primary");
            pill.classList.add("text-bg-secondary");
        } else if (selected.length == 1) {
            label += ": ";
            if (selected[0][0] == "!") label += "!"+filter.options[selected[0].slice(1)];
            else label += filter.options[selected[0]];
        } else {
            label += ": ...";
        }
        pill.id = "filter-"+filter.name;
        pill.innerHTML = label;
        pill.addEventListener("click", function() { // construct and display filters modal
            filterModal.querySelector(".modal-title").innerHTML = filter.name + " Filters";
            modalBody.innerHTML = "";
            const clearButton = document.createElement("button");
            clearButton.type = "button";
            clearButton.className = "btn btn-outline-light position-absolute top-0 end-0 border-top-0";
            clearButton.innerHTML = `Clear`;
            modalBody.appendChild(clearButton);
            modalBody.appendChild(document.createElement("br"));
            for (const i in filter.options) {
                let state = selected.includes(i) ? "yes" : selected.includes("!" + i) ? "no" : "maybe";
                const innerPill = document.createElement("span");
                innerPill.className = `badge rounded-pill ${{yes: "text-bg-primary", no: "text-bg-danger", maybe: "text-bg-secondary"}[state]} cursor-pointer`
                innerPill.innerHTML = filter.options[i];
                innerPill.addEventListener("click",function() { // clicking on modal's filter pill to toggle it
                    if (innerPill.classList.contains("text-bg-secondary")) {
                        innerPill.classList.remove("text-bg-secondary");
                        innerPill.classList.add("text-bg-primary");
                        selectedFilters[filter.name].push(i);
                    } else if (innerPill.classList.contains("text-bg-primary")) {
                        innerPill.classList.remove("text-bg-primary");
                        innerPill.classList.add("text-bg-danger");
                        selectedFilters[filter.name].splice(selectedFilters[filter.name].indexOf(i),1);
                        selectedFilters[filter.name].push("!" + i);
                    } else {
                        innerPill.classList.remove("text-bg-danger");
                        innerPill.classList.add("text-bg-secondary");
                        selectedFilters[filter.name].splice(selectedFilters[filter.name].indexOf("!" + i),1);
                    }
                    saveKey("selectedFilters");
                    loadItems(formatFilters(selectedFilters));
                    applyFilters();
                    loadFilters();
                });
                modalBody.appendChild(innerPill);
            }
            clearButton.addEventListener("click",function() {
                selectedFilters[filter.name] = [];
                saveKey("selectedFilters");
                loadItems(formatFilters(selectedFilters));
                applyFilters();
                loadFilters();
                for (const el of modalBody.querySelectorAll(".badge.rounded-pill")) {
                    el.classList.remove("text-bg-primary");
                    el.classList.remove("text-bg-danger");
                    el.classList.add("text-bg-secondary");
                }
            })
            bsFilterModal.show();
        })
        document.getElementById("filtersContainer").appendChild(pill);
    }
    if (advancedBeginNode) {
        const pill = document.createElement("span");
        pill.classList = "badge rounded-pill text-bg-primary filter-pill cursor-pointer";
        let label = "More...";
        if (!filtersExpanded && !DATATYPE.filterOptions.map((o,i)=>(i >= DATATYPE.filterOptions.findIndex(o=>o.name == DATATYPE.firstAdvancedFilter) && selectedFilters[o.name].length)).some(Boolean)) {
            pill.classList.remove("text-bg-primary");
            pill.classList.add("text-bg-secondary");
            // label += "None";
        } else {
            // label += "...";
        }
        pill.innerHTML = label;
        pill.addEventListener("click", function () {
            filtersExpanded = !filtersExpanded;
            loadFilters();
        });
        if (filtersExpanded)
            document.getElementById("filtersContainer").insertBefore(pill,advancedBeginNode);
        else
            document.getElementById("filtersContainer").appendChild(pill);
    }
}