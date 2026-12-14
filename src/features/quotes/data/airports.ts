// The API has no airport list, so coordinates live here.
// `city` must match a city NAME in GET /api/v1/cities.
export type AirportInfo = { label: string; city: string; latitude: number; longitude: number };

export const airportInfo: Record<string, AirportInfo> = {
  "Chennai International Airport (MAA)": { label: "Chennai International Airport", city: "Chennai", latitude: 12.9941, longitude: 80.1709 },
  "Coimbatore International Airport (CJB)": { label: "Coimbatore International Airport", city: "Coimbatore", latitude: 11.0301, longitude: 77.0434 },
  "Madurai Airport (IXM)": { label: "Madurai Airport", city: "Madurai", latitude: 9.8345, longitude: 78.0934 },
  "Bengaluru Airport (BLR)": { label: "Bengaluru Airport", city: "Bengaluru", latitude: 13.1986, longitude: 77.7066 },
  "Hyderabad Airport (HYD)": { label: "Hyderabad Airport", city: "Hyderabad", latitude: 17.2403, longitude: 78.4294 },
  "Mumbai Airport (BOM)": { label: "Mumbai Airport", city: "Mumbai", latitude: 19.0896, longitude: 72.8656 },
  "Delhi Airport (DEL)": { label: "Delhi Airport", city: "Delhi", latitude: 28.5562, longitude: 77.1 },
};
