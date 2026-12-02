export class Familiar {
    #familiarId;
    #stage;
    #level;
    #experience;

    constructor(_familiarId) {
        this.#familiarId = _familiarId;
        this.#stage = 0;
        this.#level = 1;
        this.#experience = {};
    }

    ////////////////////////////////////////////////
    // GETTERS
    ////////////////////////////////////////////////
    getStage() { return this.#stage; }
    getLevel() { return this.#level; }

    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    setValues(_stage, _level, _experience) {
        this.#stage = _stage;
        this.#level = _level;
        this.#experience = _experience;
    }
}