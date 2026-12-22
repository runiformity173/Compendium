def generate(books, affiliates, json):
    final = ""

    with open("data/bestiary/index.json","r") as fl:
        index = json.load(fl)
    monsters = []
    for key in index:
        with open("data/bestiary/"+index[key],"r") as fl:
            monsters.extend(json.load(fl)["monster"])

    foundSources = {}
    monsters = [i for i in monsters if i["source"] not in affiliates]
    for monster in monsters:
        src = monster["source"]
        if src in foundSources: foundSources[src] += 1
        else: foundSources[src] = 1
        
    final += "const monsters = " + json.dumps(monsters) + ";\n"

    sourceDict = {}

    for book in books:
        if book["source"] not in foundSources: continue
        sourceDict[book["source"]] = book["name"]

    sourceDict = dict(sorted(sourceDict.items(),key=lambda x:(-foundSources[x[0]],x[0])))

    for i in foundSources:
        if i not in sourceDict:
            print(i)

    final += "const sourceMonsterDict = " + json.dumps(sourceDict) + ";\n"

    with open("data/monsters.js","w") as fl:
        fl.write(final)