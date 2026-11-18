import { trustedPhotoUrls } from '../../frontend/src/services/gallery-model.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createMockPhotoService } from '../../frontend/src/services/mock-photo-service.js';
import { validateMetadata, validatePhotoFile } from '../../frontend/src/services/photo-validation.js';
const metadata = { dishName: 'New dish', category: 'dish', dishCategory: 'main', caption:'Fresh', tags:['new'] };
const image = new File([await readFile(new URL('../../frontend/public/images/demo/sample-menu.png',import.meta.url))], 'test.png', { type:'image/png' });
test('S02/S09 validates required fields, category and tags',()=>{
 for(const value of [{...metadata,dishName:''},{...metadata,category:'bad'},{...metadata,dishCategory:'bad'},{...metadata,caption:'x'.repeat(1001)}]) assert.throws(()=>validateMetadata(value));
 assert.equal(validateMetadata({...metadata,category:'drink'}).dishCategory,null);
});
test('S02 rejects corrupt, empty, oversized and unsupported files',async()=>{
 for(const file of [new File(['bad'],'bad.png',{type:'image/png'}),new File([],'empty.jpg',{type:'image/jpeg'}),new File(['x'],'a.gif',{type:'image/gif'})]) await assert.rejects(validatePhotoFile(file));
 await assert.rejects(validatePhotoFile(image, 1)); await validatePhotoFile(image);
});
test('S04/S05/S06/S11 CRUD persists in service session and resets in another instance',async()=>{
 const service=createMockPhotoService({latencyMs:0});
 try {
 const added=await service.uploadPhoto({restaurantId:'rest-demo',file:image,metadata});
 assert.equal((await service.listPhotos({restaurantId:'rest-demo'})).length,7);
 const updated=await service.updatePhoto({restaurantId:'rest-demo',id:added.id,metadata:{...metadata,dishName:'Changed',id:'evil',fileLocator:'evil'}});
 assert.equal(updated.dishName,'Changed');assert.equal(updated.id,added.id);assert.equal(updated.fileLocator,added.fileLocator);assert.equal(updated.uploadedAt,added.uploadedAt);
 await assert.rejects(service.deletePhoto({restaurantId:'other',id:added.id}),{status:404});
 await service.deletePhoto({restaurantId:'rest-demo',id:added.id});assert.equal((await service.listPhotos({restaurantId:'rest-demo'})).length,6);
 assert.equal((await createMockPhotoService({latencyMs:0}).listPhotos({restaurantId:'rest-demo'})).length,6);
 } finally {service.dispose();}
});
test('S07 failed and aborted writes preserve records and allow retry',async()=>{
 const service=createMockPhotoService({latencyMs:0,failures:{update:1,delete:1,upload:1}});
 await assert.rejects(service.updatePhoto({restaurantId:'rest-demo',id:'demo-curry',metadata}),{status:503});
 assert.equal((await service.getPhoto({restaurantId:'rest-demo',id:'demo-curry'})).dishName,'Spiced curry & rice');
 await assert.rejects(service.deletePhoto({restaurantId:'rest-demo',id:'demo-curry'}),{status:503});
 await assert.rejects(service.uploadPhoto({restaurantId:'rest-demo',file:image,metadata}),{status:503});
 const abort=new AbortController();abort.abort();
 await assert.rejects(service.deletePhoto({restaurantId:'rest-demo',id:'demo-curry',signal:abort.signal}),{name:'AbortError'});
 await service.updatePhoto({restaurantId:'rest-demo',id:'demo-curry',metadata});
 assert.equal((await service.getPhoto({restaurantId:'rest-demo',id:'demo-curry'})).dishName,'New dish');
});

test('S08: deleted and disposed upload URLs are no longer trusted',async()=>{
 const service=createMockPhotoService({latencyMs:0});
 const first=await service.uploadPhoto({restaurantId:'rest-demo',file:image,metadata});
 assert.ok(trustedPhotoUrls.has(first.fileLocator));
 await service.deletePhoto({restaurantId:'rest-demo',id:first.id});assert.ok(!trustedPhotoUrls.has(first.fileLocator));
 const second=await service.uploadPhoto({restaurantId:'rest-demo',file:image,metadata});service.dispose();assert.ok(!trustedPhotoUrls.has(second.fileLocator));
});
