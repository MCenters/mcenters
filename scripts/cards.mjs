import {createCanvas,loadImage,GlobalFonts} from '@napi-rs/canvas';
import {writeFile} from 'node:fs/promises';
GlobalFonts.registerFromPath('scripts/fonts/Inter_700Bold.ttf','MCard');
export async function createCard(name,page,item){
  const image=f=>loadImage('docs/media/'+f);
  const canvas=createCanvas(1200,630),ctx=canvas.getContext('2d');
  const bg=await image(page.art),width=Math.ceil(bg.width/bg.height*630);
  ctx.drawImage(bg,Math.round((1200-width)*0.72),0,width,630);
  const shadow=ctx.createLinearGradient(0,0,760,0);
  for(const [x,color] of [[0,'#061612fa'],[.32,'#061612e0'],[.69,'#06161293'],[1,'#06161200']]) shadow.addColorStop(x,color);
  ctx.fillStyle=shadow;ctx.fillRect(0,0,1200,630);
  ctx.drawImage(await image('m-centers.webp'),62,62,86,86);
  function label(t,x,y,size,color='#fff9e8',width=550){
    ctx.font='bold '+size+'px MCard';
    ctx.fillStyle='#08140ddd';ctx.fillText(t,x+1,y+4,width);
    ctx.fillStyle=color;ctx.fillText(t,x,y,width);
  }
  label('M Centers',162,119,40);
  if(item?.slug==='red-panda'){
    const red=await image('red.png'),panda=await image('panda.png'),leaf=await image('sprig.png');
    const a=320*red.height/red.width,b=484*panda.height/panda.width;
    const top=310-(a+b-34)/2;
    ctx.drawImage(red,50,top,320,a);
    ctx.drawImage(leaf,350,top+46,115,115*leaf.height/leaf.width);
    ctx.drawImage(panda,50,top+a-34,484,b);
  }else{
    const lines=item?[item.name,'Add-on']:page.labels;
    for(const [i,t] of lines.entries()) label(t,65,287+i*103,91,i?'#bded62':'#fff9e8',550);
  }
  label(item?'Minecraft Bedrock Add-on':'Minecraft Bedrock',70,505,35,'#ffffff');
  label(item?'v'+item.version+'   /   Bedrock '+item.bedrock+'+':page.tagline,70,554,29,'#c6f283');
  await writeFile('docs/media/'+name,canvas.toBuffer('image/jpeg',93));
}
