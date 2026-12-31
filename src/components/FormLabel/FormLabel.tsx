import React, { FC } from "react";
import { FieldLabel, FieldRequiredIndicator } from "@chakra-ui/react";

// Chakra UI v3: FieldLabel children type is missing in TS definitions — use cast.
const FL = FieldLabel as any;

// Label of a field, with an asterisk if its FieldRoot is "required"
const FormLabel: FC<{ children: React.ReactNode; [prop: string]: any }> = ({
  children,
  ...props
}) => (
  <FL {...props}>
    {children}
    <FieldRequiredIndicator />
  </FL>
);

export default FormLabel;
