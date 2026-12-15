"use client";

import { useMutation } from "@tanstack/react-query";
import { contactMutations } from "../api/contact.queries";

export const useSendContactMessage = () => useMutation(contactMutations.send());
