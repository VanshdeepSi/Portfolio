import { buildLandscape } from './scenes.js';

self.onmessage=({data:id})=>{
  const planes=buildLandscape(id);
  for(const key of Object.keys(planes)){
    planes[key]=planes[key].transferToImageBitmap();
  }
  self.postMessage({id,planes},Object.values(planes));
};
