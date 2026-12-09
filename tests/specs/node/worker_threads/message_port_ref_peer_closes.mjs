import process from "node:process";
import {
  isMainThread,
  MessageChannel as WorkerMessageChannel,
  parentPort,
  Worker,
  workerData,
} from "node:worker_threads";

if (isMainThread) {
  const Channel = process.argv[2] === "global"
    ? globalThis.MessageChannel
    : WorkerMessageChannel;
  const { port1, port2 } = new Channel();
  port1.ref();

  const worker = new Worker(new URL(import.meta.url), {
    workerData: port2,
    transferList: [port2],
  });
  worker.once("message", (message) => {
    console.log(message);
    worker.unref();

    // The listener-less port must let the process exit when its peer closes.
    setTimeout(() => {
      console.error("listener-less port still held the event loop");
      process.exit(1);
    }, 1000).unref();
  });
} else {
  workerData.close();
  parentPort.postMessage("worker closed peer");
}
