const spellDataType = {
    compare: (a,b) => {
        if (sortingMode == "level") {
            if (a.level != b.level) return a.level-b.level;
        } else if (sortingMode == "name") {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == "school") {
            if (a.school != b.school) return schoolDict[a.school].localeCompare(schoolDict[b.school]);
        } else if (sortingMode == "source") {
            if (a.source != b.source) return a.source.localeCompare(b.source);
        }
        if (a.level != b.level) return a.level-b.level;
        if (a.name != b.name) return a.name.localeCompare(b.name);
        if (a.source != b.source) return a.source.localeCompare(b.source);
        return 0;
    }
}