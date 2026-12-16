import { CYBEAST_EXP_FEEDBACK, CYBEAST_STAGES, CYBEASTS } from "../data/constants.js";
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
     * @param {string} cybeastId The ID of the Cybeast to check
     * @returns The current level of the Cybeast, or -1 if no Cybeast was found
     */
    getCybeastLevel(cybeastId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return -1;
        }

        return this.#cybeasts[cybeastId].getLevel();
    }

    /**
     * Get the current Stage of the specified Cybeast
     * @param {string} cybeastId The ID of the Cybeast to check
     * @returns The current Stage of the Cybeast, or -1 if no Cybeast was found
     */
    getCybeastStage(cybeastId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return -1;
        }

        return this.#cybeasts[cybeastId].getStage();
    }

    /**
     * Get the current Element of the specified Cybeast
     * @param {string} cybeastId The ID of the Cybeast to check
     * @returns The current Element of the Cybeast, or null if no Cybeast was found
     */
    getCybeastElement(cybeastId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return null;
        }

        return CYBEASTS[cybeastId].ELEMENT;
    }

    /**
     * Get all the Experience requirements for the specified Cybeast to level up
     * @param {String} cybeastId the ID of the Cybeast to get the Experience for
     * @returns null if the Cybeast is invalid, the array of Resources experience required to level up otherwise
     */
    getCybeastExpLeft(cybeastId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return null;
        }

        return this.#cybeasts[cybeastId].getRequiredExp();
    }

    /**
     * Get the amount of experience needed to fill the specified Resource on the specified Cybeast
     * @param {String} cybeastId the ID of the Cybeast to check
     * @param {String} resourceId the ID of the Resource to check
     * @returns null if the Cybeast or Resource were invalid, the amount of experience otherwise
     */
    getCybeastResourceExpLeft(cybeastId, resourceId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return null;
        }

        return this.#cybeasts[cybeastId].getRequiredResourceExp(resourceId);
    }

    /**
     * Get the Cybeast's max level
     * @param {String} cybeastID the ID of the Cybeast to check
     * @returns -1 if the Cybeast is invalid, the Cybeast's max level otherwise
     */
    getCybeastMaxLevel(cybeastID) {
        if (this.#cybeasts[cybeastID] === undefined) {
            return -1;
        }

        return this.#cybeasts[cybeastID].getMaxLevel();
    }

    /**
     * Get the Cybeast's max Stage
     * @param {String} cybeastID the ID of the Cybeast to check
     * @returns -1 if the Cybeast is invalid, the Cybeast's max Stage otherwise
     */
    getCybeastMaxStage(cybeastID) {
        if (this.#cybeasts[cybeastID] === undefined) {
            return -1;
        }
        
        return this.#cybeasts[cybeastID].getMaxStage();
    }

    /**
     * Get the image name corresponding to the specified Resources's Rift
     * @param {string} cybeastId ID of the Rift's Resource
     * @returns The name of the image, or "UnknownRift" if no Rift for that Resource was found
     */
    getCybeastImageName = cybeastId => {
        if (undefined === this.#cybeasts[cybeastId]) {
            return "UnknownCybeast";
        }

        return this.#cybeasts[cybeastId].getImageName();
    }

    /**
     * Get the alternative text for the image corresponding to the specified Resource's Rift
     * @param {string} cybeastId ID of the Rift's Resource
     * @returns The alternative text of the image, or "Unknown Rift" if no Rift for that Resource was found
     */
    getCybeastImageAlt = cybeastId => {
        if (undefined === this.#cybeasts[cybeastId]) {
            return "Unknown Cybeast";
        }

        return this.#cybeasts[cybeastId].getImageAlt();
    }

    /**
     * Get the requirements to unlock the ability to increase the Stage of the specified Cybeast
     * @param {string} cybeastId ID of the Cybeast to check
     * @returns the requirements to increase the Stage of the Cybeast, with format {TYPE: string (ID_STRINGS), TARGET_CYBEAST: cybeastID, DISPLAY_NAME: string, AMOUNT: number}
    */
    getNextStageRequirements(cybeastId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return null;
        }

        return this.#cybeastsData.getStageRequirements(cybeastId, this.#cybeasts[cybeastId].getStage());
    }

    /**
     * Get the cost to increase the Stage of the specified Cybeast
     * @param {string} cybeastId ID of the Cybeast to check
     * @returns the cost to increase the Stage of the Cybeast, with format [[{RESOURCE: resourceID, AMOUNT: number}]]
    */
    getNextStageCost(cybeastId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return null;
        }

        return this.#cybeastsData.getStageUpgradeCosts(cybeastId, this.#cybeasts[cybeastId].getStage());
    }

    /**
     * Get the array of the Resource(s) this Cybeast must be fed to level up
     * @param {String} cybeastID the ID of the Cybeast to obtain the feed Resources for
     * @returns an empty array if the Cybeast is invalid, the array of Resources to be fed to the Cybeast otherwise
     */
    getCybeastExpResources(cybeastID) {
        if (this.#cybeasts[cybeastID] === undefined) {
            return Array(0);
        }

        return Array.from(CYBEASTS[cybeastID].FEED_RESOURCES);
    }

    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    /**
     * Manually sets a Cybeast's Stage and Level (Namely when loading a save)
     * @param {String} cybeastId the Cybeast's ID
     * @param {Number} stage the Cybeast's current Stage (0 for not unlocked)
     * @param {Number} level the Cybeast's current Level
     * @returns false if the Cybeast doesn't exist or the Stage or Level fall outside the expected range, true otherwise
     */
    setCybeastValues(cybeastId, stage, level) {
        if (this.#cybeasts[cybeastId] === undefined || stage < 0 || level <= 0 || stage > CYBEAST_STAGES[cybeastId].length || level > this.#cybeasts[cybeastId].getMaxLevel()) {
            return false;
        }

        this.#cybeasts[cybeastId].setValues(stage, level);
    }

    /**
     * Sets the experience value of the specified Cybeast to the amount provided
     * @param {String} cybeastID the ID of the Cybeast to modify
     * @param {String} resourceID the ID of the Resource experience to modify
     * @param {Number} amount the amount of experience
     * @returns false if the Cybeast, Resource or amount were invalid, true otherwise
     */
    setCybeastExp(cybeastID, resourceID, amount) {
        // TODO: Account for exp being within the Cybeast's allowed values here?
        if (this.#cybeasts[cybeastID] === undefined) {
            return false;
        }

        return this.#cybeasts[cybeastID].setExperienceRequired(resourceID, amount);
    }

    /**
     * 
     * @param {String} cybeastId the ID of the Cybeast to increase the Experience of
     * @param {String} resourceId the ID of the Resource to increase the Experience of
     * @param {Number} amount the amount to increase the Experience by
     * @returns false if the Cybeast, Resource or amount is invalid, or the Cybeast is already max level, true otherwise
     */
    increaseCybeastExp(cybeastId, resourceId, amount) {
        if (this.#cybeasts[cybeastId] === undefined || !this.#cybeasts[cybeastId].increaseExperience(resourceId, amount)) {
            return false;
        }

        // If the Cybeast is ready to Level up
        if (this.#cybeasts[cybeastId].isReadyToLevelUp()) {
            // Return the appropiate value
            return CYBEAST_EXP_FEEDBACK.READY_TO_LEVEL_UP;
        }

        // If this Cybeast's Experience is already maxed out for the Resource passed in
        if (this.#cybeasts[cybeastId].isResourceExperienceMaxed(resourceId)) {
            // Return the appropiate value
            return CYBEAST_EXP_FEEDBACK.RESOURCE_MAXED;
        }

        // The Experience was added and no change happened to the Cybeast's state, continue as normal
        return CYBEAST_EXP_FEEDBACK.NORMAL;
    }

    /**
     * Levels up the Cybeast
     * @param {String} cybeastId the ID of the Cybeast to level up
     * @returns false if the Cybeast is invalid, max level, or not ready to Level Up; true otherwise
     */
    levelUpCybeast(cybeastId) {
        if (this.#cybeasts[cybeastId] === undefined) {
            return false;
        }

        return this.#cybeasts[cybeastId].levelUp();
    }

    /**
     * Increases the Stage of the chosen Cybeast, if possible
     * @param {String} cybeastId the Cybeast's ID
     * @returns false if the Cybeast doesn't exist or the Stage falls outside the expected range, true otherwise
     */
    unlockEvolveCybeast(cybeastId) {
        let cybeast = this.#cybeasts[cybeastId];
        if (!cybeast) {
            return false;
        }

        let cybeastStage = cybeast.getStage();
        if (cybeastStage < 0 || cybeastStage >= CYBEAST_STAGES[cybeastId].length) {
            return false;
        }
        
        cybeast.setStage(cybeastStage + 1);

        return true;
    }
}