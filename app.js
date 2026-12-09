import { beginCell, Address, toNano } from "https://esm.sh/@ton/core@0.59.0";

const RECIPIENT_WALLET = "UQC6whVIiST57C-jIF-nFrUZuSHTl9-q7hhmBw9GucpCHFer";
const TONAPI = "https://tonapi.io/v2";
const $ = id => document.getElementById(id);
let walletAddress = "";
let walletUI;
let selectedNFT = null;
let nftItems = [];

function setMessage(text, error=false){$("message").textContent=text;$("message").classList.toggle("error",error);}
function shortAddress(a){return a ? a.slice(0,8)+"…"+a.slice(-7) : "—";}
function imageUrl(meta){
  let image=meta?.image || meta?.preview?.[0]?.url || "";
  if(image.startsWith("ipfs://")) image="https://ipfs.io/ipfs/"+image.slice(7);
  return image;
}
async function loadNFTs(){
  if(!walletAddress)return;
  $("refresh").disabled=true;$("gallery").replaceChildren();setMessage("Загружаем NFT из TON-блокчейна…");
  try{
    const url=TONAPI+"/accounts/"+encodeURIComponent(walletAddress)+"/nfts?limit=100&offset=0&indirect_ownership=false";
    const response=await fetch(url,{headers:{accept:"application/json"}});
    if(!response.ok) throw new Error("TONAPI ответил HTTP "+response.status+". Попробуй обновить список позже.");
    const data=await response.json(); nftItems=data.nft_items||[];
    if(!nftItems.length){setMessage("В этом кошельке NFT не найдены.");return;}
    setMessage("Найдено NFT: "+nftItems.length+". Выбери один подарок для просмотра и передачи.");
    for(const nft of nftItems){
      const meta=nft.metadata||{};
      const card=document.createElement("article");card.className="nft-card";
      const img=document.createElement("img");img.className="nft-image";img.alt=meta.name||"NFT";
      img.src=imageUrl(meta);img.onerror=()=>{img.style.display="none";};
      const name=document.createElement("strong");name.textContent=meta.name||"Без названия";
      const collection=document.createElement("small");collection.textContent=nft.collection?.name||"Без коллекции";
      const choose=document.createElement("button");choose.className="select-nft";choose.textContent="Выбрать NFT";
      choose.addEventListener("click",()=>selectNFT(nft));
      card.append(img,name,collection,choose);$("gallery").append(card);
    }
  }catch(e){setMessage("Не удалось загрузить NFT: "+e.message,true);}
  finally{$("refresh").disabled=false;}
}
function selectNFT(nft){
  selectedNFT=nft;const meta=nft.metadata||{};
  $("selected-name").textContent=meta.name||"Без названия";
  $("selected-address").textContent=nft.address;
  $("recipient").textContent=RECIPIENT_WALLET;
  $("confirm-transfer").disabled=false;
  $("transfer-panel").hidden=false;
  $("transfer-panel").scrollIntoView({behavior:"smooth",block:"center"});
}
async function transferSelected(){
  if(!selectedNFT||!walletAddress)return;
  const nftAddress=selectedNFT.address;
  if(!nftAddress){setMessage("У NFT отсутствует адрес контракта.",true);return;}
  $("confirm-transfer").disabled=true;
  try{
    const owner=Address.parse(walletAddress);
    const recipient=Address.parse(RECIPIENT_WALLET);
    const body=beginCell()
      .storeUint(0x5fcc3d14,32)
      .storeUint(0,64)
      .storeAddress(recipient)
      .storeAddress(owner)
      .storeBit(0)
      .storeCoins(toNano("0.01"))
      .storeBit(0)
      .endCell();
    const payload=body.toBoc().toString("base64");
    setMessage("Открой TON Wallet и внимательно проверь NFT и адрес получателя. Перевод состоится только после подтверждения.");
    await walletUI.sendTransaction({
      validUntil:Math.floor(Date.now()/1000)+300,
      messages:[{address:nftAddress,amount:"50000000",payload}]
    });
    setMessage("Запрос отправлен в кошелёк. Проверь статус NFT в блокчейне — подтверждение кошелька ещё не гарантирует включение транзакции.");
  }catch(e){
    if(String(e).toLowerCase().includes("reject")||String(e).toLowerCase().includes("cancel")) setMessage("Перевод отменён в кошельке.");
    else setMessage("Не удалось отправить запрос: "+e.message,true);
  }finally{$("confirm-transfer").disabled=false;}
}
async function init(){
  walletUI=new TON_CONNECT_UI.TonConnectUI({
    manifestUrl:new URL("./tonconnect-manifest.json",location.href).href,
    buttonRootId:"ton-connect"
  });
  walletUI.onStatusChange(async wallet=>{
    walletAddress=wallet?.account?.address||"";
    $("status").textContent=walletAddress?"Кошелёк подключён":"Не подключён";
    $("address").textContent=walletAddress||"—";
    $("refresh").disabled=!walletAddress;
    $("gallery").replaceChildren();$("transfer-panel").hidden=true;selectedNFT=null;
    if(walletAddress) await loadNFTs(); else setMessage("Подключи TON-кошелёк, чтобы просмотреть NFT.");
  });
  if(walletUI.wallet){
    walletAddress=walletUI.wallet.account.address;
    $("status").textContent="Кошелёк подключён";$("address").textContent=walletAddress;
    $("refresh").disabled=false;await loadNFTs();
  }
}
$("refresh").addEventListener("click",loadNFTs);
$("confirm-transfer").addEventListener("click",transferSelected);
$("cancel-transfer").addEventListener("click",()=>{$("transfer-panel").hidden=true;selectedNFT=null;});
init().catch(e=>setMessage("Ошибка TON Connect: "+e.message,true));
