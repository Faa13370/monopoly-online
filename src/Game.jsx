import React,{Suspense,useEffect,useState}from'react';
import{Dice5,ArrowRight,LogOut,Landmark}from'lucide-react';
const CityBoard=React.lazy(()=>import('./CityBoard.jsx'));

const spaces=['СТАРТ','Средиземноморье','Казна','Балтийский проспект','Налог','Вокзал','Ориентальная улица','Шанс','Верджиния-авеню','Коннектикут','ТЮРЬМА / ПОСЕЩЕНИЕ','Сент-Чарльз','Электрокомпания','Стейтс-авеню','Вирджиния','Вокзал','Сент-Джеймс','Казна','Теннесси','Нью-Йорк','БЕСПЛАТНАЯ СТОЯНКА','Кентукки','Шанс','Индиана','Иллинойс','Вокзал','Атлантик','Вентнор','Водоканал','Марвин','В ТЮРЬМУ','Пасифик','Норт-Каролина','Казна','Пенсильвания','Короткая линия','Шанс','Парк-плейс','Сверхналог','Бродвей'];
const colors={1:'#8bc5d8',3:'#8bc5d8',6:'#e58caa',8:'#e58caa',9:'#e58caa',11:'#e87555',13:'#e87555',14:'#e87555',16:'#edbd55',18:'#edbd55',19:'#edbd55',21:'#c84e43',23:'#c84e43',24:'#c84e43',26:'#d9bd85',27:'#d9bd85',29:'#d9bd85',31:'#8dbb83',32:'#8dbb83',34:'#8dbb83',37:'#7e83b9',39:'#7e83b9'};
const prices={1:60,3:60,5:200,6:100,8:100,9:120,11:140,12:150,13:140,14:160,15:200,16:180,18:180,19:200,21:220,23:220,24:240,25:200,26:260,27:260,28:150,29:280,31:300,32:300,34:320,35:200,37:350,39:400};
const types={5:'Железная дорога',15:'Железная дорога',25:'Железная дорога',35:'Железная дорога',12:'Коммунальное предприятие',28:'Коммунальное предприятие',2:'Общественная казна',7:'Шанс',17:'Общественная казна',22:'Шанс',33:'Общественная казна',36:'Шанс',4:'Налог',38:'Сверхналог',10:'Тюрьма / посещение',20:'Бесплатная стоянка',30:'Отправляйтесь в тюрьму',0:'Старт'};
const groups={1:[1,3],3:[1,3],6:[6,8,9],8:[6,8,9],9:[6,8,9],11:[11,13,14],13:[11,13,14],14:[11,13,14],16:[16,18,19],18:[16,18,19],19:[16,18,19],21:[21,23,24],23:[21,23,24],24:[21,23,24],26:[26,27,29],27:[26,27,29],29:[26,27,29],31:[31,32,34],32:[31,32,34],34:[31,32,34],37:[37,39],39:[37,39]};
const houseCosts={1:50,3:50,6:50,8:50,9:50,11:100,13:100,14:100,16:100,18:100,19:100,21:150,23:150,24:150,26:150,27:150,29:150,31:200,32:200,34:200,37:200,39:200};
const streetRents={1:[2,10,30,90,160,250],3:[4,20,60,180,320,450],6:[6,30,90,270,400,550],8:[6,30,90,270,400,550],9:[8,40,100,300,450,600],11:[10,50,150,450,625,750],13:[10,50,150,450,625,750],14:[12,60,180,500,700,900],16:[14,70,200,550,750,950],18:[14,70,200,550,750,950],19:[16,80,220,600,800,1000],21:[18,90,250,700,875,1050],23:[18,90,250,700,875,1050],24:[20,100,300,750,925,1100],26:[22,110,330,800,975,1150],27:[22,110,330,800,975,1150],29:[24,120,360,850,1025,1200],31:[26,130,390,900,1100,1275],32:[26,130,390,900,1100,1275],34:[28,150,450,1000,1200,1400],37:[35,175,500,1100,1300,1500],39:[50,200,600,1400,1700,2000]};
const streetRent=(index,houses,hotel,fullSet)=>{const values=streetRents[index];if(!values)return 0;const level=hotel?5:Math.min(4,Math.max(0,houses||0));return values[level]*(level===0&&fullSet?2:1);};
const pieceIcons=['🚗','🎩','🐕','🚢','👢','🐈','🦆','🏎️'];
const pieceFor=(players,id)=>pieceIcons[(players.find(p=>p.id===id)?.piece_id??Math.max(0,players.findIndex(p=>p.id===id)))%pieceIcons.length];

