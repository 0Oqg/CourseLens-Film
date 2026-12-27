import { Config } from "@remotion/cli/config";
Config.setOverwriteOutput(true);
Config.setVideoImageFormat("png");
Config.setPixelFormat("yuv420p");
// Keep the delivery master at the composition's native 1920×1080. This avoids
// a 2560×1440 intermediate that exhausts memory during the long film render.
Config.setScale(1);
Config.setCrf(15);
Config.setConcurrency(4);
Config.setAudioBitrate("320k");
if (process.env.REMOTION_BROWSER_EXECUTABLE)
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
