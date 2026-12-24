import { Config } from "@remotion/cli/config";
Config.setOverwriteOutput(true);
Config.setVideoImageFormat("png");
Config.setPixelFormat("yuv420p");
Config.setScale(4 / 3);
Config.setCrf(15);
Config.setConcurrency(4);
Config.setAudioBitrate("320k");
if (process.env.REMOTION_BROWSER_EXECUTABLE)
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
