import { mutationOptions } from "@tanstack/react-query";
import { sendContactMessage } from "./contact.service";

export const contactMutations = {
  send: () => mutationOptions({ mutationFn: sendContactMessage }),
};
