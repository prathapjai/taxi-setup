// BROWSER service: the only place that knows how to ask for the trip types.
import { gocabxi } from "@/shared/api/gocabxi-client";
import { GOCABXI_API } from "@/shared/endpoints";
import type { ServiceTypeInfo } from "../types/service-type.types";

export const getServiceTypes = (signal?: AbortSignal) =>
  gocabxi.get<ServiceTypeInfo[]>(GOCABXI_API.serviceTypes, { scope: "none", signal });
