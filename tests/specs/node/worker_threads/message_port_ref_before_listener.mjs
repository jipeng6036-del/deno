import { MessageChannel as WorkerMessageChannel } from "node:worker_threads";

const Channel = Deno.args[0] === "global"
  ? globalThis.MessageChannel
  : WorkerMessageChannel;
const { port1, port2 } = new Channel();
port1.ref();
port2.postMessage("received queued message");

// Before a listener is attached, the port itself must keep the process alive.
setTimeout(() => {
  port1.onmessage = ({ data }) => {
    console.log(data);
    port1.close();
    port2.close();
  };
}, 50).unref();
