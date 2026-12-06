function parseAbilityShort(ability) {
    if (!(ability?.length)) return "\u2013";
    if (ability.length == 2) return "Any +2 or Any 2 +1";
    if (!ability[0].choose) return capitalize(Object.keys(ability[0])[0])+" +1";
    const max = ability[0].max || 20;
    const choices = ability[0].choose.from;
    if (choices.length == 6) return "Any +1";
    return choices.map(capitalize).join("/") + " +1";
}
function getFeatHTML(feat) {
    let body = "";
    for (const entry of feat.entries) {
        const parsedEntry = parseEntry(entry);
        body += entry?.type == "table" ? parsedEntry : `<p>${parsedEntry}</p>`;
    }
    return parseStrings(`
    <div class="item-source" title="${DATATYPE.sourceDict[feat.source]}"><h3>${feat.source}</h3></div>
    <h3>${feat.name}</h3>
    <p><em>${"unfinished"} (${"unfinished"})</em></p>
    <span></span>
    ${body}
    `);
}