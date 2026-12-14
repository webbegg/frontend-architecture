import { config } from "@repo/eslint-config/base";
import { boundariesConfig } from "@repo/eslint-config/boundaries";

export default [...config, ...boundariesConfig];
