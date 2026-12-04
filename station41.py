import pandas as pd

url = "https://raw.githubusercontent.com/flyaflya/persuasive/main/starwars.csv"
sw = pd.read_csv(url, usecols=["name", "height", "mass", "homeworld", "species"])
print(sw.shape)
print(sw.head())

# move 1: Assign
# how tall is each character in inches?
print(sw.assign(inches=lambda df: df["height"] / 2.54).head())

print(
    sw
    .assign(height_m=lambda df: df["height"] / 100)
    .assign(bmi=lambda df: df["mass"] / df["height_m"] ** 2)
    .head()
)
#(sw
# .assign(height_m=lambda df: df["height"] / 100)
# .assign(bmi=sw["mass"] / sw["height_m"] ** 2))


# move 2: subset
# which characters are Wookiees?
print(sw.query('species == "Wookiee"'))

print(
    sw
    .query('species in ["Droid", "Wookiee"]')
    .filter(["name", "species", "height"])
)

# move 3: filter
clean = sw.dropna(subset=["height", "mass"])
print(len(sw), len(clean))

print(clean.drop(columns=["homeworld"]).head())

# move 4: sort
# who are the tallest characters?
print(sw.sort_values("height", ascending=False).head())

print(
    sw
    .sort_values("height", ascending=False)
    .reset_index(drop=True)
    .head()
)

# move 5: aggregate
# how tall is the average character?
print(sw.agg({"height": ["mean"]}))
print(sw.agg({"height": ["mean", "max"], "mass": ["mean"]}).round(1))


# move 6: merge
worlds = pd.DataFrame({
    "homeworld": ["Tatooine", "Kashyyyk", "Naboo"],
    "climate":   ["arid", "tropical", "temperate"],
})
print(worlds)
joined = sw.merge(worlds, on="homeworld", how="left")
print(joined.head())
print(len(sw), len(joined))
print(len(sw.merge(worlds, on="homeworld", how="inner")))

# move 7: split-apply-combine
print(
    sw.groupby("species")
    .agg(avgHeight=("height", "mean"), count=("name", "count"))
    .sort_values("count", ascending=False)
    .round(0)
    .head()
)


print(
    sw
    .dropna(subset=["height", "mass"])                              # drop
    .assign(bmi=lambda df: df["mass"] / (df["height"] / 100) ** 2)  # assign
    .groupby("species")                                             # split
    .agg(avgBMI=("bmi", "mean"), count=("name", "count"))           # apply, combine
    .sort_values("avgBMI", ascending=False)                         # sort
    .round(1)
    .head()
)



### run along 2
# step 1: read in the data
ship_url = "https://raw.githubusercontent.com/flyaflya/persuasive/main/shipments.csv"
shipments = pd.read_csv(
    ship_url, parse_dates=["plannedShipDate", "actualShipDate"]
).head(4000)
print(shipments.dtypes)

# step 2: assign a column that says whether each line shipped late
late = shipments.assign(
    is_late=lambda df: df["actualShipDate"] > df["plannedShipDate"]
)
print(late.head(3))

# step 3: count the late lines
print(late["is_late"].sum())
print(late["is_late"].mean())

# merge in product categories
prod_url = "https://raw.githubusercontent.com/flyaflya/persuasive/main/productLine.csv"
products = pd.read_csv(prod_url)
merged = late.merge(products, on="partID", how="left")
print(len(late), len(merged))
print(merged["prodCategory"].isna().sum())

# Step 5: split by category, compute the late rate in each, and sort.
by_cat = (
    merged
    .groupby("prodCategory")
    .agg(shipments=("is_late", "count"), lateRate=("is_late", "mean"))
    .sort_values("lateRate")
    .round(3)
)
print(by_cat)

# rewrite as single chain
service_by_category = (
    pd.read_csv(ship_url, parse_dates=["plannedShipDate", "actualShipDate"])
    .head(4000)
    .assign(is_late=lambda df: df["actualShipDate"] > df["plannedShipDate"])
    .merge(products, on="partID", how="left")
    .groupby("prodCategory")
    .agg(shipments=("is_late", "count"), lateRate=("is_late", "mean"))
    .sort_values("lateRate")
    .round(3)
)
print(service_by_category)