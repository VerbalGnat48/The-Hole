class Summon {
	constructor(array) {
		this.owner = array[0];
		this.name = array[3];
		this.health = array[4];
		this.shield = array[5];
		this.maxHealth = this.health;
		this.maxShield = this.shield;
		this.attack = array[6];
		this.condition = array[7];

		this.posCons = [];
		this.negCons = [];
	}
}