function boardPosition(i){if(i===0)return{gridRow:11,gridColumn:11};if(i<=9)return{gridRow:11,gridColumn:11-i};if(i===10)return{gridRow:11,gridColumn:1};if(i<=19)return{gridRow:21-i,gridColumn:1};if(i===20)return{gridRow:1,gridColumn:1};if(i<=29)return{gridRow:1,gridColumn:i-19};if(i===30)return{gridRow:1,gridColumn:11};return{gridRow:i-29,gridColumn:11};}

export default function Game({roomInfo,players,game,myUserId,db,onLeave}){
 const[busy,setBusy]=useState(false);
 const[tokenArrived,setTokenArrived]=useState(false);
 const[msg,setMsg]=useState('');
 const[properties,setProperties]=useState([]);
 const[auction,setAuction]=useState(null);
 const[auctionBid,setAuctionBid]=useState('10');
 const[rolling,setRolling]=useState(false);
 const[selectedSpace,setSelectedSpace]=useState(null);
 const[trades,setTrades]=useState([]);
 const[tradeOpen,setTradeOpen]=useState(false);
 const[tradeTarget,setTradeTarget]=useState('');
 const[offerProperty,setOfferProperty]=useState('');
 const[requestProperty,setRequestProperty]=useState('');
 const[offerCash,setOfferCash]=useState('0');
 const[requestCash,setRequestCash]=useState('0');
 const[tradeBusy,setTradeBusy]=useState(false);
 const[botBusy,setBotBusy]=useState(false);
 const isHost=players.find(p=>!p.is_bot)?.user_id===myUserId;
 const currentPlayer=players.find(p=>p.id===game.current_player_id);
 useEffect(()=>{
  const phase=game.board_state?.phase;const botCanAct=phase==='await_roll'||(phase==='await_action'&&(!!game.board_state?.last_roll?.auction_resolved||game.board_state?.last_roll?.event==='Тюрьма'));
  if(!isHost||!currentPlayer?.is_bot||botBusy||!botCanAct)return;
  const timer=setTimeout(async()=>{
   setBotBusy(true);
   try{
    const{data,error}=await db.rpc('run_mono_bot_turn',{p_room_id:roomInfo.id});
    if(error)throw error;
    setMsg(data?.purchase?'Бот '+data.bot+' купил участок.':data?.auction?'Бот '+data.bot+' отказался от покупки — начался аукцион.':'Ход бота '+data.bot+' завершён.');
   }catch(error){setMsg('Ошибка хода бота: '+(error.message||'неизвестная ошибка'));}
   finally{setBotBusy(false);}
  },1100);
  return()=>clearTimeout(timer);
 },[isHost,currentPlayer?.id,currentPlayer?.is_bot,game.board_state?.phase,game.board_state?.last_roll,botBusy,roomInfo.id,db]);

 useEffect(()=>{
  let live=true;
  const load=async()=>{const{data}=await db.from('mono_properties').select('board_index,owner_player_id,houses,has_hotel,is_mortgaged').eq('room_id',roomInfo.id);if(live)setProperties(data||[])};
  load();
  const channel=db.channel('mono-properties-'+roomInfo.id).on('postgres_changes',{event:'*',schema:'public',table:'mono_properties',filter:'room_id=eq.'+roomInfo.id},load).subscribe();
  return()=>{live=false;db.removeChannel(channel)};
 },[roomInfo.id,db]);
 useEffect(()=>{
  let live=true;
  const loadAuction=async()=>{const{data}=await db.from('mono_auctions').select('*').eq('room_id',roomInfo.id).maybeSingle();if(live)setAuction(data||null)};
  loadAuction();
  const channel=db.channel('mono-auction-'+roomInfo.id).on('postgres_changes',{event:'*',schema:'public',table:'mono_auctions',filter:'room_id=eq.'+roomInfo.id},loadAuction).subscribe();
  return()=>{live=false;db.removeChannel(channel)};
 },[roomInfo.id,db]);
 useEffect(()=>{
  let live=true;
  const loadTrades=async()=>{const{data}=await db.from('mono_trades').select('*').eq('room_id',roomInfo.id).order('created_at',{ascending:false});if(live)setTrades(data||[])};
  loadTrades();
  const channel=db.channel('mono-trades-'+roomInfo.id).on('postgres_changes',{event:'*',schema:'public',table:'mono_trades',filter:'room_id=eq.'+roomInfo.id},loadTrades).subscribe();
  return()=>{live=false;db.removeChannel(channel)};
 },[roomInfo.id,db]);

 useEffect(()=>{
  let live=true;
  const refresh=async()=>{
   const [p,a,t]=await Promise.all([
    db.from('mono_properties').select('board_index,owner_player_id,houses,has_hotel,is_mortgaged').eq('room_id',roomInfo.id),
    db.from('mono_auctions').select('*').eq('room_id',roomInfo.id).maybeSingle(),
    db.from('mono_trades').select('*').eq('room_id',roomInfo.id).order('created_at',{ascending:false})
   ]);
   if(!live)return;
   if(!p.error)setProperties(p.data||[]);
   if(!a.error)setAuction(a.data||null);
   if(!t.error)setTrades(t.data||[]);
  };
  const timer=setInterval(refresh,12000);
  const onVisible=()=>{if(document.visibilityState==='visible')refresh()};
  document.addEventListener('visibilitychange',onVisible);
  return()=>{live=false;clearInterval(timer);document.removeEventListener('visibilitychange',onVisible)};
 },[roomInfo.id,db]);
 useEffect(()=>{setAuctionBid(String((auction?.current_bid||0)+10))},[auction?.current_bid]);
 useEffect(()=>{
  const bidder=players.find(p=>p.id===auction?.active_player_id);
  if(!isHost||game.board_state?.phase!=='auction'||!bidder?.is_bot||botBusy)return;
  const timer=setTimeout(async()=>{
   setBotBusy(true);
   try{const{data,error}=await db.rpc('run_mono_bot_auction',{p_room_id:roomInfo.id});if(error)throw error;setMsg('Бот '+(data?.bot||bidder.nickname)+' сделал ход на аукционе.');}
   catch(error){setMsg('Ошибка аукциона бота: '+(error.message||'неизвестная ошибка'));}
   finally{setBotBusy(false)}
  },850);
  return()=>clearTimeout(timer);
 },[isHost,auction?.active_player_id,auction?.current_bid,game.board_state?.phase,botBusy,players,roomInfo.id,db]);

 const displayActivePlayerId=game.board_state?.phase==='auction'&&auction?.active_player_id?auction.active_player_id:game.current_player_id;
 const current=players.find(p=>p.id===displayActivePlayerId);
 const mine=players.find(p=>p.user_id===myUserId);
 const myTurn=!!mine&&mine.id===game.current_player_id;
 const winner=players.find(p=>p.id===game.current_player_id&&!p.is_bankrupt);
 const roll=game.board_state?.last_roll;
 useEffect(()=>{setTokenArrived(false)},[roll?.position,game.current_player_id]);
 const landed=roll?.position;
 const own=properties.find(p=>p.board_index===landed);
 const owner=own?.owner_player_id?players.find(p=>p.id===own.owner_player_id):null;
 const price=prices[landed];
 const buyable=Object.keys(prices).map(Number);
 const needsAuction=game.board_state?.phase==='await_action'&&!mine?.is_bankrupt&&buyable.includes(landed)&&!own?.owner_player_id&&!roll?.bought&&!roll?.auction_resolved&&roll?.event!=='Тюрьма';
 const ownedProperties=properties.filter(p=>p.owner_player_id===mine?.id&&prices[p.board_index]);
 const canBuild=(index)=>{const group=groups[index];if(!group||!mine||mine.is_bankrupt||!myTurn)return false;const rows=group.map(i=>properties.find(p=>p.board_index===i));return rows.every(p=>p&&p.owner_player_id===mine.id&&!p.has_hotel&&!p.is_mortgaged)&&rows.every(p=>p.houses===Math.min(...rows.map(x=>x.houses)))&&Math.max(...rows.map(x=>x.houses))<4&&mine.cash>=houseCosts[index];};
 const canBuildHotel=(index)=>{const group=groups[index];if(!group||!mine||mine.is_bankrupt||!myTurn)return false;const rows=group.map(i=>properties.find(p=>p.board_index===i));return rows.every(p=>p&&p.owner_player_id===mine.id&&p.houses===4&&!p.has_hotel&&!p.is_mortgaged)&&mine.cash>=houseCosts[index];};
 async function buildHouse(index){setBusy(true);setMsg('');try{const{data,error}=await db.rpc('build_mono_house',{p_room_id:roomInfo.id,p_board_index:index});if(error)throw error;setMsg('Дом построен за '+data.cost+' ₽.');}catch(error){setMsg(error.message||'Не удалось построить дом.')}finally{setBusy(false)}}
 async function buildHotel(index){setBusy(true);setMsg('');try{const{data,error}=await db.rpc('build_mono_hotel',{p_room_id:roomInfo.id,p_board_index:index});if(error)throw error;setMsg('Отель построен за '+data.cost+' ₽.');}catch(error){setMsg(error.message||'Не удалось построить отель.')}finally{setBusy(false)}}
 const canMortgage=(p)=>{if(!myTurn||mine?.is_bankrupt||p.is_mortgaged)return false;const group=groups[p.board_index];if(!group)return !p.houses&&!p.has_hotel;return group.every(i=>{const x=properties.find(z=>z.board_index===i);return x&&!x.houses&&!x.has_hotel;});};
 async function mortgage(index){setBusy(true);setMsg('');try{const{data,error}=await db.rpc('mortgage_mono_property',{p_room_id:roomInfo.id,p_board_index:index});if(error)throw error;setMsg('Участок заложен: +'+data.value+' ₽.');}catch(error){setMsg(error.message||'Не удалось заложить участок.')}finally{setBusy(false)}}
 async function redeem(index){setBusy(true);setMsg('');try{const{data,error}=await db.rpc('redeem_mono_property',{p_room_id:roomInfo.id,p_board_index:index});if(error)throw error;setMsg('Участок выкуплен за '+data.cost+' ₽.');}catch(error){setMsg(error.message||'Не удалось выкупить участок.')}finally{setBusy(false)}}
 async function sellHouse(index){setBusy(true);setMsg('');try{const{data,error}=await db.rpc('sell_mono_house',{p_room_id:roomInfo.id,p_board_index:index});if(error)throw error;setMsg('Дом продан: +'+data.refund+' ₽.');}catch(error){setMsg(error.message||'Не удалось продать дом.')}finally{setBusy(false)}}
 async function sellHotel(index){setBusy(true);setMsg('');try{const{data,error}=await db.rpc('sell_mono_hotel',{p_room_id:roomInfo.id,p_board_index:index});if(error)throw error;setMsg('Отель продан: +'+data.refund+' ₽.');}catch(error){setMsg(error.message||'Не удалось продать отель.')}finally{setBusy(false)}}
 const otherPlayers=players.filter(p=>p.id!==mine?.id&&!p.is_bankrupt&&!p.is_bot);
 const canTradeProperty=(p)=>!p.is_mortgaged&&p.houses===0&&!p.has_hotel&&(!groups[p.board_index]||groups[p.board_index].every(i=>{const x=properties.find(z=>z.board_index===i);return x&&x.houses===0&&!x.has_hotel;}));
 const otherProperties=properties.filter(p=>p.owner_player_id===tradeTarget&&canTradeProperty(p));
 async function sendTrade(e){e.preventDefault();if(!tradeTarget)return;setTradeBusy(true);setMsg('');try{const{error}=await db.rpc('create_mono_trade',{p_room_id:roomInfo.id,p_to_player_id:tradeTarget,p_offer_cash:Number(offerCash)||0,p_request_cash:Number(requestCash)||0,p_offer_properties:offerProperty?[Number(offerProperty)]:[],p_request_properties:requestProperty?[Number(requestProperty)]:[]});if(error)throw error;setMsg('Предложение обмена отправлено.');setTradeOpen(false);setOfferProperty('');setRequestProperty('');setOfferCash('0');setRequestCash('0');}catch(error){setMsg(error.message||'Не удалось отправить обмен.')}finally{setTradeBusy(false)}}
 async function answerTrade(id,accept){setTradeBusy(true);setMsg('');try{const{error}=await db.rpc('respond_mono_trade',{p_trade_id:id,p_accept:accept});if(error)throw error;setMsg(accept?'Обмен выполнен.':'Предложение отклонено.');}catch(error){setMsg(error.message||'Не удалось обработать обмен.')}finally{setTradeBusy(false)}}
 async function cancelTrade(id){setTradeBusy(true);setMsg('');try{const{error}=await db.rpc('cancel_mono_trade',{p_trade_id:id});if(error)throw error;setMsg('Предложение обмена отозвано.');}catch(error){setMsg(error.message||'Не удалось отозвать предложение.')}finally{setTradeBusy(false)}}
 const ownerRailroads=properties.filter(p=>p.owner_player_id===owner?.id&&[5,15,25,35].includes(p.board_index)).length;
 const ownerUtilities=properties.filter(p=>p.owner_player_id===owner?.id&&[12,28].includes(p.board_index)).length;
 const rent=price&&!own?.is_mortgaged ? ((landed===5||landed===15||landed===25||landed===35) ? [0,25,50,100,200][ownerRailroads] : ((landed===12||landed===28) ? (roll?.dice?.reduce((a,b)=>a+b,0)||0)*(ownerUtilities===2?10:4) : streetRent(landed,own?.houses||0,!!own?.has_hotel,groups[landed]?.every(i=>properties.some(p=>p.board_index===i&&p.owner_player_id===owner?.id))))) : 0;
 async function useJailCard(){
  setBusy(true);setMsg('');
  try{const{data,error}=await db.rpc('use_mono_jail_card',{p_room_id:roomInfo.id});if(error)throw error;setMsg(data?.message||'Ты использовал карту и вышел из тюрьмы.');}
  catch(error){setMsg(error.message||'Не удалось использовать карту.');}
  finally{setBusy(false)}
 }
 async function payJailFee(){
  setBusy(true);setMsg('');
  try{const{data,error}=await db.rpc('pay_mono_jail_fee',{p_room_id:roomInfo.id});if(error)throw error;setMsg(data?.message||'Ты вышел из тюрьмы.');}
  catch(error){setMsg(error.message||'Не удалось заплатить за выход из тюрьмы.');}
  finally{setBusy(false)}
 }
 async function startAuction(){
  setBusy(true);setMsg('');
  try{const{data,error}=await db.rpc('start_mono_auction',{p_room_id:roomInfo.id});if(error)throw error;setMsg('Аукцион начался.');}
  catch(error){setMsg(error.message||'Не удалось начать аукцион.');}
  finally{setBusy(false)}
 }
 async function auctionAction(pass){
  setBusy(true);setMsg('');
  try{const{data,error}=await db.rpc('act_mono_auction',{p_room_id:roomInfo.id,p_bid:pass?null:Number(auctionBid),p_pass:pass});if(error)throw error;
   if(data?.finished)setMsg(data.winner_player_id?'Аукцион завершён: собственность продана за '+data.price+' ₽.':'Аукцион завершён без ставок.');
   else setMsg(pass?'Ставка пропущена.':'Ставка принята.');
  }catch(error){setMsg(error.message||'Не удалось сделать ход на аукционе.');}
  finally{setBusy(false)}
 }
 async function action(fn){
  setBusy(true);setMsg('');
  if(fn==='roll_mono_dice'){setRolling(true);await new Promise(resolve=>setTimeout(resolve,850));}
  try{
   const{data,error}=await db.rpc(fn,{p_room_id:roomInfo.id});
   if(error)throw error;
   if(fn==='roll_mono_dice')setMsg(data.message||'Кубики брошены.');
   else if(fn==='buy_mono_property')setMsg('Недвижимость куплена за '+data.price+' ₽.');
   else setMsg(data?.game_finished?'Партия завершена!':data?.extra_roll?'Дубль! Бросай кубики ещё раз.':'Ход передан следующему игроку.');
  }catch(error){setMsg(error.message||'Не удалось выполнить действие.')}
  finally{setBusy(false);setRolling(false)}
 }

 return <main>
  <nav><div className="brand"><span className="brandmark">M</span><span>МОНОПОЛИЯ<small>ИГРА ДЛЯ ДРУЗЕЙ</small></span></div><div className="navright"><span className="online"><i/> ПАРТИЯ ИДЁТ</span></div></nav>
  <section className="game-screen">
   <div className="game-heading"><div className="eyebrow">{game.board_state?.phase==='finished'?'ПАРТИЯ ЗАВЕРШЕНА':'ИГРА НАЧАЛАСЬ · ХОД '+game.turn_number}</div><h1>Монополия<span>.</span></h1><p className="lead">Комната {roomInfo.code} · Бросай кубики и двигайся по полю.</p></div>
   {game.board_state?.phase==='finished'&&<div className="game-finished"><span>ПОБЕДИТЕЛЬ ПАРТИИ</span><b>{winner?.nickname||'Ничья'}</b><small>Империя построена. Партия завершена.</small></div>}
   <div className="turn-strip" aria-label="Очередь игроков">{players.map((p,i)=><div key={p.id} className={"turn-tab "+(p.id===displayActivePlayerId?"turn-tab-active":"")+(p.is_bankrupt?" turn-tab-out":"")}><span className="turn-tab-piece" style={{"--piece-color":p.color}}>{pieceFor(players,p.id)}</span><b>{p.nickname}</b><small>{p.id===displayActivePlayerId?(game.board_state?.phase==="auction"?"Ставит сейчас":roll?.dice?"Кубики: "+roll.dice.join(" + ")+" = "+roll.dice.reduce((x,y)=>x+y,0):"Сейчас ход"):(p.cash+" ₽")}</small></div>)}</div><Suspense fallback={<div className="city-board-loading">Загружаем игровой город…</div>}><CityBoard players={players} properties={properties} selectedSpace={selectedSpace} onSelectSpace={setSelectedSpace} activePlayerId={game.current_player_id} onMovementComplete={()=>setTokenArrived(true)}/></Suspense>
   <div className="game-action-dock">
    <div className="dock-main">
     <div className="dock-caption"><span>УПРАВЛЕНИЕ ХОДОМ</span><small>{game.board_state?.phase==='auction'?(auction?.active_player_id===mine?.id?'Твоя ставка':('Аукцион: '+(current?.nickname||'игрок'))):myTurn?'Твой ход':('Сейчас играет '+(current?.nickname||'соперник'))}</small></div>
     <div className="dock-buttons">
      {myTurn&&game.board_state?.phase==='await_roll'&&<>{mine?.is_in_jail&&mine?.jail_free_cards>0&&<button className="trade-open" disabled={busy} onClick={useJailCard}>ИСПОЛЬЗОВАТЬ КАРТУ ВЫХОДА ({mine.jail_free_cards})</button>}{mine?.is_in_jail&&<button className="primary" disabled={busy||mine.cash<50} onClick={payJailFee}>ЗАПЛАТИТЬ 50 ₽ И ВЫЙТИ</button>}<button className="primary" disabled={busy} onClick={()=>action('roll_mono_dice')}><Dice5 size={18}/>{busy?'БРОСАЕМ…':mine?.is_in_jail?'БРОСИТЬ НА ДУБЛЬ':'БРОСИТЬ КУБИКИ'}</button></>}
      {myTurn&&game.board_state?.phase==='await_action'&&!mine?.is_bankrupt&&buyable.includes(landed)&&tokenArrived&&!own?.owner_player_id&&!roll?.bought&&!roll?.auction_resolved&&roll?.event!=='Тюрьма'&&mine.cash>=price&&<button className="primary buy-button" disabled={busy} onClick={()=>action('buy_mono_property')}>КУПИТЬ ЗА {price} ₽</button>}
      {myTurn&&game.board_state?.phase==='await_action'&&!mine?.is_bankrupt&&buyable.includes(landed)&&tokenArrived&&!own?.owner_player_id&&!roll?.bought&&!roll?.auction_resolved&&roll?.event!=='Тюрьма'&&<button className="trade-open" disabled={busy} onClick={startAuction}>ПРОВЕСТИ АУКЦИОН</button>}
      {myTurn&&game.board_state?.phase==='await_action'&&!needsAuction&&<button className="primary" disabled={busy} onClick={()=>action('end_mono_turn')}>{busy?'ПОДОЖДИ…':'ЗАВЕРШИТЬ ХОД'} <ArrowRight size={18}/></button>}
      {!myTurn&&!(game.board_state?.phase==='auction'&&auction?.active_player_id===mine?.id)&&<span className="dock-wait">Ожидаем завершения хода соперника</span>}
     </div>
    </div>
    {myTurn&&ownedProperties.some(p=>canBuild(p.board_index)||canBuildHotel(p.board_index))&&<div className="dock-builds"><b>СТРОИТЕЛЬСТВО</b>{ownedProperties.filter(p=>canBuild(p.board_index)||canBuildHotel(p.board_index)).map(p=><div className="dock-build-row" key={p.board_index}><span>{spaces[p.board_index]}</span>{canBuild(p.board_index)&&<button disabled={busy} onClick={()=>buildHouse(p.board_index)}>＋ Дом · {houseCosts[p.board_index]} ₽</button>}{canBuildHotel(p.board_index)&&<button disabled={busy} onClick={()=>buildHotel(p.board_index)}>★ Отель · {houseCosts[p.board_index]} ₽</button>}</div>)}</div>}
   </div>
   {game.board_state?.phase==='auction'&&auction&&<div className="auction-panel">
    <div className="auction-head"><div><small>АУКЦИОН · {spaces[auction.board_index]}</small><b>{auction.current_bid?('Текущая ставка: '+auction.current_bid+' ₽'):'Минимальная ставка: 1 ₽'}</b></div><span>Ход: {players.find(p=>p.id===auction.active_player_id)?.nickname||'игрок'}</span></div>
    {auction.highest_bidder_id&&<p>Лидер: {players.find(p=>p.id===auction.highest_bidder_id)?.nickname||'игрок'}</p>}
    {players.find(p=>p.user_id===myUserId)?.id===auction.active_player_id?<div className="auction-controls"><input type="number" min={auction.current_bid+1} step="1" max={mine?.cash||0} value={auctionBid} onChange={e=>setAuctionBid(e.target.value)}/><button className="primary" disabled={busy||Number(auctionBid)<auction.current_bid+1||Number(auctionBid)>(mine?.cash||0)} onClick={()=>auctionAction(false)}>СДЕЛАТЬ СТАВКУ</button><button className="trade-open" disabled={busy} onClick={()=>auctionAction(true)}>ПАС</button></div>:<small>Ожидаем ставку участника аукциона.</small>}
   </div>}
   {selectedSpace!==null&&<div className="space-inspector"><div className="inspector-strip" style={{background:colors[selectedSpace]||'#d9bd85'}}/><div className="inspector-copy"><small>КЛЕТКА {selectedSpace+1} · {types[selectedSpace]||'НЕДВИЖИМОСТЬ'}</small><b>{spaces[selectedSpace]}</b><span>{prices[selectedSpace]?('Стоимость: '+prices[selectedSpace]+' ₽ · '+(properties.find(p=>p.board_index===selectedSpace)?.owner_player_id?'Участок уже принадлежит игроку':'Можно приобрести')):'Особая клетка игрового поля'}</span></div><button type="button" onClick={()=>setSelectedSpace(null)} aria-label="Закрыть">×</button></div>}
   {!mine?.is_bankrupt&&game.board_state?.phase!=='finished'&&otherPlayers.length>0&&<div className="trade-toolbar"><button className="trade-open" onClick={()=>setTradeOpen(v=>!v)}>⇄ ПРЕДЛОЖИТЬ ОБМЕН</button><span>Меняйся улицами и деньгами с другими игроками</span></div>}
   {!mine?.is_bankrupt&&trades.some(t=>t.status==='pending'&&(t.to_player_id===mine?.id||t.from_player_id===mine?.id))&&<div className="trade-inbox"><b>ПРЕДЛОЖЕНИЯ ОБМЕНА</b>{trades.filter(t=>t.status==='pending'&&(t.to_player_id===mine?.id||t.from_player_id===mine?.id)).map(t=><div className="trade-item" key={t.id}><span>{players.find(p=>p.id===(t.from_player_id===mine?.id?t.to_player_id:t.from_player_id))?.nickname||'Игрок'}: {t.from_player_id===mine?.id?'твоё предложение':'предлагает тебе'}</span><small>{t.offer_cash} ₽ + {t.offer_properties.map(i=>spaces[i]).join(', ')||'без участков'} ⇄ {t.request_cash} ₽ + {t.request_properties.map(i=>spaces[i]).join(', ')||'без участков'}</small>{t.to_player_id===mine?.id&&<div><button disabled={tradeBusy} onClick={()=>answerTrade(t.id,true)}>Принять</button><button disabled={tradeBusy} onClick={()=>answerTrade(t.id,false)}>Отклонить</button></div>}{t.from_player_id===mine?.id&&<div><button disabled={tradeBusy} onClick={()=>cancelTrade(t.id)}>Отозвать предложение</button></div>}</div>)}</div>}
   {tradeOpen&&!mine?.is_bankrupt&&game.board_state?.phase!=='finished'&&<div className="trade-overlay"><form className="trade-modal" onSubmit={sendTrade}><div className="trade-modal-head"><div><small>СДЕЛКА МЕЖДУ ИГРОКАМИ</small><h2>Предложить обмен</h2></div><button type="button" onClick={()=>setTradeOpen(false)}>×</button></div><label>КОМУ ПРЕДЛОЖИТЬ</label><select required value={tradeTarget} onChange={e=>{setTradeTarget(e.target.value);setRequestProperty('')}}><option value="">Выбери игрока</option>{otherPlayers.map(p=><option key={p.id} value={p.id}>{p.nickname}</option>)}</select><label>ТВОЙ УЧАСТОК</label><select value={offerProperty} onChange={e=>setOfferProperty(e.target.value)}><option value="">Не предлагать участок</option>{ownedProperties.filter(canTradeProperty).map(p=><option key={p.board_index} value={p.board_index}>{spaces[p.board_index]}</option>)}</select><label>УЧАСТОК СОПЕРНИКА</label><select value={requestProperty} onChange={e=>setRequestProperty(e.target.value)}><option value="">Не запрашивать участок</option>{otherProperties.map(p=><option key={p.board_index} value={p.board_index}>{spaces[p.board_index]}</option>)}</select><div className="trade-cash-fields"><div><label>ТВОЯ ДОПЛАТА · ₽</label><input type="number" min="0" max={mine?.cash||0} value={offerCash} onChange={e=>setOfferCash(e.target.value)}/></div><div><label>ДОПЛАТА СОПЕРНИКА · ₽</label><input type="number" min="0" value={requestCash} onChange={e=>setRequestCash(e.target.value)}/></div></div><button className="primary" disabled={tradeBusy||!tradeTarget||(!offerProperty&&!requestProperty&&Number(offerCash)===0&&Number(requestCash)===0)}>{tradeBusy?'ОТПРАВКА…':'ОТПРАВИТЬ ПРЕДЛОЖЕНИЕ'}</button></form></div>}
   <section className="game-status-panel">
    <div className="status-heading"><span className="status-dot"/><div><b>ХРОНИКА ПАРТИИ</b><small>Последние события и действия игроков</small></div><span className="status-turn">ХОД {game.turn_number}</span></div>
    <div className="status-event"><span className="event-symbol">{current?.is_in_jail?'🚔':roll?.dice?'🎲':'🏙️'}</span><div><b>{current?.is_in_jail?(current.nickname+' находится в тюрьме'):msg|| (myTurn?'Твой ход — пора принимать решение':('Ход игрока '+(current?.nickname||'')))}</b><small>{current?.is_in_jail?'Можно заплатить 50 ₽ и выйти сразу или попытаться выбросить дубль.':roll?.dice?('Последний бросок: '+roll.dice.join(' + ')+' = '+roll.dice.reduce((a,b)=>a+b,0)):'Следи за ходом соперников и состоянием своей недвижимости.'}</small></div></div>
   </section>
   <div className="game-lower">
    <div className="holdings holdings-compact"><div className="holdings-title">МОЯ НЕДВИЖИМОСТЬ <span>{ownedProperties.length}</span></div>{ownedProperties.length===0?<p>Пока нет купленных участков.</p>:ownedProperties.map(p=><div className="holding-row" key={p.board_index}><i style={{background:colors[p.board_index]}}/><div><b>{spaces[p.board_index]}</b><small>{p.is_mortgaged?'Заложен':p.houses?('Домов: '+p.houses+'/4'):p.has_hotel?'Отель':'Без построек'}</small></div>{canBuild(p.board_index)&&<button disabled={busy} onClick={()=>buildHouse(p.board_index)}>+ Дом · {houseCosts[p.board_index]} ₽</button>}{canBuildHotel(p.board_index)&&<button disabled={busy} onClick={()=>buildHotel(p.board_index)}>★ Отель · {houseCosts[p.board_index]} ₽</button>}{p.has_hotel&&<button disabled={busy||!myTurn||mine?.is_bankrupt} onClick={()=>sellHotel(p.board_index)}>Продать отель +{Math.floor(houseCosts[p.board_index]/2)} ₽</button>}{p.houses>0&&!p.has_hotel&&myTurn&&!mine?.is_bankrupt&&<button disabled={busy} onClick={()=>sellHouse(p.board_index)}>Продать дом +{Math.floor(houseCosts[p.board_index]/2)} ₽</button>}{p.is_mortgaged?<button disabled={busy||!myTurn||mine.cash<Math.ceil(prices[p.board_index]*.55)} onClick={()=>redeem(p.board_index)}>Выкупить · {Math.ceil(prices[p.board_index]*.55)} ₽</button>:canMortgage(p)&&<button disabled={busy} onClick={()=>mortgage(p.board_index)}>Заложить +{Math.floor(prices[p.board_index]*.5)} ₽</button>}</div>)}</div>
    <div className="turn-card">
     <div className="turn-label">{game.board_state?.phase==='finished'?'ПАРТИЯ ЗАВЕРШЕНА':myTurn?'ТВОЙ ХОД':'ХОД ИГРОКА: '+(current?.nickname||'—')}</div>
     <h2>{game.board_state?.phase==='finished'?'Победитель: '+(winner?.nickname||'—'):mine?.is_bankrupt?'Ты выбыл из партии':myTurn?'Твой следующий шаг':'Ожидаем соперника'}</h2>
     <p>{game.board_state?.phase==='finished'?'Игра завершена.':mine?.is_bankrupt?'Ты обанкротился. Заверши текущий ход.':myTurn?(game.board_state?.phase==='await_roll'?'Нажми кнопку и брось два кубика.':'Ты переместился. Передай ход следующему игроку.'):'Когда соперник завершит ход, управление перейдёт к тебе.'}</p>
     
     {roll&&landed!==undefined&&<div className="landing-card"><div className="landing-color" style={{background:colors[landed]||'#d9bd85'}}/><div className="landing-content"><span>{types[landed]||'Улица'}</span><b>{spaces[landed]}</b>{price?(<small>Стоимость: {price} ₽ · {owner?('Владелец: '+owner.nickname):'Свободна для покупки'}</small>):<small>{roll?.message|| (landed===0?'При прохождении старта начисляется 200 ₽.':'Специальная клетка')}</small>}{owner&&owner.id!==mine?.id&&<small className="rent-note">{own?.is_mortgaged?'Участок заложен — аренда не взимается':'Аренда по текущим правилам: '+rent+' ₽'}</small>}</div></div>}
     
     {msg&&<div className="message">{msg}</div>}
    </div>
   </div>
   <button className="leave-button" onClick={onLeave}><LogOut size={16}/> Покинуть комнату</button>
  </section>
  <footer>МОНОПОЛИЯ · ИГРОВОЙ ВЕЧЕР · ДО 8 ИГРОКОВ</footer>
 </main>
}
