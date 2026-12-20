/////////////////////////////////////////////
// Other functions
//

//Variables
var isPlayer = false;
var playerIs;
var canCrit = true;

function createGame() {
	sessionStorage.setItem('selected_characters', JSON.stringify(selected_characters));
	location.href = "./02_2nd_Edition_Tracker.html";
}

function getRandomIntInclusive(min, max) {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomIntExclusive(min, max) {
	return Math.floor(Math.random() * (max - min)) + min;
}

function removeElement(ID) {
	const element = document.getElementById(ID.id);
}


function removeStandee(element) {
	//Get Id
	var Id = element.id;

	//Remove from score_array
	if (score_array.length !== 0) {
		//If deletion target is current highlight do nextAction
		if (highlightedTarget && highlightedTarget.id == Id) {
			action_array.length = 0;
			nextAction();
		}
		//Else just remove deletion target
		else {
			score_array = score_array.filter(user => user[0] !== Id);
		}
	}

	//Remove from all_people
	if (all_people.length !== 0) {
		all_people = all_people.filter(user => user.name !== Id);
	}

	//Remove from enemy_standees
	enemy_standees = enemy_standees.filter(user => user.name !== Id);

	//Remove
	element.parentElement.remove();
}



function removeSummon(element) {
	//Get Id
	var Id = element.id;

	//Remove from all_people
	if (all_people.length !== 0) {
		all_people = all_people.filter(user => user.name !== Id);
	}

	//Remove from selected)summons
	if (selected_summons.length !== 0) {
		selected_summons = selected_summons.filter(user => user.name !== Id);
	}

	//Remove
	element.parentElement.remove();
}



function removeCard(element) {
	//Get Id
	var Id = element.id;

	//Remove any corresponding Standees
	var peeps = all_people;
	var name = Id.replace("_Stat","");
	for (let i = peeps.length - 1; i >= 0; i--) {
		if (Id.includes(peeps[i].name.split("_")[0] ) ) {
			var target = document.getElementById(peeps[i].name);
			removeStandee(target);
		}
	}

	//Remove Card from arrays
	enemy_score_cards = enemy_score_cards.filter(user => user[0] !== name);
	enemy_stat_cards = enemy_stat_cards.filter(user => user.name !== name);

	//Remove
	var index = enemy_stat_cards.indexOf(element.id.split("_")[0]);
	if (index > -1) { enemy_stat_cards.splice(index,1); }
	element.parentElement.remove();
}


//Give Standees their input number
document.addEventListener('input', (event) => {
	var standName = event.target.id.replace("_Standee","");
	var standNum = event.target.value;
	
	//Find Target to give number
	for (i=0; i<enemy_standees.length; i++) {
		if (enemy_standees[i].name === standName) {
			enemy_standees[i].number = Number(standNum);
		}
	}
});


//Setting Up the Battale Page
addEventListener('change', (event) => {
	//Enemy Difficulty Level
	if (event.target.id === "Imbuements") {
		imbuementLevel = event.target.value;
		sessionStorage.setItem("IL", imbuementLevel);
	}

	//Scenario Number
	if (event.target.id === "Scenario_Selector") {
		scenarioLevel = event.target.value;
		sessionStorage.setItem("SL", scenarioLevel);
	}
});


function characterPageSetup() {
	var list = document.getElementById("Scenario_Selector");
	for (i=0; i<scenarios.length; i++) {
		var newOption = new Option(scenarios[i][0] + ": " + scenarios[i][1], scenarios[i][0]);
		list.add(newOption);
	}
	var newOption = new Option("Select a Scenario", 1000);
	list.prepend(newOption);
	list.selectedIndex = 0;
}


//Game Setup
function gameSetup() {
	//Hide Plague if Plagueherald was not selected
	if (!selected_characters.find(person => person.name.includes("Plagueherald") ) ) {
		document.getElementById("Plague").style.display = "none";
	}

	//Hide Doom if no Doomstalker was not selected
	if (!selected_characters.some(person => person.name.includes("Doomstalker") ) ) {
		document.getElementById("Doom").style.display = "none";
	}

	//Set default Enemy Level
	var ESLE = document.getElementById("Enemy_Selector_Levels");
	var totalPlayers = selected_characters.length;
	var total = 0;
	for (i=0; i<selected_characters.length; i++) {
		total = total + Number(selected_characters[i].level);
	}
	ESLE.value = Math.ceil( Math.ceil(total / totalPlayers) / 2);

	//Put Summons in Summons List that match Selected Characters and that fall in/under their levels
	var list = document.getElementById("Summon_Selector");
	for (i=0; i<selected_characters.length; i++) {
		for (j=0; j<summons.length; j++) {
			if (summons[j][0] === selected_characters[i].name && summons[j][2] <= selected_characters[i].level) {
				var newOption = new Option(summons[j][3], i + j);
				list.add(newOption);
			}
		}
	}
}


function startRound() {
	//Un-Highlight "Start Round" Button
	var press = document.getElementById("Next_Round_Btn");
	press.style.color = "white";

	//Un-Highlight Selected Modifier
	if (selectedModifier) { selectedModifier.style.border = "none"; }

	//Make all Summon Enemies Normal
	for (i=0; i<enemy_standees.length; i++) {
		enemy_standees[i].summoned = false;
	}

	//Update Rounnd Tracker Display
	var tracker = document.getElementById("Round_Tracker");
	tracker.textContent = Number(tracker.textContent) + 1;

	//Move Elements Down
	moveElementsFrom("Waning", "Inert");
	moveElementsFrom("Strong", "Waning");

	//Flip and Score
	flipAllScoreCards();
	startingScores();

	//Do Wound
	var person = all_people.find(user => user.name === score_array[0][0]);
	if (person.negCons.find(con => con.name === "Wound") ) {
		var target = document.getElementById(person.name + "_Health");
		var health = Number(target.textContent);
		if (health > 0) {
			health--;
		}
		target.textContent = health;
	}

	//Do Wound for Players Summons
	for (i=0; i<selected_summons.length; i++) {
		if (selected_summons[i].owner === person.name && selected_summons[i].negCons.find(con => con.name == "Wound") ) {
			var target = document.getElementById(selected_summons[i].name + "_Health");
			var health = Number(target.textContent);
			if (health > 0) {
				health--;
			}
			target.textContent = health;
		}
	}
	

	//
	inRound = true;
}



function startingScores() {
	//Reset Score Array
	score_array = [];
	all_people = [];

	//Get Player Scores
	for (i=0; i<selected_characters.length; i++) {
		var pS01 = document.getElementById(selected_characters[i].name + "_Score");
		var pS02 = document.getElementById(selected_characters[i].name + "_Score02");
		//Name, Score 1, Score 2, Player or Enemy, Elite or Normal, Standee Number
		score_array.push( [selected_characters[i].name, pS01.value, pS02.value, 1, 0, 0] );
		all_people.push(selected_characters[i]);
	}

	//Get Enemy Scores
	for (i=0; i<enemy_standees.length; i++) {
		var index = enemy_score_cards.findIndex(row => row.includes(enemy_standees[i].name.split("_")[0]));
		var cardScore = enemy_score_cards[index][3][1];
		//Name, Score 1, Score 2, Player or Enemy, Elite or Normal, Standee Number
		score_array.push( [enemy_standees[i].name, cardScore, 99, 2, enemy_standees[i].type, enemy_standees[i].number] );
		all_people.push(enemy_standees[i]);
	}

	//Sort Scores
	score_array.sort( (a,b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4] || a[5] - b[5] );

	//Highlight Card(s)
	highlight(score_array[0][0]);
	var found = normal_enemies.flat(Infinity).find(val => val === score_array[0][0].split("_")[0]);
	if (found) { highlight(score_array[0][0].split("_")[0] + "_Card"); }

	//Set Action Array
	setActionArray(score_array[0]);

	//Add Summons
	all_people.push(...selected_summons);
}



function nextAction() {
	if (score_array.length > 0) {
		//No New Action, hightlight next guy
		if (action_array.length === 0) {

			//Subtract 1 from the current highlighted targets conditions and remove if timer = 0
			if (highlightedTarget !== null) {
				var person = all_people.find(user => user.name === score_array[0][0]);
				//Pos
				for (let i = person.posCons.length - 1; i >= 0; i--) {
					person.posCons[i].timer--;
					if (person.posCons[i].timer === 0) {
						removeCondition(person.posCons, person.posCons[i].name, person.name);
					}
				}
				//Neg
				for (let i = person.negCons.length - 1; i >= 0; i--) {
					person.negCons[i].timer--;
					if (person.negCons[i].timer === 0) {
						removeCondition(person.negCons, person.negCons[i].name, person.name);
					}
				}

				//If Target Summon
				for (k=0; k<selected_summons.length; k++) {
					var summon = selected_summons[k];
					if (summon.owner === person.name) {
						//Pos
						for (let i = summon.posCons.length - 1; i >= 0; i--) {
							summon.posCons[i].timer--;
							if (summon.posCons[i].timer === 0) {
								removeCondition(summon.posCons, summon.posCons[i].name, summon.name);
							}
						}
						//Neg
						for (let i = summon.negCons.length - 1; i >= 0; i--) {
							summon.negCons[i].timer--;
							if (summon.negCons[i].timer === 0) {
								removeCondition(summon.negCons, summon.negCons[i].name, summon.name);
							}
						}
					}
				}
			}

			//Unhighlight Current Card
			unHighlight(score_array[0][0]);
			var found = normal_enemies.flat(Infinity).find(val => val === score_array[0][0].split("_")[0]);
			if (found) { unHighlight(score_array[0][0].split("_")[0] + "_Card"); }

			//Reset Card Action Counter
			if (found) { document.getElementById(score_array[0][0].split("_")[0] + "_Action_Next").textContent = 0; }

			if (score_array.length > 1) {
				//If next card has a different score
				if (score_array[0][1] != score_array[1][1]) { // || score_array[0][0] != score_array[1][0]) {
					var previous_scorer = score_array[0][0];
					score_array.shift();

					score_array.push(...temp_score_array);
					temp_score_array = [];

					for (let i = score_array.length - 1; i >= 0; i--) {
						if (score_array[i][0].split("_")[0] === previous_scorer.split("_")[0]) {
							score_array.splice(i, 1);
						}
					}

					score_array.sort( (a,b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4] || a[5] - b[5] );
				}
				else {
					score_array.shift();
				}
				
				//Highlight New Card
				highlight(score_array[0][0]);
				found = normal_enemies.flat(Infinity).find(val => val === score_array[0][0].split("_")[0]);
				if (found) { highlight(score_array[0][0].split("_")[0] + "_Card"); }

				//Reset Card Action Counter
				if (found) { document.getElementById(score_array[0][0].split("_")[0] + "_Action_Next").textContent = 0; }

				//Clear Attack Modifier Visual
				if (selectedModifier) {
					selectedModifier.style.border = "none";
				}

				//Reset Card Attack Values
				for (i=0; i<enemy_stat_cards.length; i++) {
					var nAction = document.getElementById(enemy_stat_cards[i].name + "_Action_nAttack");
					var eAction = document.getElementById(enemy_stat_cards[i].name + "_Action_eAttack");
					nAction.textContent = enemy_stat_cards[i].nAttack;
					eAction.textContent = enemy_stat_cards[i].eAttack;
				}
				
				//Do Wound
				var person = all_people.find(user => user.name === score_array[0][0]);
				if (person.negCons.find(con => con.name === "Wound") ) {
					var target = document.getElementById(person.name + "_Health");
					var health = Number(target.textContent);
					if (health > 0) {
						health--;
					}
					target.textContent = health;
				}

				//Do Wound for Players Summons
				for (i=0; i<selected_summons.length; i++) {
					if (selected_summons[i].owner === person.name && selected_summons[i].negCons.find(con => con.name == "Wound") ) {
						var target = document.getElementById(selected_summons[i].name + "_Health");
						var health = Number(target.textContent);
						if (health > 0) {
							health--;
						}
						target.textContent = health;
					}
				}
				
				//Set Actions
				setActionArray(score_array[0]);
			}
		}
		
		//New Action
		else {
			action_array.shift();
			applyCardAttackAction()
			var card = document.getElementById(score_array[0][0].split("_")[0] + "_Action_Next");
			card.textContent = Number(card.textContent) + 1;

			//Un-Highlight Selected Modifier
			if (selectedModifier) { selectedModifier.style.border = "none"; }
		}

		//End of Round
		if (highlightedTarget === null) {
			//Do out of round stuff
			inRound = false;

			//Remove Standees with 0 Health
			for (let i = all_people.length - 1; i >= 0; i--) {
				var target = document.getElementById(all_people[i].name + "_Health");
				var health = Number(target.textContent);
				if (health === 0) {
					//Enemy
					if (enemy_standees.find(user => user.name === all_people[i].name) ) {
						var standee = document.getElementById(all_people[i].name);
						removeStandee(standee);
					}
					//Summon
					if (selected_summons.find(user => user.name === all_people[i].name) ) {
						var summon = document.getElementById(all_people[i].name);
						removeSummon(summon);
					}
				}
			}

			//Remove any Cards with 0 corrsponding standees
			for (let i = enemy_score_cards.length - 1; i >= 0; i--) {
				if (!all_people.find(user => user.name.includes(enemy_score_cards[i][0]) ) ) {
					var card = document.getElementById(enemy_score_cards[i][0] + "_Stat");
					removeCard(card);
				}
			}

			//Clear Player Scores
			for (i=0; i<selected_characters.length; i++) {
				document.getElementById(selected_characters[i].name + "_Score").value = "";
				document.getElementById(selected_characters[i].name + "_Score02").value = "";
			}		

			//
			document.getElementById("Attack_Info").textContent = "Attack Actions";

			//Check if Modifer Deck Used Cards has a card with shuffle
			for (i=0; i<modifier_deck[1].length; i++) {
				if (modifier_deck[1][i].shuffle) {
					shuffleModifierDeck();
					break;
				}
			}

		}
	}
}

function unHighlight(Id) {
	var element = document.getElementById(Id);
	element.style.border = "none";
	if (!Id.includes("Card")) {
		highlightedTarget = null;
	}
}

function highlight(Id) {
	var element = document.getElementById(Id);
	element.style.border = "3px solid chartreuse";
	if (!Id.includes("Card")) {
		highlightedTarget = element;
	}
}


function setActionArray(target) {
	if (highlightedTarget.id.includes("_")) {
		//Get index of where name is at
		var index = enemy_score_cards.findIndex(row => row.includes(highlightedTarget.id.split("_")[0]));

		//Give Cards Actions to Action Array
		action_array = enemy_score_cards[index][3][2].slice();
		applyCardAttackAction()
	}
}

document.addEventListener('keydown', (event) => {
	//Activate Once
	if (event.repeat) return;

	//Start Game on Enter
	if (event.key === 'Enter' && !inRound) {
		//Make Sure All Enemy Standees have a value before Starting the Round
		for (i=0; i<enemy_standees.length; i++) {
			if (document.getElementById(enemy_standees[i].name + "_Standee").value === "") {
				alert("All Standees must have a value before starting!");
				return;
			}
		}

		//Start Round
		event.preventDefault();
		startRound();
	}

	//Clear Pointer on Esc
	else if (event.key === 'Escape') {
		document.documentElement.style.cursor = "default";
		conditionMod = null;
		follower.style.display = "none";
		healMode = false;
		conditionsMode = false;

		attackMode = false;
		follower.style.color = "white";
		canCrit = true;
	}

	//Next Turn/Action on Q
	else if (event.key === 'q' || event.key === 'Q') {
		nextAction();
	}

	//Flip Modifier Deck on E
	else if (event.key === 'e' || event.key === 'E') {
		flipModifierDeck();
	}


	///////////////////////////
	// Modes
	//

	//Enter Attack mode
	else if (event.key === 'a' || event.key === 'A') {
		//Resets
		modeReset();
		healMode = false;
		conditionMode = false;

		//Set Array
		var Id = highlightedTarget.id;
		var name = Id.split("_")[0];
		var person = all_people.find(user => user.name === Id);

		//If Enemy
		if (enemy_standees.find(user => user.name === Id) ) {
			//Get enemy type
			var type = "n";
			//If Elite set elite
			if (person.type === "1") {
				type = "e";
			}
			var attackValue = document.getElementById(name + "_Action_" + type + "Attack_Btn" );
		}

		//If then Player
		else {
			var attackValue = document.getElementById(name + "_Attack_Btn");
		}

		//Attack
		Attack(attackValue.id);
	}


	//Enter Heal mode
	else if (event.key === 's' || event.key === 'S') {
		//Reset
		modeReset();
		attackMode = false;
		conditionMode = false;

		//Set Array
		var Id = highlightedTarget.id;
		var name = Id.split("_")[0];
		var person = all_people.find(user => user.name === Id);

		//If Enemy
		if (enemy_standees.find(user => user.name === Id) ) {
			//Get enemy type
			var type = "n";
			//If Elite set elite
			if (person.type === "1") {
				type = "e";
			}
			var healValue = document.getElementById(name + "_Action_" + type + "Heal_Btn" );
		}

		//If then Player
		else {
			var healValue = document.getElementById(name + "_Heal_Btn");
		}

		//Heal
		Heal(healValue.id);
	}

	///////////////////////////
	// Attack/Heal Mode Extra Key Presses
	//

	//Add 1 to Attack/Heal Value
	else if (event.key === "ArrowUp" && (attackMode || healMode) ) {
		event.preventDefault();
		follower.innerText = Number(follower.innerText) + 1;
		//Crit +1
		if (canCrit === false) {
			follower.innerText = Number(follower.innerText) + 1;
		}
	}

	//Sub 1 to Attack/Heal Value
	else if (event.key === "ArrowDown" && (attackMode || healMode) && Number(follower.innerText) - 1 >= 0) {
		event.preventDefault();
		follower.innerText = Number(follower.innerText) - 1;
		//Crit +1
		if (canCrit === false && Number(follower.innerText) - 1 >= 0) {
			follower.innerText = Number(follower.innerText) - 1;
		}
	}

	//Crit Toggle On
	else if (event.key === "ArrowRight" && attackMode && canCrit) {
		event.preventDefault();
		follower.innerText = Number(follower.innerText) * 2;
		follower.style.color = "darkorchid";
		canCrit = false;
	}

	//Crit Toggle Off
	else if (event.key === "ArrowLeft" && attackMode && !canCrit) {
		event.preventDefault();
		follower.innerText = Number(follower.innerText) / 2;
		follower.style.color = "white";
		canCrit = true;
	}

	//Pierce Toggle
	else if (event.key === "P" || event.key === "p") {
		playerPierceToggle("pPB");
	}
});


function modeReset() {
	//Reset
	document.documentElement.style.cursor = "default";
	conditionMod = null;
	follower.style.display = "none";
	follower.style.color = "white";
	canCrit = true;
}


//Follow cursor with attack value
document.addEventListener('mousemove', (event) => {
	if (attackMode || healMode || conditionsMode) {
		follower.style.left = (event.clientX + 50) + 'px';
		follower.style.top = (event.clientY) + 'px';
	}
});




