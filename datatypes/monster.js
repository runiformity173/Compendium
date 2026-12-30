function getNameForMonster(monster,concise=true) {
    const withoutSource = monster.name.replaceAll(" ","-").toLowerCase();
    if (concise && monster === DATATYPE.getByName(withoutSource)) {
        return withoutSource;
    }
    return withoutSource + "--" + monster.source;
}
function getMonsterByName(name,list=monsters) {
    const monsterName = name.split("--")[0].toLowerCase().replaceAll("-"," ");
    if (name.includes("--") && list==monsters) {
        const monsterSource = name.split("--")[1].toLowerCase();
        for (const monster of list) {
            if (monster.name.toLowerCase().replaceAll("-"," ") == monsterName && monsterSource == monster.source.toLowerCase()) {
                return monster;
            }
        }
        console.log("no monster found with name",name)
        console.log("parsed name \"" + monsterName + "\" and source \"" + monsterSource + "\"")
    } else {
        let best;
        let bestDist = Infinity;
        for (const monster of list) {
            if (monster.reprintedAs) continue;
            let dist = stringDistance(monsterName, monster.name.toLowerCase())
            if (dist < bestDist) {
                bestDist = dist;
                best = monster;
            }
        }
        return best;
    }
}
const monsterDataType = {
    name: "monster",
    pluralName: "monsters",
    siteTitle: "Monster List",
    getPageTitle: getPageTitleByNameField,
    allItems: monsters,
    compare: (a,b) => {
        if (sortingMode == 1) {
            // type
        } else if (sortingMode == 0) {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == 2) {
            // CR
        } else if (sortingMode == 3) {
            if (a.source != b.source) return a.source.localeCompare(b.source);
        }
        // if (a.category != b.category) return (a.category || "").localeCompare(b.category || ""); CR
        if (a.name != b.name) return a.name.localeCompare(b.name);
        if (a.source != b.source) return a.source.localeCompare(b.source);
        return 0;
    },
    getHTML: getMonsterHTML,
    getByName: getMonsterByName,
    getName: getNameForMonster,
    filterMatch: (monster, filter) => {
        let matches;
        if (filter.field == "special") {

        } else {
            matches = monster[filter.field] == filter.value || 
            Array.isArray(monster[filter.field]) && monster[filter.field].includes(filter.value);
        }
        return matches;
    },
    getFirstColumn: (monster) => monster.name,
    getSecondColumn: (monster) => "", // type
    getThirdColumn: (monster) => "", // CR
    getFourthColumn: (monster) => monster.source,
    matchesSearch: (monster, search) => {
        const processedSearch = search.toLowerCase();
        if (monster.name.toLowerCase().includes(processedSearch)) return true;
        return false;
    },
    getHTMLId: (monster) => monster.name + " " + monster.source,
    fieldMap: {
        "Source":"source",
        // "Misc":"special",
    },
    filterOptions: [
        {
            name: "Source",
            options: Object.fromEntries(Object.keys(sourceMonsterDict).map(o=>[o,o]))
        },
        // {
        //     name: "Misc",
        //     options: {
               
        //     }
        // },
    ],
    ANDFilters: new Set([]),
    firstAdvancedFilter: "Misc",
    sourceDict: sourceMonsterDict,
    secondColumnName: "Type",
    thirdColumnName: "CR",
}