// shared/endpoints: every API path in the app, in one place.
//   GOCABXI_API  the GoCabxi API /api/v1, called directly by the browser (auth today; the rest will follow)
//   API_ROUTES   this repo's old /api routes, until each feature moves
export { GOCABXI_API } from "./gocabxi";
export { API_ROUTES } from "./app-routes";
