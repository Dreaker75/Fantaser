import { CYBEAST_STAGES, CYBEASTS, CYBEASTS_LEVELS } from "../data/constants.js";
import { CybeastsData } from "../data/cybeasts_data.js";
import { Cybeast } from "../entities/cybeast.js";

export class CybeastsManager {
    #cybeasts = {};
    #cybeastsData;

    constructor() {
        // Generate the generic Cybeasts Data (such as Cybeasts Stage Up requirements)
        this.#cybeastsData = new CybeastsData();

        // Create a Cybeast object for each Cybeast
        Array.from(Object.values(CYBEASTS)).forEach(cybeast => {
            let newCybeast = new Cybeast(cybeast.ID);

            // Store the new Cybeast
            this.#cybeasts[cybeast.ID] = newCybeast;
        }); 
    }

    ////////////////////////////////////////////////
    // GETTERS
    ////////////////////////////////////////////////
    /**
     * Get the current level of the specified Cybeast
     * @param {string} _cybeastId The ID of the Cybeast to check
     * @returns The current level of the Cybeast, or -1 if no Cybeast was found
     */
    getCybeastLevel(_cybeastId) {
        if (!this.#cybeasts[_cybeastId]) {
            return -1;
        }

        return this.#cybeasts[_cybeastId].getLevel();
    }

    /**
     * Get the current Stage of the specified Cybeast
     * @param {string} _cybeastId The ID of the Cybeast to check
     * @returns The current Stage of the Cybeast, or -1 if no Cybeast was found
     */
    getCybeastStage(_cybeastId) {
        if (!this.#cybeasts[_cybeastId]) {
            return -1;
        }

        return this.#cybeasts[_cybeastId].getStage();
    }

    /**
     * Get the image name corresponding to the specified Resources's Rift
     * @param {string} _cybeastId ID of the Rift's Resource
     * @returns The name of the image, or "UnknownRift" if no Rift for that Resource was found
     */
    getCybeastImageName = _cybeastId => {
        if (undefined === this.#cybeasts[_cybeastId]) {
            return "UnknownCybeast";
        }

        return this.#cybeasts[_cybeastId].getImageName();
    }

    /**
     * Get the alternative text for the image corresponding to the specified Resource's Rift
     * @param {string} _cybeastId ID of the Rift's Resource
     * @returns The alternative text of the image, or "Unknown Rift" if no Rift for that Resource was found
     */
    getCybeastImageAlt = _cybeastId => {
        if (undefined === this.#cybeasts[_cybeastId]) {
            return "Unknown Cybeast";
        }

        return this.#cybeasts[_cybeastId].getImageAlt();
    }

    /**
     * Get the requirements to unlock the ability to increase the Stage of the specified Cybeast
     * @param {string} _cybeastId ID of the Cybeast to check
     * @returns the requirements to increase the Stage of the Cybeast, with format {TYPE: string (ID_STRINGS), TARGET_CYBEAST: cybeastID, DISPLAY_NAME: string, AMOUNT: number}
    */
    getNextStageRequirements(_cybeastId) {
        if (!this.#cybeasts[_cybeastId]) {
            return null;
        }

        return this.#cybeastsData.getStageRequirements(_cybeastId, this.#cybeasts[_cybeastId].getStage());
    }

    /**
     * Get the cost to increase the Stage of the specified Cybeast
     * @param {string} _cybeastId ID of the Cybeast to check
     * @returns the cost to increase the Stage of the Cybeast, with format [[{RESOURCE: resourceID, AMOUNT: number}]]
    */
    getNextStageCost(_cybeastId) {
        if (!this.#cybeasts[_cybeastId]) {
            return null;
        }

        return this.#cybeastsData.getStageUpgradeCosts(_cybeastId, this.#cybeasts[_cybeastId].getStage());
    }

    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    /**
     * Manually sets a Cybeast's Stage and Level (Namely when loading a save)
     * @param {String} _cybeastId the Cybeast's ID
     * @param {Number} _stage the Cybeast's current Stage (0 for not unlocked)
     * @param {Number} _level the Cybeast's current Level
     * @returns false if the Cybeast doesn't exist or the Stage or Level fall outside the expected range, true otherwise
     */
    setCybeastValues(_cybeastId, _stage, _level) {
        if (!this.#cybeasts[_cybeastId] || _stage < 0 || _level <= 0 || _stage > CYBEAST_STAGES[_cybeastId].length || _level > CYBEASTS_LEVELS[_cybeastId].length) {
            return false;
        }

        this.#cybeasts[_cybeastId].setValues(_stage, _level);
    }

    /**
     * Increases the Stage of the chosen Cybeast, if possible
     * @param {String} _cybeastId the Cybeast's ID
     * @returns false if the Cybeast doesn't exist or the Stage falls outside the expected range, true otherwise
     */
    unlockEvolveCybeast(_cybeastId) {
        let cybeast = this.#cybeasts[_cybeastId];
        if (!cybeast) {
            return false;
        }

        let cybeastStage = cybeast.getStage();
        if (cybeastStage < 0 || cybeastStage >= CYBEAST_STAGES[_cybeastId].length) {
            return false;
        }
        
        cybeast.setStage(cybeastStage + 1);

        return true;
    }
}