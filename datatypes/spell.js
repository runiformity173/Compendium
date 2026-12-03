function getNameForSpell(spell,concise=true) {
    const withoutSource = spell.name.replaceAll(" ","-").toLowerCase();
    if (concise && spell === DATATYPE.getByName(withoutSource)) {
        return withoutSource;
    }
    return withoutSource + "--" + spell.source;
}
const spellDataType = {
    allItems: spells,
    compare: (a,b) => {
        if (sortingMode == 1) {
            if (a.level != b.level) return a.level-b.level;
        } else if (sortingMode == 0) {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == 2) {
            if (a.school != b.school) return schoolDict[a.school].localeCompare(schoolDict[b.school]);
        } else if (sortingMode == 3) {
            if (a.source != b.source) return a.source.localeCompare(b.source);
        }
        if (a.level != b.level) return a.level-b.level;
        if (a.name != b.name) return a.name.localeCompare(b.name);
        if (a.source != b.source) return a.source.localeCompare(b.source);
        return 0;
    },
    getHTML: getSpellHTML,
    getByName: getSpellByName,
    getName: getNameForSpell,
    filterMatch: (spell, filter) => {
        let matches;
        if (filter.field == "time") {
            matches = spell[filter.field].map(o=>o.unit).includes(filter.value);
        } else if (filter.field == "range") {
            matches = spell[filter.field].type == filter.value || spell[filter.field].distance?.type == filter.value;
            if (filter.value == "area") matches = !["special","point"].includes(spell[filter.field].type);
            else if (["self","touch"].includes(spell[filter.field].distance?.type)) matches = spell[filter.field].distance?.type == filter.value;
            else if (filter.value == "point") matches = spell[filter.field].type == "point";
        } else if (filter.field == "duration") {
            matches = spell[filter.field].map(o=>(o.type == "timed" ? o.duration.type : o.type)).includes(filter.value);
        } else if (filter.field == "special") {
            if (filter.value == "C") matches = spell.duration.map(o=>o.concentration).some(o=>o);
            if (filter.value == "R") matches = !!spell.meta?.ritual;
            if (filter.value == "V") matches = !!spell.components?.v;
            if (filter.value == "S") matches = !!spell.components?.s;
            if (filter.value == "M") matches = !!spell.components?.m;
            if (filter.value == "MC") matches = !!spell.components?.m?.cost;
            if (filter.value == "CM") matches = !!spell.components?.m?.consume;
        } else {
            matches = spell[filter.field] == filter.value || 
            Array.isArray(spell[filter.field]) && spell[filter.field].includes(filter.value);
        }
        return matches;
    },
    getFirstColumn: (spell) => spell.name,
    getSecondColumn: (spell) => ["Cantrip","1st","2nd","3rd","4th","5th","6th","7th","8th","9th"][spell.level],
    getThirdColumn: (spell) => schoolDict[spell.school],
    getFourthColumn: (spell) => spell.source,
    matchesSearch: (spell, search) => {
        const processedSearch = search.toLowerCase();
        if (spell.name.toLowerCase().includes(processedSearch)) return true;
        return false;
    },
    getHTMLId: (spell) => spell.name + " " + spell.source,
    
}