function getNameForFeat(feat,concise=true) {
    const withoutSource = feat.name.replaceAll(" ","-").toLowerCase();
    if (concise && feat === DATATYPE.getByName(withoutSource)) {
        return withoutSource;
    }
    return withoutSource + "--" + feat.source;
}
function getFeatByName(name,list=feats) {
    const featName = name.split("--")[0].toLowerCase().replaceAll("-"," ");
    if (name.includes("--") && list==feats) {
        const featSource = name.split("--")[1].toLowerCase();
        for (const feat of list) {
            if (feat.name.toLowerCase() == featName && featSource == feat.source.toLowerCase()) {
                return feat;
            }
        }
        console.log("no feat found with name",name)
        console.log("parsed name \"" + featName + "\" and source \"" + featSource + "\"")
    } else {
        let best;
        let bestDist = Infinity;
        for (const feat of list) {
            if (feat.reprintedAs) continue;
            let dist = stringDistance(featName, feat.name.toLowerCase())
            if (dist < bestDist) {
                bestDist = dist;
                best = feat;
            }
        }
        return best;
    }
}
const featDataType = {
    name: "feat",
    pluralName: "feats",
    siteTitle: "Feat List",
    getPageTitle: getPageTitleByNameField,
    allItems: feats,
    compare: (a,b) => {
        if (sortingMode == 1) {
            const aChoices = parseAbilityShort(a.ability);
            const bChoices = parseAbilityShort(b.ability);
            if (aChoices != bChoices) {
                if (aChoices == "\u2013") return 1;
                if (bChoices == "\u2013") return -1;
                return aChoices.localeCompare(bChoices);
            }
        } else if (sortingMode == 0) {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == 2) {
            const aPrereqs = parsePrereqs(a.prerequisite);
            const bPrereqs = parsePrereqs(b.prerequisite);
            if (aPrereqs != bPrereqs) return aPrereqs.localeCompare(bPrereqs);
        } else if (sortingMode == 3) {
            if (a.source != b.source) return a.source.localeCompare(b.source);
        }
        if (a.category != b.category) return (a.category || "").localeCompare(b.category || "");
        if (a.name != b.name) return a.name.localeCompare(b.name);
        if (a.source != b.source) return a.source.localeCompare(b.source);
        return 0;
    },
    getHTML: getFeatHTML,
    getByName: getFeatByName,
    getName: getNameForFeat,
    filterMatch: (feat, filter) => {
        let matches;
        if (filter.field == "special") {
            matches = false;
            if (filter.value == "repeatable") matches = !!feat.repeatable;
            else if (filter.value == "armorProf") matches = !!feat.armorProficiencies?.length;
            else if (filter.value == "conditionImmune") matches = !!feat.conditionImmune?.length;
            else if (filter.value == "damageImmune") matches = !!feat.immune?.length;
            else if (filter.value == "damageResist") matches = !!feat.resist?.length;
            else if (filter.value == "languageProf") matches = !!feat.languageProficiencies?.length || !!feat.skillToolLanguageProficiencies?.length;
            else if (filter.value == "toolProf") matches = !!feat.toolProficiencies?.length || !!feat.skillToolLanguageProficiencies?.length;
            else if (filter.value == "skillProf") matches = !!feat.skillProficiencies?.length || !!feat.skillToolLanguageProficiencies?.length;
            else if (filter.value == "weaponProf") matches = !!feat.weaponProficiencies?.length;
            else if (filter.value == "speed") matches = !!feat.traitTags?.includes?.("Speed");
            else if (filter.value == "spellcasting") matches = !!feat.additionalSpells?.length;
        } else if (filter.field == "ability") {
            matches = parseAbilityShort(feat.ability).includes("Any") ||
                        parseAbilityShort(feat.ability).includes(capitalize(filter.value));
        } else if (filter.field == "category") {
            matches = feat.category == filter.value || !feat.category && filter.value == "none" || filter.value == "FS" && feat.category?.includes?.("FS");
        } else if (filter.field == "prereqs") {
            matches = false
            for (let i = 0; i < (feat.prerequisite?.length || 0) && !matches;i++) {
                if (filter.value == "ability") matches = !!feat.prerequisite[i].ability;
                else if (filter.value == "background") matches = !!feat.prerequisite[i].background;
                else if (filter.value == "campaign") matches = !!feat.prerequisite[i].campaign;
                else if (filter.value == "feat") matches = !!feat.prerequisite[i].feat;
                else if (filter.value == "proficiency") matches = !!feat.prerequisite[i].proficiency;
                else if (filter.value == "species") matches = !!feat.prerequisite[i].race;
                else if (filter.value == "spellcasting") matches = !!(feat.prerequisite[i].spellcasting || feat.prerequisite[i].spellcasting2020 || feat.prerequisite[i].spellcastingFeature);
            }
        } else {
            matches = feat[filter.field] == filter.value || 
            Array.isArray(feat[filter.field]) && feat[filter.field].includes(filter.value);
        }
        return matches;
    },
    getFirstColumn: (feat) => feat.name,
    getSecondColumn: (feat) => parseAbilityShort(feat.ability),
    getThirdColumn: (feat) => parsePrereqs(feat.prerequisite),
    getFourthColumn: (feat) => feat.source,
    matchesSearch: (feat, search) => {
        const processedSearch = search.toLowerCase();
        if (feat.name.toLowerCase().includes(processedSearch)) return true;
        return false;
    },
    getHTMLId: (feat) => feat.name + " " + feat.source,
    fieldMap: {
        "Source":"source",
        "Misc":"special",
        "Ability":"ability",
        "Category":"category",
        "Prerequisite":"prereqs",
    },
    filterOptions: [
        {
            name: "Source",
            options: Object.fromEntries(Object.keys(featSources).map(o=>[o,o]))
        },
        {
            name: "Ability",
            options: {
                "str":"Strength",
                "dex":"Dexterity",
                "con":"Constitution",
                "int":"Intelligence",
                "wis":"Wisdom",
                "cha":"Charisma",
            }
        },
        {
            name: "Category",
            options: {
                "D":"Dragonmark",
                "DG":"Dark Gift",
                "EB":"Epic Boon",
                "FS":"Fighting Style",
                "G":"General",
                "O":"Origin",
                "none":"Other",
            }
        },
        {
            name: "Misc",
            options: {
                "armorProf": "Armor Training",
                "conditionImmune": "Condition Immunity",
                "damageImmune": "Damage Immunity",
                "damageResist": "Damage Resistance",
                "languageProf": "Language Proficiency",
                "repeatable": "Repeatable",
                "skillProf": "Skill Proficiency",
                "speed": "Speed",
                "spellcasting": "Spellcasting",
                "toolProf": "Tool Proficiency",
                "weaponProf": "Weapon Proficiency",
            }
        },
        {
            name: "Prerequisite",
            options: {
                "ability": "Ability",
                "background": "Background",
                "campaign": "Campaign",
                "feat": "Feat",
                "proficiency": "Proficiency",
                "species": "Race/Species",
                "spellcasting": "Spellcasting",
            }
        }
    ],
    ANDFilters: new Set([]),
    firstAdvancedFilter: "Effects",
    sourceDict: featSources,
    secondColumnName: "Ability",
    thirdColumnName: "Prerequisite",
}