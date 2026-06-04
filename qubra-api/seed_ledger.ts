import { Effect } from "effect";
import { initializeSystemAccounts } from "./src/modules/ledger/service";
Effect.runPromise(initializeSystemAccounts).then(() => console.log("Seeded")).catch(console.error);
