# Running the deployed Photo API collection

Import `photo-api.postman_collection.json` in Postman and create a **local** environment with these variables:

- `uploadEndpoint`, `listEndpoint`, `detailEndpoint`, `updateEndpoint`, `deleteEndpoint`: complete HTTPS Logic App callback URLs, including their generated query parameters.
- `restaurantId`: the development restaurant partition value.
- `sampleImagePath`: local path to a JPEG test file; the collection defaults to the repository's demo curry image. If Postman cannot resolve the relative path, set an absolute path locally.

Keep the environment local and out of Git. Signed callback URLs are shared write access and must not be pasted into the collection or committed. Use only a development backend and disposable records.

Run requests in order: IUPS → RSI → UAI → RAI → DAI. The create request saves its returned ID to the collection variable `photoId`; later requests use it to verify retrieval, metadata update, listing and deletion. The verified upload is multipart/form-data with file first, restaurantId second and JSON-string metadata third. Server-side checks enforce a nonempty JPEG/PNG signature and an 8 MiB cap.

The user verified initial CRUD in Postman Desktop. Final automated live verification used `npm run test:live` (34 checks) and actual browser form interactions; no Postman CLI run is claimed. Import the safe collection into Postman Desktop, or verify your CLI installation before running the collection.
