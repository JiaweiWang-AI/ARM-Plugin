import { ArmDaemon } from "arm-core";

const daemon = new ArmDaemon(process.cwd());
await daemon.start();
process.send("ready");
