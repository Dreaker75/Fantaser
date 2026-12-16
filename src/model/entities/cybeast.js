import { CYBEAST_STAGES, CYBEASTS, CYBEASTS_LEVELS, ID_STRINGS } from "../data/constants.js";

export class Cybeast {
    #cybeastId;
    #stage;
    #level;
    // The experience will be stored as an object of Resource requirements. Each Resource will have a number that corresponds to the amount of "experience" required before the Cybeast is maxed out. Once it reaches 0 in every Resource, the Cybeast will automatically level up.
    #experience;

    constructor(cybeastId) {
        this.#cybeastId = cybeastId;
        this.#stage = 0;
        this.#level = 1;
        this.#experience = {};

        // Initialize the experience for each of this Cybeast's feed Resource
        Array.from(CYBEASTS[cybeastId].FEED_RESOURCES).forEach(resource => {
            this.#experience[resource] = CYBEASTS_LEVELS[cybeastId][ID_STRINGS.COST][this.#level - 1];
        });
    }

    ////////////////////////////////////////////////
    // GETTERS
    ////////////////////////////////////////////////
    getStage() { return this.#stage; }
    getLevel() { return this.#level; }
    getRequiredExp() { return this.#experience; }

    /**
     * Get the experience required to level up for the specified Resource
     * @param {String} resourceId the ID of the Resource to check the experience for
     * @returns null if the Resource is invalid, the amount of experience left to level up otherwise
     */
    getRequiredResourceExp(resourceId) {
        if (this.#experience[resourceId] === undefined) {
            return null;
        }

        return this.#experience[resourceId];
    }

    getImageName = () => { return CYBEASTS[this.#cybeastId].DISPLAY_NAME + this.#stage; }
    getImageAlt = () => { return CYBEASTS[this.#cybeastId].DISPLAY_NAME + " - Stage " + this.#stage; }

    ////////////////////////////////////////////////
    // SETTERS
    ////////////////////////////////////////////////
    setStage(stage) {
        if (stage < 0 || stage >= CYBEASTS[this.#cybeastId].length) {
            return false;
        }

        this.#stage = stage;

        return true;
    }

    /**
     * Sets the experience for the specified Resource to the amount received
     * @param {String} resourceId the ID of the Resource experience to set
     * @param {Number} amount the amount to set the experience to
     * @returns false if the Resource or amount are invalid, true otherwise
     */
    setExperienceRequired(resourceId, amount) {
        if (this.#experience[resourceId] === undefined || isNaN(amount)) {
            return false;
        }

        this.#experience[resourceId] = amount;

        return true;
    }

    /**
     * Get the max level for this Cybeast
     * @returns the max level this Cybeast can reach
     */
    getMaxLevel() {
        return CYBEASTS_LEVELS[this.#cybeastId][ID_STRINGS.COST].length;
    }

    /**
     * Get the max Stage for this Cybeast
     * @returns the max Stage this Cybeast can reach
     */
    getMaxStage() {
        return CYBEAST_STAGES[this.#cybeastId].length;
    }

    ////////////////////////////////////////////////
    // PUBLIC FUNCTIONS
    ////////////////////////////////////////////////
    /**
     * Sets this Cybeast's Stage and level to the received values
     * @param {Number} stage the new Stage for the Cybeast
     * @param {Number} level the new Level for the Cybeast
     * @returns false if the Stage or level are invalid, true otherwise
     */
    setValues(stage, level) {
        if (stage < 0 || stage > this.getMaxStage() || level < 1 || level > this.getMaxLevel()) {
            return false;
        }

        this.#stage = stage;
        this.#level = level;
    }

    /**
     * Increase the experience for the specified Resource
     * @param {String} resourceId the Resource to increase the experience for
     * @param {Number} amount the amount to increase the experience by
     * @returns false if the Cybeast is max level or the Resource or amount are invalid, true otherwise
     */
    increaseExperience(resourceId, amount = 1) {
        if (amount <= 0 || this.#level === this.getMaxLevel() || this.#experience[resourceId] === undefined) {
            return false;
        }

        return this.setExperienceRequired(resourceId, this.#experience[resourceId] - amount);
    }

    /**
     * Checks whether the Cybeast can Level Up
     * @returns false if the Cybeast is already at max level or it still needs experience of any Resource, true otherwise
     */
    isReadyToLevelUp() {
        if (this.#level === this.getMaxLevel()) {
            return false;
        }

        let readyToLevel = true;

        Array.from(Object.values(this.#experience)).forEach(resourceExp => {
            if (resourceExp > 0) {
                readyToLevel = false;
            }
        });

        return readyToLevel;
    }

    /**
     * Check whether the specified Resource's experience is full
     * @param {String} resourceId the ID of the Resource to check the experience of
     * @returns true if the Resource is valid and its experience for the current level is maxed, false otherwise
     */
    isResourceExperienceMaxed(resourceId) {
        if (this.#experience[resourceId] === undefined) {
            return false;
        }

        return this.#experience[resourceId] <= 0;
    }

    /**
     * Levels up the Cybeast if possible and updates the experience required for the following level
     * @returns false if the Cybeast is already max level or not ready to level up, true otherwise
     */
    levelUp() {
        if (this.#level >= this.getMaxLevel() || !this.isReadyToLevelUp()) {
            return false;
        }

        this.#level++;

        // Initialize the experience for each of this Cybeast's feed Resource
        Array.from(CYBEASTS[this.#cybeastId].FEED_RESOURCES).forEach(resource => {
            // Increase the experience requirement by the new amount to account for any extra Resource exp that was received on the last resource while feeding the Cybeast
            //  ex. The Rainbow Dragon had all other resources at 0 and was fed 5 Wind Essence while needing only 2 to level up. That would leave -3 exp that is accounted for right here
            let newExp = CYBEASTS_LEVELS[this.#cybeastId][ID_STRINGS.COST][this.#level - 1];

            // If the nex level exp is -1, this is the last level. Set the experience to -1
            if (newExp === -1) {
                this.#experience[resource] = -1;
            } else {
                this.#experience[resource] += newExp;
            }
        });

        return true;
    }
}