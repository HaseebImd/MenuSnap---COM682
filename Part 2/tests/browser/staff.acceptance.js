export async function runGalleryAcceptance() {
  if (!['127.0.0.1','localhost'].includes(location.hostname)) throw Error('Local app required');
  const {renderAppShell}=await import('/src/components/app-shell.js');
  const {createMockPhotoService}=await import('/src/services/mock-photo-service.js');
  const blob=await (await fetch('/public/images/demo/sample-menu.png')).blob();
  const file=new File([blob],'upload.png',{type:'image/png'});
  const checks=[]; let root, service, cleanup;
  const pause=ms=>new Promise(r=>setTimeout(r,ms));
  const assert=(v,m)=>{if(!v)throw Error(m);};
  const until=async f=>{const end=Date.now()+3000;while(!f()){if(Date.now()>end)throw Error('UI timeout');await pause(10);}};
  const panel=()=>document.querySelector('dialog[open]');
  const cards=()=>root.querySelectorAll('[data-photo-id]');
  async function mount(failures={}) {
    service=createMockPhotoService({latencyMs:30,failures});root=document.createElement('div');document.body.append(root);
    cleanup=renderAppShell(root,{service,config:{mode:'mock',restaurantId:'rest-demo'}});
    await until(()=>cards().length===6);
  }
  async function check(name,fn){try{await mount(name.includes('retry')?{update:1}:{});await fn();checks.push({name,passed:true});}catch(e){checks.push({name,passed:false,error:e.message});}finally{cleanup?.();service?.dispose();root?.remove();await pause(20);}}
  const staff=()=>root.querySelector('[data-view=staff]').click();
  function fields(name='Browser upload') {
    const form=panel().querySelector('form');form.elements.dishName.value=name;form.elements.category.value='dish';form.elements.dishCategory.value='main';return form;
  }
  async function select(candidate=file) {const dt=new DataTransfer();dt.items.add(candidate);const input=panel().querySelector('[type=file]');input.files=dt.files;input.dispatchEvent(new Event('change'));await pause(50);}
  await check('S01: diner hides writes and staff reveals labelled demo actions',async()=>{
    assert(!root.querySelector('[data-staff-action]'),'Diner has writes');staff();assert(root.querySelectorAll('[data-staff-action]').length===12,'Staff actions missing');
    assert(root.querySelector('[data-staff-toolbar]').textContent.includes('no authentication'),'Demo boundary missing');
  });
  await check('S02/S03: invalid and undecodable files show inline errors',async()=>{
    staff();root.querySelector('[data-upload]').click();await select(new File(['bad'],'bad.png',{type:'image/png'}));
    assert(!panel().querySelector('.form-error').hidden,'Corrupt file accepted');
    await select(new File([new Uint8Array([137,80,78,71,13,10,26,10,0])],'broken.png',{type:'image/png'}));
    assert(panel().querySelector('.upload-preview').hidden,'Undecodable image previewed');
    await select();assert(!panel().querySelector('.upload-preview').hidden,'Valid preview missing');
  });
  await check('S04: valid upload creates one record despite repeated submit',async()=>{
    staff();root.querySelector('[data-upload]').click();await select();const form=fields();
    form.dispatchEvent(new Event('submit',{cancelable:true}));form.dispatchEvent(new Event('submit',{cancelable:true}));
    await until(()=>!panel()&&cards().length===7);assert((await service.listPhotos({restaurantId:'rest-demo'})).filter(p=>p.dishName==='Browser upload').length===1,'Duplicate write');
    assert(root.querySelector('img[src^="blob:"]'),'Uploaded image URL rejected');
  });
  await check('S05/S07: edit failure retains form and retry updates filtered gallery',async()=>{
    staff();root.querySelector('[data-staff-action=edit]').click();const form=fields('Edited dish');
    assert(form.elements.caption.value,'Existing caption not populated');form.dispatchEvent(new Event('submit',{cancelable:true}));
    await until(()=>!panel().querySelector('.form-error').hidden);assert(form.elements.dishName.value==='Edited dish','Error lost draft');
    form.dispatchEvent(new Event('submit',{cancelable:true}));await until(()=>!panel());await until(()=>root.textContent.includes('Edited dish'));
    root.querySelector('[data-gallery-search]').value='Edited dish';root.querySelector('[data-gallery-search]').dispatchEvent(new Event('input'));assert(cards().length===1,'Search not reconciled');
  });
  await check('S06: cancelled deletion preserves record; confirmation deletes intended photo',async()=>{
    staff();const id=cards()[0].dataset.photoId;root.querySelector('[data-staff-action=delete]').click();panel().querySelector('[data-cancel]').click();assert(cards().length===6,'Cancel removed record');
    root.querySelector('[data-staff-action=delete]').click();panel().querySelector('form').dispatchEvent(new Event('submit',{cancelable:true}));
    await until(()=>!panel()&&cards().length===5);assert(![...cards()].some(p=>p.dataset.photoId===id),'Wrong photo removed');
  });
  await check('S03/S05: JPEG drop previews and cancelled edits leave data unchanged',async()=>{
    staff();root.querySelector('[data-upload]').click();
    const jpg=await (await fetch('/public/images/demo/curry-rice.jpg')).blob();
    const transfer=new DataTransfer();transfer.items.add(new File([jpg],'dish.jpg',{type:'image/jpeg'}));
    panel().querySelector('.upload-zone').dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:transfer}));
    await until(()=>!panel().querySelector('.upload-preview').hidden);
    panel().querySelector('[data-cancel]').click();
    root.querySelector('[data-staff-action=edit]').click();fields('Cancelled name');panel().querySelector('[data-cancel]').click();
    assert((await service.getPhoto({restaurantId:'rest-demo',id:'demo-curry'})).dishName==='Spiced curry & rice','Cancelled edit changed record');
    assert((await service.listPhotos({restaurantId:'rest-demo'})).length===6,'Cancelled drop created photo');
  });
  await check('S07/S10: close during pending upload aborts write and unlocks page',async()=>{
    staff();root.querySelector('[data-upload]').click();await select();const form=fields();form.dispatchEvent(new Event('submit',{cancelable:true}));
    panel().querySelector('[data-close]').click();await pause(80);
    assert((await service.listPhotos({restaurantId:'rest-demo'})).length===6,'Closed upload committed');
    assert(!document.body.classList.contains('modal-open'),'Page stayed locked');
  });
  return {viewport:{width:innerWidth,height:innerHeight},checks,checkedAt:new Date().toISOString()};
}
