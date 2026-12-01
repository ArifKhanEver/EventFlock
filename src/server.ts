import { app } from "./app";
import { initDb } from "./config/db";
import { config } from "./config/env";

const port = config.port;


const main = async () => {
    await initDb();

    app.listen(port, () => {
        console.log(`Example app listening on port ${port}`)
    })
}
main();
export default app;