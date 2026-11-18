# Running the provisional Photo API collection

Import `photo-api.postman_collection.json` in Postman and create a **local** environment with these variables:

- `uploadEndpoint`, `listEndpoint`, `detailEndpoint`, `updateEndpoint`, `deleteEndpoint`: complete HTTPS Logic App callback URLs, including their generated query parameters.
- `restaurantId`: the development restaurant partition value.
- `sampleImagePath`: local path to a JPEG test file; the collection defaults to the repository's demo curry image. If Postman cannot resolve the relative path, set an absolute path locally.

Keep the environment local and out of Git. Signed callback URLs are shared write access and must not be pasted into the collection or committed. Use only a development backend and disposable records.

Run requests in order: IUPS → RSI → UAI → RAI → DAI. The create request saves its returned ID to the collection variable `photoId`; later requests use it to verify retrieval, metadata update, listing and deletion. The upload is provisional `multipart/form-data` (`file`, `restaurantId`, and JSON-string `metadata`) with the frontend's current 8 MiB cap. Compare with Lab 6 and adjust if necessary.

No live request has been run. The local `postman` command currently fails because its Linux binary package is missing; this JSON can be imported into Postman Desktop. Repair/install the CLI before using `postman collection run` for repeatable CLI checks.
