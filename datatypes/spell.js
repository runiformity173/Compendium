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
}