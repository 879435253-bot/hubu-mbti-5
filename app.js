// Home romantic line rotator
const PHRASES = [
  "今晚的月色，刚好替我说喜欢。",
  "风有约，花不误，我们如期相遇。",
  "宇宙浪漫不止银河，还有你的名字。",
  "把小小心事，投递进你的眼睛里。",
  "所有的温柔，恰好都朝你奔去。",
  "人海拥挤，幸好我们彼此看得见。",
  "此刻不谈未来，只把手给我。",
  "慢慢喜欢你，也慢慢更确定你。",
  "玫瑰不必开口，香气替它告白。",
  "和你走夜路，路灯都会亮得更久。",
];
let phraseIdx = 0;
function rotatePhrase(){ const el = document.getElementById('romanceLine'); if(!el) return; el.textContent = PHRASES[phraseIdx++ % PHRASES.length]; }
document.addEventListener('DOMContentLoaded', ()=>{ rotatePhrase(); setInterval(rotatePhrase, 5500); });

// Quiz controls
const form = document.getElementById('infoForm');
const quiz = document.getElementById('quiz');
const quizClose = document.getElementById('quizClose');
const quizBody = document.getElementById('quizBody');
const prog = document.getElementById('prog');
const progText = document.getElementById('progText');
const prevQ = document.getElementById('prevQ');
const nextQ = document.getElementById('nextQ');
const submitQ = document.getElementById('submitQ');
const posterSection = document.getElementById('posterSection');
const downloadPoster = document.getElementById('downloadPoster');
const backHome = document.getElementById('backHome');

let current = 0;
const answers = new Array(MBTI.MBTI_QUESTIONS.length).fill(3);
let lastResult = null;

form.addEventListener('submit', e=>{
  e.preventDefault();
  current = 0; openQuiz();
});

function openQuiz(){
  quiz.classList.remove('hidden');
  renderStep();
  updateProgress();
  prevQ.disabled = current === 0;
}
quizClose.addEventListener('click', ()=> quiz.classList.add('hidden'));

function renderStep(){
  const q = MBTI.MBTI_QUESTIONS[current];
  quizBody.innerHTML = `
    <div class="q">
      <h3>${current+1}. ${q.t}</h3>
      <div class="option">
        <label class="opt"><input type="radio" name="ans" value="1"/> 更偏向 A：${q.a}</label>
        <label class="opt"><input type="radio" name="ans" value="5"/> 更偏向 B：${q.b}</label>
      </div>
      <div class="q slider">
        <input type="range" min="1" max="5" step="1" value="${answers[current]||3}" id="range" />
        <div class="tip">向左靠近 A · 向右靠近 B</div>
      </div>
    </div>`;
  const slider = quizBody.querySelector('#range');
  const radios = quizBody.querySelectorAll('input[name="ans"]');
  const setVal = v => answers[current] = Number(v);
  slider.addEventListener('input', ()=> setVal(slider.value));
  radios.forEach(r=> r.addEventListener('change', ()=> setVal(r.value)));
  quizBody.scrollTo({top:0, behavior:'instant'});
}

function updateProgress(){
  const pct = Math.round(((current) / MBTI.MBTI_QUESTIONS.length) * 100);
  prog.style.width = pct + '%';  progText.textContent = `${current}/${MBTI.MBTI_QUESTIONS.length}`;
  prevQ.disabled = current === 0;
  nextQ.classList.toggle('hidden', current >= MBTI.MBTI_QUESTIONS.length-1);
  submitQ.classList.toggle('hidden', !(current >= MBTI.MBTI_QUESTIONS.length-1));
}
nextQ.addEventListener('click', ()=>{ if(current < MBTI.MBTI_QUESTIONS.length-1){ current++; renderStep(); updateProgress(); }});
prevQ.addEventListener('click', ()=>{ if(current>0){ current--; renderStep(); updateProgress(); }});

submitQ.addEventListener('click', async ()=>{
  const {type} = MBTI.computeMBTI(answers);
  const name = document.getElementById('name').value.trim();
  const college = document.getElementById('college').value.trim();
  const studentId = document.getElementById('studentId').value.trim();
  const gender = document.querySelector('input[name="gender"]:checked')?.value;
  const rec = {name, college, studentId, gender, mbti:type, ts: Date.now()};

  const list = JSON.parse(localStorage.getItem('hubu_mbti_records')||'[]').filter(x=>x.studentId!==studentId);
  list.push(rec);
  localStorage.setItem('hubu_mbti_records', JSON.stringify(list));

  lastResult = rec;
  try{ confetti(); }catch(e){}
  quiz.classList.add('hidden');
  posterSection.classList.remove('hidden');
  await document.fonts.ready; // ensure artistic fonts loaded
  const traits = Poster.traitsFromMBTI(type);
  const phrase = Poster.ROMANTIC_LINES[Math.floor(Math.random()*Poster.ROMANTIC_LINES.length)];
  const url = Poster.drawPoster({name: rec.name, college: rec.college, mbti: rec.mbti, traits, phrase});
  downloadPoster.href = url;
});

backHome.addEventListener('click', ()=>{
  posterSection.classList.add('hidden');
  window.scrollTo({top:0, behavior:'smooth'});
});
