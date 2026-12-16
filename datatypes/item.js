function getNameForItem(item,concise=true) {
    const withoutSource = item.name.replaceAll(" ","-").toLowerCase();
    if (concise && item === DATATYPE.getByName(withoutSource)) {
        return withoutSource;
    }
    return withoutSource + "--" + item.source;
}
function getItemByName(name,list=items) {
    const itemName = name.split("--")[0].toLowerCase().replaceAll("-"," ");
    if (name.includes("--") && list==items) {
        const itemSource = name.split("--")[1].toLowerCase();
        for (const item of list) {
            if (item.name.toLowerCase().replaceAll("-"," ") == itemName && itemSource == item.source.toLowerCase()) {
                return item;
            }
        }
        console.log("no item found with name",name)
        console.log("parsed name \"" + itemName + "\" and source \"" + itemSource + "\"")
    } else {
        let best;
        let bestDist = Infinity;
        for (const item of list) {
            if (item.reprintedAs) continue;
            let dist = stringDistance(itemName, item.name.toLowerCase())
            if (dist < bestDist) {
                bestDist = dist;
                best = item;
            }
        }
        return best;
    }
}
const rarityOrder = ["\u2013","Varies","Common","Uncommon","Rare","Very Rare","Legendary","Artifact"];
const itemDataType = {
    name: "item",
    pluralName: "items",
    siteTitle: "Item List",
    getPageTitle: getPageTitleByNameField,
    allItems: items,
    compare: (a,b) => {
        if (sortingMode == 1) {
            const attune1 = +!!a.reqAttune;
            const attune2 = +!!b.reqAttune;
            if (attune1 != attune2) return attune1 - attune2;
        } else if (sortingMode == 0) {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == 2) {
            const order1 = rarityOrder.indexOf(DATATYPE.getThirdColumn(a));
            const order2 = rarityOrder.indexOf(DATATYPE.getThirdColumn(b));
            if (order1 != order2) return order1 - order2;
        } else if (sortingMode == 3) {
            if (a.source != b.source) return a.source.localeCompare(b.source);
        }
        const order1 = rarityOrder.indexOf(DATATYPE.getThirdColumn(a));
        const order2 = rarityOrder.indexOf(DATATYPE.getThirdColumn(b));
        if (order1 != order2) return order1 - order2;
        if (a.name != b.name) return a.name.localeCompare(b.name);
        if (a.source != b.source) return a.source.localeCompare(b.source);
        return 0;
    },
    getHTML: getItemHTML,
    getByName: getItemByName,
    getName: getNameForItem,
    filterMatch: (item, filter) => {
        let matches;
        if (filter.field == "special") {
            matches = false;
            if (filter.value == "repeatable") matches = !!item.repeatable;
            else if (filter.value == "armorProf") matches = !!item.armorProficiencies?.length;
            else if (filter.value == "conditionImmune") matches = !!item.conditionImmune?.length;
            else if (filter.value == "damageImmune") matches = !!item.immune?.length;
            else if (filter.value == "damageResist") matches = !!item.resist?.length;
            else if (filter.value == "languageProf") matches = !!item.languageProficiencies?.length || !!item.skillToolLanguageProficiencies?.length;
            else if (filter.value == "toolProf") matches = !!item.toolProficiencies?.length || !!item.skillToolLanguageProficiencies?.length;
            else if (filter.value == "skillProf") matches = !!item.skillProficiencies?.length || !!item.skillToolLanguageProficiencies?.length;
            else if (filter.value == "weaponProf") matches = !!item.weaponProficiencies?.length;
            else if (filter.value == "speed") matches = !!item.traitTags?.includes?.("Speed");
            else if (filter.value == "spellcasting") matches = !!item.additionalSpells?.length;
        } else if (filter.field == "ability") {
            matches = parseAbilityShort(item.ability).includes("Any") ||
                        parseAbilityShort(item.ability).includes(capitalize(filter.value));
        } else if (filter.field == "category") {
            matches = item.category == filter.value || !item.category && filter.value == "none" || filter.value == "FS" && item.category?.includes?.("FS");
        } else if (filter.field == "prereqs") {
            matches = false
            for (let i = 0; i < (item.prerequisite?.length || 0) && !matches;i++) {
                if (filter.value == "ability") matches = !!item.prerequisite[i].ability;
                else if (filter.value == "background") matches = !!item.prerequisite[i].background;
                else if (filter.value == "campaign") matches = !!item.prerequisite[i].campaign;
                else if (filter.value == "feat") matches = !!item.prerequisite[i].feat;
                else if (filter.value == "proficiency") matches = !!item.prerequisite[i].proficiency;
                else if (filter.value == "species") matches = !!item.prerequisite[i].race;
                else if (filter.value == "spellcasting") matches = !!(item.prerequisite[i].spellcasting || item.prerequisite[i].spellcasting2020 || item.prerequisite[i].spellcastingFeature);
            }
        } else {
            matches = item[filter.field] == filter.value || 
            Array.isArray(item[filter.field]) && item[filter.field].includes(filter.value);
        }
        return matches;
    },
    getFirstColumn: (item) => item.name,
    getSecondColumn: (item) => !item.reqAttune ? "" : "x", // attunement
    getThirdColumn: (item) => ["varies","common","uncommon","rare","very rare","legendary","artifact"].includes(item.rarity) ? capitalize(item.rarity) : "\u2013", // rarity
    getFourthColumn: (item) => item.source,
    matchesSearch: (item, search) => {
        const processedSearch = search.toLowerCase();
        if (item.name.toLowerCase().includes(processedSearch)) return true;
        return false;
    },
    getHTMLId: (item) => item.name + " " + item.source,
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
            options: Object.fromEntries(Object.keys(itemSources).map(o=>[o,o]))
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
    sourceDict: itemSources,
    secondColumnName: "Attunement",
    thirdColumnName: "Rarity",
}