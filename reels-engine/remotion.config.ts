import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
// Balanced CRF 24 + 128k audio keeps Instagram 1080x1920 crisp while cutting file size by ~60%
Config.setCrf(24);
Config.setAudioBitrate('128k');
