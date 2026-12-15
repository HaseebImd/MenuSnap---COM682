# Sample data

`demo-photos.js` defines six illustrative records for restaurant `rest-demo`: one starter, two mains, one dessert, one drink and one original sample menu page. Records preserve CW1 fields, with `dishCategory`, descriptive alternative text, source credits and actual image dimensions added for the prototype.

Photo files are served locally from `frontend/public/images/demo/`. [Asset provenance](../../public/images/demo/README.md) records their sources and licence information. Names, captions and tags describe a fictional restaurant, not verified dietary/allergen information.

The mock service clones fixtures per instance and returns cloned read results. There is no browser storage, server persistence or working write operation in Module 03. Reloading recreates the sample dataset.
