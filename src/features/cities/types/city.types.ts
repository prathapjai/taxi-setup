// Shapes returned by GET /api/v1/cities (seen in your Swagger test).
export type ServiceType = "one_way" | "round_trip" | "airport" | "local_rental";

export type City = {
  id: string;
  name: string;
  state: string;
  countryCode: string;
  latitude: number | null;
  longitude: number | null;
  serviceTypes: ServiceType[];
};
