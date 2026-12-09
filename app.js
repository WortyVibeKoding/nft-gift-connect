// NFT inventory API will be enabled after the backend is deployed.
const API_BASE = "https://YOUR_API_HOST";
const $ = id => document.getElementById(id);
let walletAddress = "";
async function loadNFTs(){
 if(!walletAddress)return;
 if(API_BASE.includes("YOUR_API_HOST")){$("message").textContent="TON-кошелёк подключён. Для загрузки NFT ещё нужно развернуть API и указать его HTTPS-адрес в app.js.";return;}
 $("refresh").disabled=true;$("gallery").replaceChildren();$("message").textContent="Загружаем NFT…";
 try{
  const r=await fetch(API_BASE+"/api/nfts?address="+encodeURIComponent(walletAddress));
  if(!r.ok)throw Error("HTTP "+r.status);
  const d=await r.json();if(!d.nfts.length){$("message").textContent="NFT не найдены.";return;}
  $("message").textContent="Найдено NFT: "+d.count;
  for(const n of d.nfts){const c=document.createElement("article");c.className="card";if(n.image){const im=document.createElement("img");im.src=n.image;im.alt=n.name;im.onerror=()=>im.remove();c.append(im);}const t=document.createElement("strong");t.textContent=n.name;const col=document.createElement("small");col.textContent=n.collection;c.append(t,col);if(n.description){const p=document.createElement("p");p.className="desc";p.textContent=n.description.slice(0,200);c.append(p);} $("gallery").append(c);}
 }catch(e){$("message").textContent="Ошибка загрузки NFT: "+e.message;}
 finally{$("refresh").disabled=false;}
}
async function init(){
 const ui=new TON_CONNECT_UI.TonConnectUI({manifestUrl:new URL("./tonconnect-manifest.json",location.href).href,buttonRootId:"ton-connect"});
 ui.onStatusChange(async w=>{walletAddress=w?.account?.address||"";$("status").textContent=walletAddress?"Подключён":"Не подключён";$("address").textContent=walletAddress?walletAddress:"—";$("refresh").disabled=!walletAddress;$("gallery").replaceChildren();if(walletAddress)await loadNFTs();else $("message").textContent="Подключи TON-кошелёк, чтобы просмотреть NFT.";});
 if(ui.wallet){walletAddress=ui.wallet.account.address;$("status").textContent="Подключён";$("address").textContent=walletAddress;$("refresh").disabled=false;await loadNFTs();}
}
$("refresh").addEventListener("click",loadNFTs);init().catch(e=>$("message").textContent="Ошибка TON Connect: "+e.message);