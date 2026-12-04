const DATATYPES = {
    SPELL: spellDataType,
    DEFAULT: {
        name: "default",
        pluralName: "nums",
        allItems: [1,2,3],
        compare: (a,b) => (a-b),
        getHTML: (num) => (`<p>${num}</p>`),
        getByName: (name) => name,
        getName: (a, b) => a,
        filterMatch: (num, filter) => (filter.field == "num" && filter.value == num || filter.field == "parity" && filter.value == ["even","odd"][num%2]),
        getFirstColumn: (num) => num,
        getSecondColumn: (num) => num,
        getThirdColumn: (num) => num,
        getFourthColumn: (num) => num,
        matchesSearch: (num, search) => String(num).includes(search),
        getHTMLId: (num) => "num "+num,
        fieldMap: {"Num":"num", "Parity":"parity"},
        filterOptions: [
            {
                name: "Num",
                options: Object.fromEntries([1,2,3].map(o=>[o,o])),
            },
            {
                name: "Parity",
                options: {
                    "even":"Even",
                    "odd":"Odd",
                },
            },
        ],
        ANDFilters: new Set(),
        firstAdvancedFilter: "Parity",
    },
}
let DATATYPE = DATATYPES.SPELL;
function setDatatype() {
    if ((location.href.split("?")[1] || "").split("#")[0] == "default") DATATYPE = DATATYPES.DEFAULT;
}