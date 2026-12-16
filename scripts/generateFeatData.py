def generate(books, affiliates, json):
    with open("data/feats.json","r") as fl:
        feats = json.load(fl)["feat"]
    feats = [i for i in feats if i["source"] not in affiliates]
    foundFeatSources = {}
    for feat in feats:
        src = feat["source"]
        if src in foundFeatSources: foundFeatSources[src] += 1
        else: foundFeatSources[src] = 1
    featSourceDict = {}
    for book in books:
        if book["source"] not in foundFeatSources: continue
        featSourceDict[book["source"]] = book["name"]

    featSourceDict = dict(sorted(featSourceDict.items(),key=lambda x:(-foundFeatSources[x[0]],x[0])))
    with open("data/feats.js","w") as fl:
        fl.write("const feats = " + json.dumps(feats) + ";\n" + 
                "const featSources = " + json.dumps(featSourceDict) + ";\n")