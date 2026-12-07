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
    allItems: feats,
    compare: (a,b) => {
        if (sortingMode == 1) {
            const aChoices = a.ability ? a.ability[0].choose ? a.ability[0].choose.from.length : 1 : 0;
            const bChoices = b.ability ? b.ability[0].choose ? b.ability[0].choose.from.length : 1 : 0;
            if (aChoices != bChoices) return bChoices - aChoices;
        } else if (sortingMode == 0) {
            if (a.name != b.name) return a.name.localeCompare(b.name);
        } else if (sortingMode == 2) {
            if (!a.prerequisite != !b.prerequisite) return !b.prerequisite - !a.prerequisite;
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
            // if (filter.value == "C") matches = feat.duration.map(o=>o.concentration).some(o=>o);
            // if (filter.value == "R") matches = !!feat.meta?.ritual;
            // if (filter.value == "V") matches = !!feat.components?.v;
            // if (filter.value == "S") matches = !!feat.components?.s;
            // if (filter.value == "M") matches = !!feat.components?.m;
            // if (filter.value == "MC") matches = !!feat.components?.m?.cost;
            // if (filter.value == "CM") matches = !!feat.components?.m?.consume;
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
        "Effects":"miscTags",
        "Damage":"damageInflict",
    },
    filterOptions: [
        {
            name: "Source",
            options: Object.fromEntries(Object.keys(featSources).map(o=>[o,o]))
        },
        {
            name: "Misc",
            options: {
                "C": "Concentration",
                "R": "Ritual",
                "V": "Verbal",
                "S": "Somatic",
                "M": "Material",
                "MC": "Material with Cost",
                "CM": "Consumed Material",
            }
        },
        {
            name: "Effects",
            options: {
                "AAD": "Additional Attack Damage",
                "OBJ": "Affects Objects",
                "LGT": "Creates Light",
                "LGTS": "Creates Sunlight",
                "DFT": "Difficult Terrain",
                "FMV": "Forced Movement",
                "ADV": "Grants Advantage",
                "THP": "Grants Temporary Hit Points",
                "HL": "Healing",
                "MAC": "Modifies AC",
                "OBS": "Obscures Vision",
                "PRM": "Permanent Effects",
                "PIR": "Permanent If Repeated",
                "PS": "Plane Shifting",
                "SGT": "Requires Sight",
                "RO": "Rollable Effects",
                "SCL": "Scaling Effects",
                "SCT": "Scaling Targets",
                "SMN": "Summons Creature",
                "TP": "Teleportation",
                "UBA": "Uses Bonus Action",
            }
        },
        {
            name: "Damage",
            options: {
                "acid": "Acid",
                "bludgeoning": "Bludgeoning",
                "cold": "Cold",
                "fire": "Fire",
                "force": "Force",
                "lightning": "Lightning",
                "necrotic": "Necrotic",
                "piercing": "Piercing",
                "poison": "Poison",
                "psychic": "Psychic",
                "radiant": "Radiant",
                "slashing": "Slashing",
                "thunder": "Thunder",
            }
        },
    ],
    ANDFilters: new Set(["Misc"]),
    firstAdvancedFilter: "Effects",
    sourceDict: featSources,
    secondColumnName: "Ability",
    thirdColumnName: "Prerequisite",
}