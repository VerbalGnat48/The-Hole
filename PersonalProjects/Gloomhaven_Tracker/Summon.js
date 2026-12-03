class Summon {
	constructor(array) {
		this.name = array[2];
		this.health = array[3];
		this.shield = array[4];
		this.maxHealth = this.health;
		this.maxShield = this.shield;
		this.attack = array[5];
		this.condition = array[6];

		this.posCons = [];
		this.negCons = [];

		this.summoned = summoned;
	}
}
