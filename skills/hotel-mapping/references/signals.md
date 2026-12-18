# Signal normalization

- **Names:** casefold; strip diacritics (Atlântico → atlantico); drop generic words (hotel, the, & spa, by <brand>); keep **qualifiers** (airport, downtown, city centre, beach, north/south, and district names), because they separate brand siblings.
- **Addresses:** expand or unify abbreviations (Av./Avenida, St/Street, Rua/R.), keep the house number, and compare the postcode exactly after removing spaces. "12" vs "112" is a real difference, not a typo, unless other evidence says otherwise.
- **Coordinates:** haversine distance in metres. Treat (0,0) and coordinates with fewer than 3 decimal places as low quality. If one side has no coordinates, there is no distance evidence.
- **Phone:** E.164 with the country code. A shared number across many properties is a chain call centre. Downgrade it.
- **Website:** compare the registrable domain plus the path. Chain domains (example-brand.com) don't identify a single property.
