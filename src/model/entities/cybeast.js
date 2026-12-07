import { CYBEASTS } from "../data/constants.js";

export class Cybeast {
    #cybeastId;
    #stage;
    #level;
    #experience;

    constructor(_cybeastId) {
        this.#cybeastId = _cybeastId;
        this.#stage = 0;
        this.#level = 1;
        this.#experience = {};
    }

    ////////////////////////////////////////////////
    // GETTERS
    ////////////////////////////////////////////////
    getStage() { return this.#stage; }
    getLevel() { return this.#level; }
    getImageName = () => { return CYBEASTS[this.#cybeastId].DISPLAY_NAME + this.#stage; }
    getImageAlt = () => { return CYBEASTS[this.#cybeastId].DISPLAY_NAME + " - Stage " + this.#stage; }

    ////////////////////////////////////////////////
    // SETTERS
    ////////////////////////////////////////////////
    setStage(_stage) {
        if (_stage < 0 || _stage >= CYBEASTS[this.#cybeastId].length) {
            return false;
        }

        this.#stage = _stage;

        return true;
    }
    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    setValues(_stage, _level, _experience = {}) {
        this.#stage = _stage;
        this.#level = _level;
        this.#experience = _experience;
    }
}