let tournamentPlayers = [];
let tournamentRounds = [];
let tournamentFinished = false; 
let winnerSelected = false;     

// Variables Chrono
let baseSeconds = 600; // 10 minutes par défaut
let timeJ1 = 600; 
let timeJ2 = 600; 
let activePlayer = 0; 
let timerInterval = null;
let isPaused = true;

function goTo(id){
  // Si on quitte la page du chrono, on réinitialise tout
  if (document.getElementById('pageChronoSelection').classList.contains('active')) {
      resetChessTimers();
  }

  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

/**************************
 * DOUBLE CHRONO ÉCHECS
 **************************/
function setBaseTime(mins) {
    baseSeconds = mins * 60;
    
    // UI : highlight bouton sélectionné
    document.querySelectorAll('.btn-time').forEach(b => b.classList.remove('active-time-btn'));
    event.target.classList.add('active-time-btn');
    
    resetChessTimers();
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateTimerDisplays() {
  document.getElementById("display-j1").textContent = formatTime(timeJ1);
  document.getElementById("display-j2").textContent = formatTime(timeJ2);
}

function switchTimer(nextPlayer) {
  if (isPaused && activePlayer !== 0) return; // Empêche de switch si en pause (sauf au démarrage)
  
  isPaused = false;
  document.getElementById("btn-pause").textContent = "Pause";
  activePlayer = nextPlayer;
  
  // Visuel
  document.getElementById("card-j1").classList.toggle("active-timer", activePlayer === 1);
  document.getElementById("card-j2").classList.toggle("active-timer", activePlayer === 2);

  if (!timerInterval) {
    timerInterval = setInterval(() => {
      if (!isPaused) {
        if (activePlayer === 1) {
          if (timeJ1 > 0) timeJ1--;
          else endGame("Joueur 2");
        } else if (activePlayer === 2) {
          if (timeJ2 > 0) timeJ2--;
          else endGame("Joueur 1");
        }
        updateTimerDisplays();
      }
    }, 1000);
  }
}

function endGame(winner) {
    clearInterval(timerInterval);
    timerInterval = null;
    alert("Temps écoulé ! " + winner + " gagne.");
    resetChessTimers();
}

function togglePauseTimer() {
  if (activePlayer === 0) {
      switchTimer(1); // Démarre J1 par défaut au premier clic
      return;
  }
  
  isPaused = !isPaused;
  const btn = document.getElementById("btn-pause");
  if (isPaused) {
    btn.textContent = "Reprendre";
    document.getElementById("card-j1").classList.remove("active-timer");
    document.getElementById("card-j2").classList.remove("active-timer");
  } else {
    btn.textContent = "Pause";
    switchTimer(activePlayer);
  }
}

function resetChessTimers() {
  clearInterval(timerInterval);
  timerInterval = null;
  timeJ1 = baseSeconds;
  timeJ2 = baseSeconds;
  activePlayer = 0;
  isPaused = true;
  document.getElementById("btn-pause").textContent = "Démarrer";
  document.getElementById("card-j1").classList.remove("active-timer");
  document.getElementById("card-j2").classList.remove("active-timer");
  updateTimerDisplays();
}

/**************************
 * AUTRES (PDF / TOURNOI)
 **************************/
function openPDF(){ window.open("regles.pdf","_blank"); }

function startTournament(){
  let num = parseInt(prompt("Nombre de joueurs (3 à 8) ?"));
  if(isNaN(num) || num < 3 || num > 8) return alert("Nombre invalide");
  tournamentPlayers = [];
  for(let i=0;i<num;i++) tournamentPlayers.push(prompt("Nom joueur "+(i+1)));
  tournamentPlayers.sort(() => Math.random() - 0.5);
  if(tournamentPlayers.length % 2 === 1) tournamentPlayers.unshift(tournamentPlayers.pop());
  generateBracket(tournamentPlayers);
}

function generateBracket(players){
  goTo("tournament");
  tournamentRounds = [];
  let firstRound = [];
  for(let i=0;i<players.length;i+=2) firstRound.push([players[i], players[i+1] || ""]);
  tournamentRounds.push(firstRound);
  let matches = firstRound.length;
  while(matches > 1){
    matches = Math.ceil(matches / 2);
    let round = [];
    for(let i=0;i<matches;i++) round.push(["",""]);
    tournamentRounds.push(round);
  }
  renderBracket();
}

function renderBracket(){
  const container = document.getElementById("tournamentBracket");
  container.innerHTML = "";
  tournamentRounds.forEach((round,rIdx)=>{
    const roundDiv = document.createElement("div");
    roundDiv.className = "round";
    round.forEach((match,mIdx)=>{
      const matchDiv = document.createElement("div");
      matchDiv.className = "match";
      match.forEach((team,tIdx)=>{
        const teamDiv = document.createElement("div");
        teamDiv.className = "team";
        teamDiv.textContent = team || "—";
        teamDiv.onclick = () => selectWinner(rIdx, mIdx, tIdx);
        matchDiv.appendChild(teamDiv);
      });
      roundDiv.appendChild(matchDiv);
    });
    container.appendChild(roundDiv);
  });
}

function selectWinner(rIdx, mIdx, tIdx){
  const winner = tournamentRounds[rIdx][mIdx][tIdx];
  if(!winner || rIdx + 1 >= tournamentRounds.length) {
      if(winner) alert("Vainqueur du tournoi : " + winner);
      return;
  }
  tournamentRounds[rIdx+1][Math.floor(mIdx/2)][mIdx%2] = winner;
  renderBracket();
}