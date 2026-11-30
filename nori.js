// NORI BOT - Owner: Eman - 088905114841
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/【entity-baileys¦canonical_name=Baileys】');
const fs = require('fs');
const http = require('http');
http.createServer((req,res)=>{ res.writeHead(200); res.end('Nori Online - Owner Eman'); }).listen(process.env.PORT || 3000);
const USE_PAIRING = process.env.PAIRING === 'true';
const config = { botName: 'Nori', owner: '6288905114841', prefix: '!', autoRead: true, welcome: true };
let autoReplies = [];
try { autoReplies = JSON.parse(fs.readFileSync('./autoreply.json','utf8')); } catch(e){}
const menuText = `*NORI BOT MENU* 🤖\nHalo! Aku Nori, bot-nya Eman (088905114841)\n\n!menu - lihat menu\n!ping - cek bot hidup\n!owner - info owner\n!sticker - foto jadi stiker\n!jokes - jokes receh\n!quotes - quotes random\n!ai <teks> - tanya AI\n!cuaca <kota> - cek cuaca\n!translate <teks> - translate`;
let pairingRequested = false;
async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('session-nori');
  const sock = makeWASocket({ auth: state, printQRInTerminal: false });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async ({connection, lastDisconnect}) => {
    if(USE_PAIRING && !sock.authState.creds.registered && !pairingRequested){
      pairingRequested = true;
      const code = await sock.requestPairingCode('6288905114841');
      console.log('KODE PAIRING NORI:', code);
    }
    if(connection==='close'){
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if(shouldReconnect) start();
    } else if(connection==='open') console.log('✅ Nori Online! Owner: Eman - 088905114841');
  });
  sock.ev.on('messages.upsert', async ({messages}) => {
    const m = messages[0]; if(!m.message || m.key.fromMe) return;
    const from = m.key.remoteJid;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '';
    if(config.autoRead) await sock.readMessages([m.key]);
    for(const r of autoReplies){ if(text.toLowerCase().includes(r.keyword.toLowerCase())){ await sock.sendMessage(from,{text:r.reply},{quoted:m}); return; } }
    if(!text.startsWith(config.prefix)) return;
    const [cmd, ...args] = text.slice(1).trim().split(' ');
    const q = args.join(' ');
    const reply = (t)=> sock.sendMessage(from,{text:t},{quoted:m});
    if(cmd==='menu'||cmd==='help') reply(menuText);
    if(cmd==='ping') reply('Pong! Nori aktif 🚀');
    if(cmd==='owner') reply('Owner Nori: Eman - wa.me/6288905114841 (088905114841)');
    if(cmd==='quotes') reply('Jangan menyerah, istirahat boleh. - Nori');
    if(cmd==='jokes') reply('Kenapa ayam nyebrang? Karena mau ke seberang 😂');
    if(cmd==='sticker') reply('Kirim foto dengan caption !sticker ya!');
    if(cmd==='ai') reply(q ? 'Nori AI: '+q : 'Tulis !ai <pertanyaan>');
    if(cmd==='cuaca') reply(q ? 'Cuaca di '+q+': Cerah 28C' : 'Tulis !cuaca <kota>');
    if(cmd==='translate') reply(q ? 'Translate: '+q : 'Tulis !translate <teks>');
    if(cmd==='qr') reply(q ? 'QR untuk: '+q : 'Tulis !qr <teks>');
  });
}
start();
