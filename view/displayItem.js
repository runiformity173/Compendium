const itemTypeToString = {
    "SCF": "Wondrous Item, Spellcasting Focus",
    "undefined": "Wondrous Item",
    "M": "Weapon",
    "INS": "Instrument",
    "RD": "Rod",
    "WD": "Wand",
    "OTH": "Other",
    "RG": "Ring",
    "S": "Shield",
    "HA": "Heavy Armor",
    "MA": "Medium Armor",
    "P": "Potion",
    "OTH": "Other",
    "R": "Weapon",
    "LA": "Light Armor",
    "SC": "Scroll",
    "A": "Ammunition",
    "GV": "Generic Variant",
}
const genericVariantRegex = /\{=[^\}]+\}/;
const itemEntryPropertyRegex = /\{\{[^\}]*item\.([^}]+)\}\}/;
function getItemTypeString(item) {
    let typeString = itemTypeToString[item.type?.split?.("|")[0] + []];
    if (item.staff) typeString = "Staff";
    if (item.baseItem) {
        typeString += ` ({@item ${item.baseItem}})`;
    }
    return capitalize(typeString);
}
function evaluateCopies(item) {
    if (item?._copy) {
        const mod = item._copy._mod;
        let otherItem = evaluateCopies(structuredClone(getItemByName(item._copy.name.replaceAll(" ","-")+"--"+item._copy.source)));
        if (!otherItem) {
            otherItem = {
                entries: [
                    `Base item: ${item._copy.name}`,
                ],
                source: item._copy.source,
                name: item._copy.name,
            }
        }
        item = {
            ...otherItem,
            ...item,
        };
        if (item.entries && mod?.entries) {
            // removeArray, insertArr, replaceArr (regex...)
            const mode = mod.entries.mode;
            if (mode == "insertArr" && mod.entries.index == -1 || mode == "appendArr") {
                item.entries.push(mod.entries.items);
            } else if (mode == "replaceArr") {
                item.entries.splice(mod.entries.replace.index,1,...mod.entries.items);
            } else {
                console.error(mode+" not implemented")
            }
        }
    }
    return item;
}
function getItemHTML(tempItem) {
    const item = evaluateCopies(structuredClone(tempItem));
    let body = "";
    const clonedEntries = structuredClone(item.entries || []);
    if (item.items && !item.itemsHidden) {
        clonedEntries.push("Multiple variations of this item exist, as listed below:");
        clonedEntries.push({
            type: "list",
            items: item.items.map(o=>`{@item ${o}}`),
        });
    }
    if (clonedEntries.length < 1) console.log(item);
    for (const entry of clonedEntries) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    let headerString = "";
    headerString += getItemTypeString(item);
    if (item.rarity && !["unknown (magic)","varies","other","none","unknown"].includes(item.rarity)) headerString += ", " + capitalize(item.rarity);
    if (item.reqAttune) {
        headerString += ", Requires Attunement";
        if (item.reqAttune !== true) {
            headerString += " " + capitalize(item.reqAttune);
        }
    }
    let tempString = `
    <div class="d-flex"> 
        <div class="flex-grow-1"><h3>${item.name}</h3></div>
        <div class="item-source" title="${DATATYPE.sourceDict[item.source]}"><h3>${item.source}</h3></div>
    </div>
    ${headerString ? "<p><em>"+headerString+"</em></p>":""}
    <span></span>
    ${body}`;
    // deal with generic variant properties, like weapon +1s and stuff
    let match = genericVariantRegex.exec(tempString);
    while (match) {
        tempString = tempString.replaceAll(match[0],item[match[0].slice(2,-1)]);
        match = genericVariantRegex.exec(tempString);
    }
    // deal with item entry properties
    match = itemEntryPropertyRegex.exec(tempString);
    while (match) {
        const property = match[1];
        let substitute = listFormat(item[property]) || item[property];
        if (match[0].includes("getFullImmRes")) substitute = capitalize(substitute);
        tempString = tempString.replaceAll(match[0],substitute);
        match = itemEntryPropertyRegex.exec(tempString);
    }
    tempString = parseStrings(tempString);
    if (tempString.includes("@")) tempString = parseMonsterStrings(tempString);
    return tempString;
}