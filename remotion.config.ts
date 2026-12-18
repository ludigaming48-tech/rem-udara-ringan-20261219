import {Config} from '@remotion/cli/config';
Config.setDelayRenderTimeoutInMilliseconds(300000);
Config.setChromiumOpenGlRenderer((process.env.GL_RENDERER as any) || 'swangle');
