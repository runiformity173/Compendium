const itemTypeToString = {
    "SCF": "Spellcasting Focus",
    "undefined": "Wondrous Item",
    "M": "Weapon",
    "INS": "Instrument",
    "RD": "Rod",
    "WD": "Wand",
    "OTH": "Other",
    "RG": "Ring",
    "G": "Alchemist's Doom",
    "S": "Animated Shield",
    "HA": "Heavy Armor",
    "MA": "Medium Armor",
    "P": "Potion",
    "OTH": "Other",
    "R": "Weapon",
    "LA": "Light Armor",
    "SC": "Scroll",
    "A": "Ammunition"
}

function getItemTypeString(item) {
    let typeString = itemTypeToString[item.type?.split?.("|")[0] + []];
    if (item.baseItem) {
        typeString += ` ({@item ${item.baseItem}})`;
    }
    return capitalize(typeString);
}

function getItemHTML(item) {
    if (item["_copy"]) return "TODO: _copy entries";
    let body = "";
    const clonedEntries = structuredClone(item.entries || []);
    if (clonedEntries.length < 1) console.log(item);
    for (const entry of clonedEntries) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    let headerString = "";
    headerString += getItemTypeString(item);
    return parseStrings(`
    <div class="item-source" title="${DATATYPE.sourceDict[item.source]}"><h3>${item.source}</h3></div>
    <h3>${item.name}</h3>
    ${headerString ? "<p><em>"+headerString+"</em></p>":""}
    <span></span>
    ${body}
    `);
}