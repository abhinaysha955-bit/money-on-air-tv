// Evidence desk. Sheet arrivals, camera and gavel all follow the contact cues.
const court = (() => {
  const cue=Physical.contacts('court',{owners:40.16,company:40.77,strike:41.45})
  const {ownerLabel='OWNERS',companyLabel='BURGER KING'}=episode.recipes?.court??{}
  const brass = '#f7c368', dark = '#34212a';
  function table() {
    box(-900,-450,3500,1820,grad(-50,1050,'#7c3726','#d87637','#903c20','#60242d'));
    for(let i=-18;i<131;i++){
      let y=i*9+3*cos(i*40);
      line(-400,y,2350,y+7*sin(i*3),i%4?'#4013221b':'#ffd08538',1+i*i%5);
    }
    for(let j=0;j<8;j++){
      let x=(j*373)%1750-130, y=(j*211)%980;
      for(let i=0;i<5;i++) o(x,y,26+19*i,3+i*2,null,'#361a2133',2,.008);
    }
    // Embossed, stitched leather writing pad.
    box(35,79,1481,763,'#4a1d29a8',49);
    box(27,59,1484,772,'#113435',43,ink,6);
    box(27,51,1480,768,grad(52,819,'#548581','#1f5556','#10393f'),42,ink,5);
    box(39,65,1456,740,null,33,'#102d39',4);
    c.save();c.setLineDash([9,10]);box(46,72,1442,725,null,30,'#e3ba75a6',2);c.restore();
    box(60,87,1414,693,null,22,'#c79752',2);
    let sun=c.createRadialGradient(370,76,5,370,76,1100);
    sun.addColorStop(0,'#fff2b454');sun.addColorStop(1,'#ffb24b00');
    box(-600,-150,2800,1400,sun);
    // Books cropped along the far edge of the table.
    g(1331,-50,1,()=>{
      for(let j=0;j<2;j++)g(j*54,-j*84,1,()=>{
        let col=j?'#4b3033':'#542133';
        box(-316,12,643,204,'#12082048',16);
        box(-325,18,641,172,col,14,ink,6);
        box(-317,108,627,64,grad(108,172,'#9e6a48','#e4bc83','#b78058'),7,ink,4);
        for(let i=0;i<5;i++)line(-300+i*23,125+i*9,270+i*6,125+i*9,'#855138',2);
        box(-326,-115,642,232,col,11,ink,5);
        box(-311,-98,612,199,null,5,'#be934f',3);
        box(-326,-113,57,292,col,13,ink,4);
        for(let k=0;k<2;k++)box(-321,101+44*k,47,9,'#d6a657',3);
      },.076*j)
    },.118);
    // Fountain pen alongside the file.
    g(54,490,1,()=>{
      box(-10,-182,39,391,'#170c1b78',18);
      box(-17,-200,34,390,'#172030',18,ink,5);
      box(-13,89,26,8,brass);box(-20,-197,40,132,'#142332',12,ink,4);
      box(-20,-81,40,11,brass,2,ink,2);
      line(-7,-175,-7,-105,brass,6);line(-8,-55,-8,62,'#7397a4',3);
    },.139);
  }
  function portrait(){
    box(-245,-148,493,303,'#45202444',8);
    box(-248,-157,496,305,ivory,5,ink,4);
    c.save();box(-231,-141,462,221,grad(-143,100,'#6aa7b3','#cae2cf','#fff2b6'));c.clip();
    for(let i=0;i<9;i++)box(-245+i*60,-120+11*sin(i),60,23,'#fff4c74d');
    for(let k=0;k<2;k++)g(k?106:-105,k?-16:-28,.91,()=>{
      let color=k?teal:'#5e7395';
      path('M-121 186Q-116 80 -58 75L45 75Q113 80 120 186Z',color,ink,7);
      path('M-42 79L-1 152L42 78Z',ivory,ink,5);
      path('M-13 99L1 124L13 99Z',red,ink,3);
      face(k?1:2,'hmm',k?-.37:.48,k?.046:-.046,0,{awake:true});
    });
    c.restore();
    box(-231,-141,462,221,null,0,ink,3);
    txt(ownerLabel,0,133,56,ink,'Arial Black',391);
    g(-193,-145,1,()=>{
      box(-26,-13,52,36,dark,5,ink,3);
      box(-19,-44,38,40,null,12,ink,7);
      box(-19,-44,38,40,null,12,'#eee0c9',3);
      line(-21,-8,18,-8,'#756374',3);
    },-.03)
  }
  function file(){
    let bump=hop(cue.strike,.154);
    g(453,455-4*bump,1,()=>{
      box(-308,-273,632,624,'#120d1c5e',22);
      box(-312,-289,624,624,'#af693a',19,ink,5);
      box(-312,-345,248,98,'#e6a552',16,ink,5);
      box(-312,-289,624,615,grad(-284,333,'#ffda86','#e6a854'),16,ink,5);
      txt('Illustration',-188,-302,34,dark,'Georgia',200);
      g(-1,-5,1,()=>box(-276,-271,560,560,'#eecb95',4,dark,3),.037);
      box(-282,-275,561,567,grad(-276,304,'#fffbec','#ffedc9'),5,ink,4);
      for(let j=0;j<13;j++)line(-248,-207+j*37,249,-207+j*37,'#a8815042',2);
      line(-205,-273,-205,289,'#e25d4344',3);
      const photo=Physical.sheet(cue.owners,.39,.152,[102,-810,.15,.21],[0,-79,1,.018],[0,8,0,-.025])
      if(photo.u>0){
        box(-238,-205,486,284,'#411e29'+(photo.u>.9?'26':'14'),6);
        g(photo.x,photo.y,photo.scale,portrait,photo.angle);
      }
      const tab=Physical.sheet(cue.company,.29,.18,[1040,97,.12,-.16],[0,185,1,-.023],[-8,3,0,.02])
      if(tab.u>0) {
        g(tab.x,tab.y,tab.scale,()=>{
          box(-242,-54,500,134,'#411e2944',10);
          box(-250,-66,500,132,grad(-66,68,'#db4825','#af2426'),11,ink,5);
          box(-241,-57,482,114,null,5,'#ffbf73',3);
          txt(companyLabel,0,29,70,ivory,'Arial Black',442);
        },tab.angle);
        g(0,97,pop(cue.company-.20,.24),()=>{
          o(0,0,44,40,gold,ink,5);
          txt('VS',0,13,37,ink);
        },-.055);
      }
    },-.066+.009*bump);
  }
  function block(){
    o(1164,692,321,76,'#0b0a1960');
    o(1126,681,278,72,'#0b081980');
    let wood=grad(580,736,'#d77836','#612725','#331926');
    o(1120,662,271,72,wood,ink,7);
    box(851,620,538,44,wood,16);
    o(1120,623,271,72,'#aa4929',ink,6);
    box(873,589,494,40,'#632628',10,ink,4);
    o(1120,605,246,63,'#9d4c2a',ink,5);
    o(1120,591,246,63,'#f8b05b',ink,4);
    box(881,564,478,30,'#804228',12);
    o(1120,566,240,62,grad(509,626,'#ffb560','#a34726'),ink,6);
    o(1120,566,212,51,'#ac4b2a','#ec934a',3);
    o(1120,566,203,47,null,'#653028',2);
    o(1120,568,171,38,'#5f231f3c');
    path('M886 664Q962 702 1072 703',null,'#ffbe6d77',6);
  }
  function gavel(){
    let shade=c.createLinearGradient(-122,0,122,0);
    ['#522125','#ac4623','#f39a48','#a73d22','#622525','#361d29'].forEach((v,i)=>shade.addColorStop([0,.12,.24,.46,.72,1][i],v));
    let band=c.createLinearGradient(-115,0,114,0);
    ['#b2662a','#ffdf76','#fff7bb','#ffc149','#b26324','#f5b352'].forEach((v,i)=>band.addColorStop([0,.17,.27,.48,.84,1][i],v));
    g(30,-2,1,()=>{
      path('M19 -41Q171 -42 309 -30Q367 -20 423 -40Q510 -69 627 -47L646 45Q498 72 428 42Q374 26 311 31L19 47Z',grad(-56,54,'#5d2624','#d87b33','#8c3a24','#361526'),ink,7);
      path('M163 -26Q337 -12 373 -19',null,'#efaa64',5);
      for(let x of [164,204,401])box(x,-43,19,87,grad(-42,41,'#ab5b2a','#ffeda8','#ef9a39','#954822'),7,ink,4);
    },-.10);
    box(-101,-147,202,286,shade,29,ink,7);
    for(let s of [-1,1]){
      g(0,0,1,()=>{
        box(-108,71,216,30,shade,12,ink,6);
        box(-119,94,238,46,shade,16,ink,6);
        box(-111,136,222,16,shade,7,ink,5);
        line(-78,103,-63,103,'#ffd48c',5);
      },0,s);
    }
    box(-107,-54,214,108,band,9,ink,6);
    for(let i of [-1,1])line(-102,42*i,102,42*i,'#8c4b2166',3);
    path('M-72 37L-36 -37H-14L-50 37Z','#fff9c08c');
  }
  return function court(){
    const impact=cue.strike
    const pan=E(cue.owners+.12,max(cue.owners+.22,impact-.29)), push=E(impact-.36,impact+.01)
    const peak=1.34-.61*E(impact-.54,impact-.33)+.071*E(impact-.33,impact-.253)
    const {angle:a,x,y,impact:hit,echo}=Physical.strike(impact,.253,peak,1690,409,570)
    let z=1.256-.256*pan+.023*push-.018*hit;
    g(800,450+10*hit-3*echo,z,()=>{
      c.translate(-L(515,802,pan)-8*push,-L(435,451,pan));
      table();file();block();
      // The offscreen grip is the pivot. Only the brass head is in contact.
      o(1120,568,132+43*a,26+12*a,'rgba(39,10,18,'+(.12+.48*(1-cl(a*1.7)))+')');
      g(x,y,1,gavel,a);
      const q=R(impact,impact+.27);
      if(q>0&&q<1)alpha(1-q*q,()=>{
        for(let side of [-1,1])for(let i=0;i<3;i++){
          let angle=.22+i*.35, distance=126+q*114, dx=side*cos(angle),dy=-sin(angle);
          let X=1120+side*53+dx*distance,Y=565+dy*distance;
          let size=60*sin(q*PI);
          line(X,Y,X+dx*size,Y+dy*size,ink,16);
          line(X,Y,X+dx*size,Y+dy*size,gold,9);
        }
      });
    })
  };
})();
