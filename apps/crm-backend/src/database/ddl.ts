import { CORE_TABLES_SQL } from "./ddl-core";
import { COMMERCE_TABLES_SQL } from "./ddl-commerce";

// Re-export modular scripts
export { CORE_TABLES_SQL } from "./ddl-core";
export { COMMERCE_TABLES_SQL } from "./ddl-commerce";

// Combined DDL for full migrations
export const CREATE_TABLES_SQL = `
${CORE_TABLES_SQL}
${COMMERCE_TABLES_SQL}
`;
