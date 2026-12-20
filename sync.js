/* 올핏 판서 - 기기 간 동기화 (즐겨찾기·책장 칸·노트 제목). Firebase allfit-notice, 문서 boardsync/{email} */
(function(){
const KEYS=['allfit-favs','allfit-folders','allfit-notes'];
const AT='allfit-sync-at';
const CFG={apiKey:"AIzaSyA_gxq0MDcHsxs_q4mAw_JvkTKNAW4GO7g",authDomain:"allfit-notice.firebaseapp.com",projectId:"allfit-notice",appId:"1:1069700978936:web:06a075b82d6527db84430d"};
const V='10.12.2',B='https://www.gstatic.com/firebasejs/'+V+'/';
const S={user:null,ready:false,applying:false,timer:null,onPull:null,onState:null,unsub:null};
window.SYNC=S;
const rawSet=Storage.prototype.setItem;
Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===localStorage&&KEYS.includes(k)&&!S.applying){rawSet.call(localStorage,AT,String(Date.now()));schedule()}};
function load(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function state(msg){S.msg=msg;S.onState&&S.onState(msg)}
function localAt(){return +(localStorage.getItem(AT)||0)}
function pack(){const d={};KEYS.forEach(k=>{const v=localStorage.getItem(k);if(v!=null)d[k]=v});return d}
function ref(){return firebase.firestore().collection('boardsync').doc(S.user.email.toLowerCase())}
function schedule(){if(!S.user)return;clearTimeout(S.timer);S.timer=setTimeout(push,1500)}
function push(){if(!S.user)return;const at=localAt()||Date.now();ref().set({data:pack(),at,dev:navigator.userAgent.slice(0,80)}).then(()=>state('동기화됨')).catch(e=>state('동기화 실패: '+(e.code||e.message)))}
function apply(doc){const r=doc.data();if(!r||!r.data)return false;if(+r.at<=localAt())return false;S.applying=true;try{KEYS.forEach(k=>{if(k in r.data)rawSet.call(localStorage,k,r.data[k])});rawSet.call(localStorage,AT,String(r.at))}finally{S.applying=false}S.onPull&&S.onPull();return true}
S.signIn=function(){const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return firebase.auth().signInWithPopup(p).catch(e=>{if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')return firebase.auth().signInWithRedirect(p);alert('로그인하지 못했어요: '+(e.code||e.message))})};
S.signOut=function(){return firebase.auth().signOut()};
S.init=function(opt){S.onPull=opt&&opt.onPull;S.onState=opt&&opt.onState;
 Promise.all([load(B+'firebase-app-compat.js')]).then(()=>Promise.all([load(B+'firebase-auth-compat.js'),load(B+'firebase-firestore-compat.js')])).then(()=>{
  if(!firebase.apps.length)firebase.initializeApp(CFG);
  firebase.auth().getRedirectResult().catch(()=>{});
  firebase.auth().onAuthStateChanged(u=>{S.user=u;S.unsub&&S.unsub();S.unsub=null;
   if(!u){state('로그인 안 됨');return}
   state('불러오는 중');
   ref().get().then(doc=>{if(doc.exists&&apply(doc)){state('동기화됨')}else push();
    S.unsub=ref().onSnapshot(d=>{if(d.exists&&!d.metadata.hasPendingWrites&&apply(d))state('동기화됨')},e=>state('동기화 실패: '+(e.code||e.message)))
   }).catch(e=>state(e.code==='permission-denied'?'이 계정은 동기화가 허용되지 않았어요':'동기화 실패: '+(e.code||e.message)))
  });
 }).catch(()=>state('인터넷 연결이 없어 동기화를 못 했어요'));
};
})();
