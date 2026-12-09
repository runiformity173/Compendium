// "Closest match" spell when results are empty?
let SEARCH_QUERY = "";
let sortingReversed = false;
let sortingMode = 1;

function reversableCompare(a,b) {
    return (sortingReversed ? -1 : 1) * DATATYPE.compare(a,b);
}
function moveSortingArrow() {
    const headers = document.getElementById("listHeaders").firstElementChild;
    for (const el of headers.children) {
        el.innerHTML = el.innerHTML.replaceAll(/[↑↓]/g,"");
    }
    let arrow = sortingReversed ? "↑" : "↓";
    if (sortingMode == 0) headers.children[0].innerHTML += arrow;
    if (sortingMode == 1) headers.children[1].innerHTML += arrow;
    if (sortingMode == 2) headers.children[2].innerHTML += arrow;
    if (sortingMode == 3) headers.children[3].innerHTML += arrow;
}
function clickSortMode(mode) {
    if (mode == sortingMode) sortingReversed = !sortingReversed;
    else {
        sortingReversed = false;
        sortingMode = mode;
    }
    moveSortingArrow();
    loadItems(formatFilters(selectedFilters));
    saveKey("sortData");
}
const spellLinkNames = {};
function loadItems(filters) {
    document.getElementById("itemOptions").innerHTML = "";
    let selectedObjectArray;
    if (selectedSpellList && listMode == "View List") selectedObjectArray = Array.from(loadedSpellLists[selectedSpellList]);
    else if (selectedSpellList && listMode == "Edit Always Prepared") {
        const preparedSet = new Set(spellLists[selectedSpellList].prepared);
        selectedObjectArray = Array.from(loadedSpellLists[selectedSpellList].filter(spell => preparedSet.has(DATATYPE.getName(spell,concise=false))));
    } else selectedObjectArray = Array.from(DATATYPE.allItems);
    let spellSet; // spells that start checked
    if (selectedSpellList && listMode == "Edit List") {
        spellSet = new Set(spellLists[selectedSpellList].spells);
    } else if (selectedSpellList && listMode == "Edit Always Prepared") {
        spellSet = new Set(spellLists[selectedSpellList].alwaysPrepared);
    } else if (selectedSpellList) {
        spellSet = new Set(spellLists[selectedSpellList].prepared);
    }
    selectedObjectArray.sort(reversableCompare);
    for (const spell of selectedObjectArray) {
        if (!matchesFilter(spell, filters)) continue;
        const el = document.createElement("div");
        el.tabIndex = 0;
        el.className = "list-group-item bg-dark text-light item";
        el.id = DATATYPE.getHTMLId(spell);
        el.innerHTML = `
            <div class="row align-items-center g-2">
                <div class="col-5 fw-semibold">${DATATYPE.getFirstColumn(spell)}</div>
                <div class="col-2">${DATATYPE.getSecondColumn(spell)}</div>
                <div class="col-3">${DATATYPE.getThirdColumn(spell)}</div>
                <div class="col-1">${DATATYPE.getFourthColumn(spell)}</div>
            </div>
        `;
        el.addEventListener("click",function () {
            window.location.replace("#"+DATATYPE.getName(spell));
            document.querySelector("#displayOutput .item-display").innerHTML = DATATYPE.getHTML(spell);
            const popoutButton = document.createElement("button");
            popoutButton.className = "btn popout-button";
            popoutButton.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                <polyline points="15 3 21 3 21 9"></polyline>
                <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
            `;
            popoutButton.addEventListener("click",function (e) {
                let newUrl = window.location.href;
                window.open("view/?"+DATATYPE.name+"#"+newUrl.split("#")[1], "_blank");
            });
            document.querySelector("#displayOutput .item-display").appendChild(popoutButton);
            document.querySelector(".selected-item")?.classList?.remove?.("selected-item");
            el.classList.add("selected-item");
            el.focus({ focusVisible: false });
        });
        if (selectedSpellList) {
            const spellName = DATATYPE.getName(spell,concise=false);
            const nel = document.createElement("div");
            nel.className = "position-absolute top-0";
            nel.style.width = "10%";
            nel.style.marginTop = "0.5em";
            const disabled = listMode == "View List" && spellLists[selectedSpellList].alwaysPrepared.includes(spellName);
            nel.innerHTML = `<input tabindex="-1" type="checkbox" class="cursor-pointer spell-checkbox" onclick="setSpellInList('${spellName.replaceAll("'","\\'")}',this.checked)" id="checkbox-${spellName}"${disabled ? " disabled" : ""}>`;
            nel.firstElementChild.checked = spellSet.has(spellName);
            el.appendChild(nel);
            el.addEventListener("keypress",function (e) {
                if (e.key == "Enter") {
                    nel.firstElementChild.click();
                }
            });
        }
        if (!DATATYPE.matchesSearch(spell, SEARCH_QUERY)) {el.style.display = "none";}
        document.getElementById("itemOptions").appendChild(el);
    }
    reevaluateSelectAllChecked();
    updatePreparedFraction();
    document.getElementById("selectAllCheckbox").style.display = selectedSpellList ? "" : "none";
}
function matchesFilter(spell, filter) {
    if (!filter) return true;
    if (filter.mode == "NOT" && filter.filter) {
        return !matchesFilter(spell, filter.filter);
    }
    if (["IS","NOT"].includes(filter.mode)) {
        const expected = filter.mode == "IS";
        return expected == DATATYPE.filterMatch(spell, filter);
    }
    const reversed = ["MAX_ONE","NONE"].includes(filter.mode);
    const mode = {"ALL":"AND","ANY":"OR","MAX_ONE":"AND","NONE":"OR"}[filter.mode];
    for (const f of filter.filters) {
        const res = matchesFilter(spell, f);
        if (res && mode == "OR") return !reversed;
        if (!res && mode == "AND") return reversed;
    }
    if (mode == "OR") return reversed;
    else if (mode == "AND") return !reversed;
}
function applyFilters(returnVal=false) {
    let result = []; // used for matching spells if returnVal else all loaded spells matching filters
    let foundAny;
    for (const spell of DATATYPE.allItems) {
        const el = document.getElementById(DATATYPE.getHTMLId(spell) || "");
        if (!el) continue;
        if (returnVal) {
            if (DATATYPE.matchesSearch(spell, SEARCH_QUERY)) {
                result.push(spell);
            }
        } else {
            result.push(spell);
            const matches = DATATYPE.matchesSearch(spell, SEARCH_QUERY);
            el.style.display = matches ? "" : "none";
            if (matches) foundAny = true;
        }
    }
    if (!returnVal) {
        document.getElementById("didYouMean").style.display = "none";
        reevaluateSelectAllChecked();
        if (!foundAny && result.length) {
            const closestElement = DATATYPE.getByName(SEARCH_QUERY,list=result);
            const el = document.getElementById(DATATYPE.getHTMLId(closestElement));
            if (el) {
                document.getElementById("didYouMean").style.display = "";
                el.style.display = "";
            }
        }
    }
    return result;
}
function load() {
    setDatatype();
    if (DATATYPE == DATATYPES.SPELL) {
        const searchDiv = document.querySelector("div:has(> div > #viewModeSelector) .col-sm-12");
        searchDiv.classList.remove("col-sm-12");
        searchDiv.classList.add("col-sm-9");
        searchDiv.nextElementSibling.classList.remove("d-none");
    }
    document.getElementById("secondColumn").innerHTML = DATATYPE.secondColumnName;
    document.getElementById("thirdColumn").innerHTML = DATATYPE.thirdColumnName;
    document.getElementById("searchbar").placeholder = `Search ${DATATYPE.pluralName}...`;
    for (const i of DATATYPE.filterOptions) selectedFilters[i.name] = [];
    loadAllKeys();
    loadItems(formatFilters(selectedFilters));
    const itemName = decodeURIComponent(location.hash?.slice?.(1));
    const selectedItem = DATATYPE.getByName(itemName);
    let target = document.getElementById(DATATYPE.getHTMLId(selectedItem));
    if (!target || itemName == "undefined") target = document.getElementById("itemOptions").firstElementChild;
    target?.click?.();
    if (target) {
        let scrollTarget = target;
        for (let i = 0; i < 2 && scrollTarget.previousElementSibling; i++) {
            scrollTarget = scrollTarget.previousElementSibling;
        }
        scrollTarget.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
        target.classList.add("emphasize-flash-animation");
    }
    loadFilters();
    updatePreparedFraction();
}



/* 
structure of a filter:
type Filter = {
    mode: "ALL" | "ANY" | "MAX_ONE" | "NONE";
    filters: Filter[];
} | {
    field: string;
    value: string;
    mode: "IS" | "NOT";
} | {
    mode: "NOT";
    filter: Filter;
};

*/