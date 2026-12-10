const DATATYPES = {
    SPELL: spellDataType,
    FEAT: featDataType,
}
let DATATYPE = DATATYPES.SPELL;
function setDatatype() {
    if ((location.href.split("?")[1] || "").split("#")[0] == "feat") DATATYPE = DATATYPES.FEAT;
    if (!location.href.includes("/view")) document.title = DATATYPE.siteTitle + " | Runiformity's Websites";
}