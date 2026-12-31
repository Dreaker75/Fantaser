import { CYBEAST_EXP_FEEDBACK, CYBEAST_STAGES, CYBEASTS, CYBEASTS_LEVELS, ELEMENTS } from "../data/constants.js";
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
        if (CYBEASTS[cybeastId] === undefined) {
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

    /**
     * Get the capped amount of Resource that should be fed to the Cybeast, if necessary
     * @param {String} cybeastID the ID of the Cybeast to check
     * @param {String} resourceID the ID of the Resource being fed
     * @param {Number} resourceAmount how much of the Resource is being fed to the Cybeast
     * @returns resourceAmount if there is no need to cap the amount, otherwise it returns as much as it's needed to leave the Resource's experience at 0
     */
    getCappedAmountToFeed = (cybeastID, resourceID, resourceAmount) => {
        // If the Cybeast needs less exp than the amount of the Player is trying to use AND it's either the Cybeast's last level OR the Cybeast has more Resources to fill before levelling up, make sure the player only uses as much Resource as they have
        if (resourceAmount > this.getCybeastResourceExpLeft(cybeastID, resourceID)) {
            // If the Cybeast is 1 level away from max level, the amount needs to be capped if it's too big regardless
            let capAmountToSpend = this.getCybeastLevel(cybeastID) === this.getCybeastMaxLevel(cybeastID) - 1;
            
            // If the Cybeast isn't 1 level away from max level, and has more than 1 Resource requirement
            if (!capAmountToSpend && this.getCybeastExpResources(cybeastID).length > 1) {
                let resourcesToFeed = this.getCybeastExpResources(cybeastID);
                
                Array.from(resourcesToFeed).forEach(resourceToFeed => {
                    // If any of the other Resources needs to be filled to level up, then don't feed more than the amount left for the current resource
                    if (resourceToFeed !== resourceID && this.getCybeastResourceExpLeft(cybeastID, resourceToFeed) > 0) {
                        capAmountToSpend = true;
                    }
                });
            }
            
            if (capAmountToSpend) {
                // Only feed enough of the resource for the Cybeast to reach 0 experience needed
                resourceAmount = Math.min(resourceAmount, this.getCybeastResourceExpLeft(cybeastID, resourceID));
            }
        }

        return resourceAmount;
    }

    /**
     * Get the updated boost for the specified Element
     * @param {String} elementId the ID of the Element to get the boost from
     * @returns 0 if no boost was found for the Element, the boost otherwise (on a 1000:1 scale)
     */
    getElementStorageBoostIncrease(elementId) {
        let boost = 0;
        let cybeastFound = false;

        Array.from(Object.values(CYBEASTS)).forEach(cybeastData => {
            let cybeast = this.#cybeasts[cybeastData.ID];

            // Find the Cybeast that boosts the Element requested
            if (!cybeastFound && cybeastData.ELEMENT === elementId) {
                let stage = cybeast.getStage();
                if (stage > 0 && stage <= cybeast.getMaxStage()) {
                    // Increase the boost by the Stage boost the Cybeast gives
                    boost += CYBEAST_STAGES[cybeastData.ID][stage - 1].BOOST;

                    let level = cybeast.getLevel();
                    if (level > 0 && level <= cybeast.getMaxLevel()) {
                        // Increase the boost by the Level boost the Cybeast gives
                        boost += CYBEASTS_LEVELS[cybeastData.ID].BOOST[level - 1];
                    }
                }
            }
        });

        return boost;
    }

    /**
     * Get the boost gained from the Cybeasts for every Element
     * @returns An object holding the boost for every Element
     */
    getCybeastBoostsIncrease() {
        let boostsIncrease = {};
        
        Array.from(Object.values(ELEMENTS)).forEach(elementData => {
            boostsIncrease[elementData.ID] = this.getElementStorageBoostIncrease(elementData.ID);
        });

        return boostsIncrease;
    }

    /**
     * Get the boost the specified Cybeast is providing to its Element
     * @param {String} cybeastID the ID of the Cybeast to grab the boosts from
     * @returns -1 if the Cybeast doesn't exist, the boost for the Cybeast's Element otherwise
     */
    getCybeastBoostIncrease(cybeastID) {
        let elementID = this.getCybeastElement(cybeastID);

        // Check that the Cybeast exists
        if (elementID === null) {
            return -1;
        }

        return this.getElementStorageBoostIncrease(elementID);
    }
}